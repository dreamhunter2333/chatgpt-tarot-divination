import logging
import socket
import sys
import threading
import uvicorn

from src.app import app
from src.config import settings

logging.basicConfig(
    format="%(asctime)s: %(levelname)s: %(name)s: %(message)s",
    level=logging.INFO
)
_logger = logging.getLogger(__name__)
_logger.info(f"settings: {settings.model_dump_json()}")


def stdin_loop(server: uvicorn.Server):
    _logger.info("[sidecar] Waiting for commands...")
    while True:
        line = sys.stdin.readline()
        # EOF means the tauri app is gone (crash or force quit), exit instead of spinning
        if not line:
            _logger.info("[sidecar] stdin closed, shutting down.")
            # uvicorn honours this flag even before startup completes, unlike a signal
            server.should_exit = True
            return
        user_input = line.strip()
        match user_input:
            case "sidecar shutdown":
                _logger.info("[sidecar] Received 'sidecar shutdown' command.")
                server.should_exit = True
                return
            case _:
                _logger.info(
                    f"[sidecar] Invalid command [{user_input}]. Try again."
                )


def start_input_thread(server: uvicorn.Server):
    try:
        input_thread = threading.Thread(target=stdin_loop, args=(server,))
        input_thread.daemon = True  # so it exits when the main program exits
        input_thread.start()
    except Exception as e:
        _logger.exception("[sidecar] Failed to start input handler.", e)


if __name__ == "__main__":
    # pass `--port 0` to let the OS bind an ephemeral port with no TOCTOU race;
    # 12333 keeps standalone runs working
    requested_port = int(sys.argv[sys.argv.index("--port") + 1]) if "--port" in sys.argv else 12333
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    if sys.platform != "win32":
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    sock.bind(("127.0.0.1", requested_port))
    actual_port = sock.getsockname()[1]
    print(f"SIDECAR_PORT={actual_port}", flush=True)
    # cap the wait for in-flight streams, otherwise quitting mid divination keeps the sidecar alive
    server = uvicorn.Server(
        uvicorn.Config(app, host="127.0.0.1", port=actual_port, timeout_graceful_shutdown=3)
    )
    start_input_thread(server)
    try:
        server.run(sockets=[sock])
    finally:
        sock.close()
