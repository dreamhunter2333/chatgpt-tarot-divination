import { useCallback, useEffect, useRef, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { useGlobalState } from '@/store'
import MarketPage from '@/pages/Market'
import AboutPage from '@/pages/About'
import SettingsPage from '@/pages/Settings'
import LoginPage from '@/pages/Login'
import HistoryPage from '@/pages/History'
import TarotPage from '@/pages/divination/TarotPage'
import BirthdayPage from '@/pages/divination/BirthdayPage'
import NewNamePage from '@/pages/divination/NewNamePage'
import NamePage from '@/pages/divination/NamePage'
import DreamPage from '@/pages/divination/DreamPage'
import PlumFlowerPage from '@/pages/divination/PlumFlowerPage'
import FatePage from '@/pages/divination/FatePage'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { RefreshCw, Sparkles } from 'lucide-react'
import MainLayout from '@/layouts/MainLayout'
import { API_BASE } from '@/config/api'

const INITIAL_RETRY_DELAYS_MS = [
  500, 500, 1000, 1000, 1000,
  2000, 2000, 2000, 2000, 2000,
  2000, 2000, 2000, 2000, 2000,
]


function App() {
  const {
    jwt,
    setSettings,
    settings
  } = useGlobalState()

  const [loading, setLoading] = useState(false)
  const activeRequestRef = useRef<AbortController | null>(null)

  const fetchSettings = useCallback(async (retryDelays: number[] = []) => {
    activeRequestRef.current?.abort()
    const controller = new AbortController()
    activeRequestRef.current = controller
    const { signal } = controller

    setLoading(true)
    try {
      for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
        if (signal.aborted) return
        try {
          const response = await fetch(`${API_BASE}/api/v1/settings`, {
            method: 'GET',
            signal,
            headers: {
              Authorization: `Bearer ${jwt || 'xxx'}`,
              'Content-Type': 'application/json',
            },
          })
          if (signal.aborted) return
          if (response.ok) {
            const data = await response.json()
            if (signal.aborted) return
            setSettings({ ...data, fetched: true, error: null })
          } else {
            setSettings({
              fetched: true,
              error: `获取配置失败（${response.status}${response.statusText ? ` ${response.statusText}` : ''}）`,
            })
          }
          return
        } catch (error) {
          if (signal.aborted) return
          if (attempt < retryDelays.length) {
            await new Promise<void>((resolve) => {
              const timer = setTimeout(() => {
                signal.removeEventListener('abort', onAbort)
                resolve()
              }, retryDelays[attempt])
              const onAbort = () => {
                clearTimeout(timer)
                resolve()
              }
              signal.addEventListener('abort', onAbort, { once: true })
            })
            if (signal.aborted) return
            continue
          }
          console.error(error)
          setSettings({
            fetched: true,
            error: '无法连接到后端服务，请稍后重试',
          })
        }
      }
    } finally {
      if (activeRequestRef.current === controller) {
        activeRequestRef.current = null
        setLoading(false)
      }
    }
  }, [jwt, setSettings])

  useEffect(() => {
    fetchSettings(INITIAL_RETRY_DELAYS_MS)
    return () => {
      activeRequestRef.current?.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      {loading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="text-center space-y-4">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary/20 border-t-primary mx-auto"></div>
              <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 w-6 text-primary animate-pulse" />
            </div>
            <p className="text-sm font-medium text-muted-foreground animate-pulse">
              星辰指引中...
            </p>
          </div>
        </div>
      )}

      <MainLayout>
        {settings.error && (
          <Alert variant="destructive" className="glass mb-6 flex items-center justify-between gap-4">
            <AlertDescription>{settings.error}</AlertDescription>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchSettings()}
              disabled={loading}
              className="shrink-0 gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              重试
            </Button>
          </Alert>
        )}
        {settings.fetched && !settings.error ? (
          <Routes>
            <Route path="/" element={<MarketPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/divination/tarot" element={<TarotPage />} />
            <Route path="/divination/birthday" element={<BirthdayPage />} />
            <Route path="/divination/new_name" element={<NewNamePage />} />
            <Route path="/divination/name" element={<NamePage />} />
            <Route path="/divination/dream" element={<DreamPage />} />
            <Route path="/divination/plum_flower" element={<PlumFlowerPage />} />
            <Route path="/divination/fate" element={<FatePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/login/:login_type" element={<LoginPage />} />
            <Route path="/history/:type" element={<HistoryPage />} />
          </Routes>
        ) : settings.error ? (
          <Routes>
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={null} />
          </Routes>
        ) : null}
      </MainLayout>
      <Toaster />
    </>
  )
}

export default App
