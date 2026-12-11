import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { useGlobalState } from '@/store'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Loader2, RefreshCw } from 'lucide-react'
import MainLayout from '@/layouts/MainLayout'
import { API_BASE } from '@/config/api'

const MarketPage = lazy(() => import('@/pages/Market'))
const AboutPage = lazy(() => import('@/pages/About'))
const SettingsPage = lazy(() => import('@/pages/Settings'))
const LoginPage = lazy(() => import('@/pages/Login'))
const HistoryPage = lazy(() => import('@/pages/History'))
const TarotPage = lazy(() => import('@/pages/divination/TarotPage'))
const BirthdayPage = lazy(() => import('@/pages/divination/BirthdayPage'))
const NewNamePage = lazy(() => import('@/pages/divination/NewNamePage'))
const NamePage = lazy(() => import('@/pages/divination/NamePage'))
const DreamPage = lazy(() => import('@/pages/divination/DreamPage'))
const PlumFlowerPage = lazy(() => import('@/pages/divination/PlumFlowerPage'))
const FatePage = lazy(() => import('@/pages/divination/FatePage'))
const ZiweiPage = lazy(() => import('@/pages/divination/ZiweiPage'))

function PageFallback() {
  return (
    <div className="flex items-center justify-center py-24 text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin text-primary" />
    </div>
  )
}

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
      <MainLayout>
        {settings.error && (
          <Alert variant="destructive" className="mb-6 flex items-center justify-between gap-4">
            <AlertDescription>{settings.error}</AlertDescription>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchSettings()}
              disabled={loading}
              className="shrink-0 gap-1.5"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              重试
            </Button>
          </Alert>
        )}
        <Suspense fallback={<PageFallback />}>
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
            <Route path="/divination/ziwei" element={<ZiweiPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/login/:login_type" element={<LoginPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/history/:type" element={<HistoryPage />} />
          </Routes>
        </Suspense>
      </MainLayout>
      <Toaster />
    </>
  )
}

export default App
