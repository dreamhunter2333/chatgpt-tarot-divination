// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::net::{SocketAddr, TcpStream};
use std::sync::{mpsc, Mutex};
use std::time::{Duration, Instant};
use tauri::{Manager, RunEvent, WebviewWindowBuilder};
use tauri_plugin_shell::process::{CommandChild, CommandEvent};
use tauri_plugin_shell::ShellExt;

const SIDECAR_TIMEOUT: Duration = Duration::from_secs(120);
const SIDECAR_PORT_PREFIX: &str = "SIDECAR_PORT=";

struct Sidecar(Mutex<Option<CommandChild>>);

fn spawn_sidecar(app: &tauri::AppHandle) -> Result<mpsc::Receiver<Option<u16>>, String> {
    let (mut rx, child) = app
        .shell()
        .sidecar("awsl-divination")
        .map_err(|e| e.to_string())?
        .args(["--port", "0"])
        .spawn()
        .map_err(|e| e.to_string())?;
    *app.state::<Sidecar>().0.lock().unwrap() = Some(child);

    let (port_tx, port_rx) = mpsc::channel();
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        let mut port_tx = Some(port_tx);
        while let Some(event) = rx.recv().await {
            match event {
                CommandEvent::Stdout(line) => {
                    let text = String::from_utf8_lossy(&line);
                    let trimmed = text.trim();
                    if let Some(port_str) = trimmed.strip_prefix(SIDECAR_PORT_PREFIX) {
                        if let Ok(port) = port_str.parse::<u16>() {
                            if let Some(tx) = port_tx.take() {
                                let _ = tx.send(Some(port));
                            }
                        }
                    }
                    log::info!("[sidecar] {trimmed}");
                }
                CommandEvent::Stderr(line) => {
                    log::info!("[sidecar] {}", String::from_utf8_lossy(&line).trim_end());
                }
                CommandEvent::Terminated(payload) => {
                    log::warn!("[sidecar] terminated: {:?}", payload.code);
                    app.state::<Sidecar>().0.lock().unwrap().take();
                    if let Some(tx) = port_tx.take() {
                        let _ = tx.send(None);
                    }
                }
                _ => {}
            }
        }
        if let Some(tx) = port_tx.take() {
            let _ = tx.send(None);
        }
    });
    Ok(port_rx)
}

enum SidecarStatus {
    Ready,
    Terminated,
    TimedOut,
}

fn wait_for_sidecar(app: &tauri::AppHandle, port: u16, deadline: Instant) -> SidecarStatus {
    let addr = SocketAddr::from(([127, 0, 0, 1], port));
    while Instant::now() < deadline {
        if app.state::<Sidecar>().0.lock().unwrap().is_none() {
            return SidecarStatus::Terminated;
        }
        if TcpStream::connect_timeout(&addr, Duration::from_millis(500)).is_ok() {
            return SidecarStatus::Ready;
        }
        std::thread::sleep(Duration::from_millis(250));
    }
    if app.state::<Sidecar>().0.lock().unwrap().is_none() {
        SidecarStatus::Terminated
    } else {
        SidecarStatus::TimedOut
    }
}

fn shutdown_sidecar(app: &tauri::AppHandle) {
    let Some(mut child) = app.state::<Sidecar>().0.lock().unwrap().take() else {
        return;
    };
    // PyInstaller one-file builds run the server in a child of the bootloader,
    // so `child.kill()` would orphan it; ask the sidecar to exit itself instead.
    if child.write(b"sidecar shutdown\n").is_err() {
        let _ = child.kill();
    }
}

fn main() {
    tauri::Builder::default()
        // a second launch would spawn another app and sidecar, focus the running app instead
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.show();
                let _ = window.set_focus();
            }
        }))
        // sidecar output ends up in the app log dir, release builds have no console
        .plugin(
            tauri_plugin_log::Builder::new()
                .level(log::LevelFilter::Info)
                .build(),
        )
        .plugin(tauri_plugin_shell::init())
        .manage(Sidecar(Mutex::new(None)))
        .setup(|app| {
            let handle = app.handle().clone();
            let port_rx = match spawn_sidecar(&handle) {
                Ok(rx) => Some(rx),
                Err(e) => {
                    log::error!("[tauri] Failed to spawn sidecar: {e}");
                    None
                }
            };
            let window_config = app
                .config()
                .app
                .windows
                .first()
                .ok_or("missing window config")?
                .clone();
            // Create the webview only after the sidecar binds its ephemeral port and
            // starts accepting connections so the first frontend requests do not race startup.
            std::thread::spawn(move || {
                let deadline = Instant::now() + SIDECAR_TIMEOUT;
                let port = port_rx.and_then(|rx| {
                    let remaining = deadline.saturating_duration_since(Instant::now());
                    rx.recv_timeout(remaining).ok().flatten()
                });
                let Some(port) = port else {
                    log::error!("[tauri] Sidecar did not report a listening port");
                    handle.exit(1);
                    return;
                };
                match wait_for_sidecar(&handle, port, deadline) {
                    SidecarStatus::Ready => {}
                    SidecarStatus::Terminated => {
                        log::error!("[tauri] Sidecar terminated before accepting connections on port {port}");
                        handle.exit(1);
                        return;
                    }
                    SidecarStatus::TimedOut => {
                        log::error!("[tauri] Sidecar not reachable on port {port} before timeout");
                        handle.exit(1);
                        return;
                    }
                }
                let main_handle = handle.clone();
                if let Err(e) = handle.run_on_main_thread(move || {
                    let window = match WebviewWindowBuilder::from_config(&main_handle, &window_config)
                    {
                        Ok(builder) => builder
                            .initialization_script(format!(
                                "window.__API_BASE__ = 'http://127.0.0.1:{port}';"
                            ))
                            .visible(true)
                            .build(),
                        Err(e) => Err(e),
                    };
                    if let Err(e) = window {
                        log::error!("[tauri] Failed to create main window: {e}");
                        main_handle.exit(1);
                    }
                }) {
                    log::error!("[tauri] Failed to dispatch window creation: {e}");
                    handle.exit(1);
                }
            });
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("Error while running tauri application")
        .run(|app, event| {
            if let RunEvent::Exit = event {
                shutdown_sidecar(app);
            }
        });
}
