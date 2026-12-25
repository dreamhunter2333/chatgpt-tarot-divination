import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { useGlobalState } from '@/store'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Loader2, RefreshCw } from 'lucide-react'
import MainLayout from '@/layouts/MainLayout'
import { API_BASE } from '@/config/api'
import { getDivinationOption } from '@/config/constants'
import { LazyPages } from '@/lib/routePrefetch'

const {
  MarketPage,
  AboutPage,
  SettingsPage,
  LoginPage,
  HistoryPage,
  TarotPage,
  BirthdayPage,
  NewNamePage,
  NamePage,
  DreamPage,
  PlumFlowerPage,
  FatePage,
  ZiweiPage,
  ShaoziPage,
  LiuyaoPage,
  RunesPage,
  XiaoLiuRenPage,
  GuanyinPage,
  NumerologyPage,
  LenormandPage,
  AstrologyPage,
  AlmanacPage,
  SynastryPage,
  CeziPage,
  AstroDicePage,
  MayaPage,
  QimenPage,
  FusionPage,
  FengshuiPage,
  OracleBookPage,
  HumanDesignPage,
} = LazyPages

function PageFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center py-28 gap-3 text-muted-foreground"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/25 bg-primary/5">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      </div>
      <span className="text-xs tracking-wide">正在载入页面…</span>
    </div>
  )
}

const INITIAL_RETRY_DELAYS_MS = [
  500, 500, 1000, 1000, 1000,
  2000, 2000, 2000, 2000, 2000,
  2000, 2000, 2000, 2000, 2000,
]


function App() {
  const { pathname } = useLocation()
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

  // 动态同步路由级 SEO 标题、描述与 canonical 链接
  useEffect(() => {
    const baseTitle = '灵枢占卜 · AI 占卜'
    const defaultTitle =
      '灵枢占卜 · AI 占卜 - 塔罗牌、紫微斗数、奇门遁甲、人类图、东西方合参等 26 门智能占卜'
    const defaultDesc =
      '融合东方易理与西方神秘学的 AI 智能占卜与排盘平台，提供塔罗牌真抽牌、东西方双盘合参、紫微斗数、奇门遁甲、人类图九大能量中心、八宅风水罗盘、西方本命星盘、占星骰子、玛雅卓尔金历、答案之书神谕等 26 门占卜服务。'

    let title = defaultTitle
    let desc = defaultDesc

    if (pathname.startsWith('/divination/')) {
      const key = pathname.split('/')[2]
      const opt = key ? getDivinationOption(key) : undefined
      if (opt) {
        title = `${opt.title} - ${baseTitle}`
        desc = `${opt.title}：${opt.description}。`
      }
    } else if (pathname === '/about') {
      title = `占卜典籍与释义 - ${baseTitle}`
      desc = '深入了解 26 门东西方传统与现代占卜术的起源、排盘原理与文化释义。'
    } else if (pathname.startsWith('/history')) {
      title = `占卜典录 - ${baseTitle}`
      desc = '回顾历史占卜记录、签文长图分享与多轮追问对话。'
    } else if (pathname === '/settings') {
      title = `API 设置 - ${baseTitle}`
    }

    document.title = title
    const metaDesc = document.querySelector('meta[name="description"]')
    if (metaDesc) metaDesc.setAttribute('content', desc)
    const ogTitle = document.querySelector('meta[property="og:title"]')
    if (ogTitle) ogTitle.setAttribute('content', title)
    const ogDesc = document.querySelector('meta[property="og:description"]')
    if (ogDesc) ogDesc.setAttribute('content', desc)
    const canonical = document.querySelector('link[rel="canonical"]')
    if (canonical) {
      canonical.setAttribute('href', `https://divination.app.awsl.uk${pathname === '/' ? '/' : pathname}`)
    }
  }, [pathname])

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
        {/* 使用 pathname 作为 Suspense key，确保切换至未下载完的懒加载路由时立即展示加载态而不是停留在旧页面 */}
        <Suspense key={pathname} fallback={<PageFallback />}>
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
            <Route path="/divination/shaozi" element={<ShaoziPage />} />
            <Route path="/divination/liuyao" element={<LiuyaoPage />} />
            <Route path="/divination/runes" element={<RunesPage />} />
            <Route path="/divination/xiaoliuren" element={<XiaoLiuRenPage />} />
            <Route path="/divination/guanyin" element={<GuanyinPage />} />
            <Route path="/divination/numerology" element={<NumerologyPage />} />
            <Route path="/divination/lenormand" element={<LenormandPage />} />
            <Route path="/divination/astrology" element={<AstrologyPage />} />
            <Route path="/divination/almanac" element={<AlmanacPage />} />
            <Route path="/divination/synastry" element={<SynastryPage />} />
            <Route path="/divination/cezi" element={<CeziPage />} />
            <Route path="/divination/astro_dice" element={<AstroDicePage />} />
            <Route path="/divination/maya" element={<MayaPage />} />
            <Route path="/divination/qimen" element={<QimenPage />} />
            <Route path="/divination/fusion" element={<FusionPage />} />
            <Route path="/divination/fengshui" element={<FengshuiPage />} />
            <Route path="/divination/oracle_book" element={<OracleBookPage />} />
            <Route path="/divination/human_design" element={<HumanDesignPage />} />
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
