import { ReactNode, useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTodayAlmanac } from '@/hooks/useTodayAlmanac'
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ChevronsUpDown,
  Compass,
  Globe,
  History,
  LogIn,
  LogOut,
  Moon,
  Palette,
  Search,
  Settings,
  Sparkles,
  Sun,
  X,
} from 'lucide-react'
import { GithubIcon } from '@/components/GithubIcon'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  CATEGORY_TONES,
  DIVINATION_CATEGORIES,
  DIVINATION_OPTIONS,
  THEME_PRESETS,
  type DivinationCategory,
  getDivinationOption,
} from '@/config/constants'
import { formatRateLimit } from '@/utils/rateLimit'
import { prefetchRoute } from '@/lib/routePrefetch'
import { useGlobalState } from '@/store'
import { useIsMobile } from '@/hooks'
import { LOCALE_OPTIONS, useI18n } from '@/lib/i18n'

interface MainLayoutProps {
  children: ReactNode
}

export default function MainLayout({ children }: MainLayoutProps) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const isMobile = useIsMobile()
  const { isDark, themePreset, setThemePreset, settings, setJwt, customOpenAISettings } =
    useGlobalState()
  const { locale, setLocale, t, categoryLabel, themeMeta, divinationMeta } = useI18n()

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const activeThemeMeta =
    THEME_PRESETS.find((t) => t.key === themePreset) ?? THEME_PRESETS[0]

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', isDark)
    root.setAttribute('data-theme', themePreset)
    root.style.colorScheme = isDark ? 'dark' : 'light'
    const themeColor = activeThemeMeta.metaColor
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.setAttribute('content', themeColor)
    })
  }, [isDark, themePreset, activeThemeMeta.metaColor])

  const [switcherOpen, setSwitcherOpen] = useState(false)
  const [switcherCategory, setSwitcherCategory] = useState<'all' | DivinationCategory>('all')
  const [switcherQuery, setSwitcherQuery] = useState('')
  const switcherDialogRef = useRef<HTMLDialogElement | null>(null)
  const switcherTitleId = useId()

  useEffect(() => {
    const dialog = switcherDialogRef.current
    if (!dialog) return
    if (switcherOpen && !dialog.open) {
      dialog.showModal()
    } else if (!switcherOpen && dialog.open) {
      dialog.close()
    }
  }, [switcherOpen])

  useEffect(() => {
    const dialog = switcherDialogRef.current
    if (!dialog) return
    const onClose = () => {
      dialog.returnValue = ''
      setSwitcherOpen(false)
    }
    dialog.addEventListener('close', onClose)
    return () => dialog.removeEventListener('close', onClose)
  }, [])

  // 为不支持 closedby="any" 的浏览器（如 Safari）提供轻触外部关闭回退
  useEffect(() => {
    const dialog = switcherDialogRef.current
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return
    let pressedOutside = false
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect()
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      )
    }
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e)
    }
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close()
      pressedOutside = false
    }
    dialog.addEventListener('pointerdown', onDown)
    dialog.addEventListener('pointerup', onUp)
    return () => {
      dialog.removeEventListener('pointerdown', onDown)
      dialog.removeEventListener('pointerup', onUp)
    }
  }, [])

  const [isXlDesktop, setIsXlDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1280px)').matches : false
  )

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1280px)')
    const onChange = () => setIsXlDesktop(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const showAd =
    !isMobile &&
    isXlDesktop &&
    Boolean(settings.ad_client?.startsWith('ca-pub-')) &&
    Boolean(settings.ad_slot)
  const [adCollapsed, setAdCollapsed] = useState(false)
  const adInsRef = useRef<HTMLModElement | null>(null)

  useEffect(() => {
    if (!showAd || !settings.fetched || !settings.ad_client) return
    const unit = adInsRef.current
    if (!unit) return

    const syncAdVisibility = () => {
      const adStatus = unit.getAttribute('data-ad-status')
      if (adStatus === 'unfilled') {
        setAdCollapsed(true)
      } else if (adStatus === 'filled' || unit.offsetHeight >= 20) {
        setAdCollapsed(false)
      }
    }

    const observer = new MutationObserver(syncAdVisibility)
    observer.observe(unit, { attributes: true, attributeFilter: ['data-ad-status'] })

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (unit.offsetHeight >= 20 && unit.getAttribute('data-ad-status') !== 'unfilled') {
              setAdCollapsed(false)
            }
          })
        : null
    resizeObserver?.observe(unit)

    // 仅加载基础 adsbygoogle.js（不带 ?client=...），只渲染右侧手动 <ins> 广告位，
    // 避免触发 Google Auto Ads 在页脚下方自动插入横幅和底部锚定条破坏页面滚动
    const scriptId = 'adsense-sdk-script'
    let script = document.getElementById(scriptId) as HTMLScriptElement | null
    const onScriptError = () => setAdCollapsed(true)
    if (!script) {
      script = document.createElement('script')
      script.id = scriptId
      script.async = true
      script.crossOrigin = 'anonymous'
      script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'
      script.addEventListener('error', onScriptError, { once: true })
      document.head.appendChild(script)
    }

    try {
      if (!unit.hasAttribute('data-ad-pushed')) {
        unit.setAttribute('data-ad-pushed', '')
        ;(window.adsbygoogle = window.adsbygoogle || []).push({})
      }
    } catch (e) {
      console.error('AdSense error:', e)
      setAdCollapsed(true)
    }

    // 若浏览器插件静默拦截广告脚本（既不触发 error 也不填充高度），超时后用 CSS 折叠而非卸载 DOM；
    // 若跨境网络慢于 6s 才填充成功，MutationObserver / ResizeObserver 会自动重新展开
    const fallbackTimer = window.setTimeout(() => {
      const adStatus = unit.getAttribute('data-ad-status')
      if (adStatus !== 'filled' && unit.offsetHeight < 20) {
        setAdCollapsed(true)
      }
    }, 6000)

    return () => {
      observer.disconnect()
      resizeObserver?.disconnect()
      window.clearTimeout(fallbackTimer)
      script?.removeEventListener('error', onScriptError)
    }
  }, [showAd, settings.fetched, settings.ad_client])

  const almanac = useTodayAlmanac()
  const todayLunar = almanac?.shortPillars || ''

  const logOut = () => {
    setJwt('')
    window.location.reload()
  }

  const quota = settings.user_name ? settings.user_rate_limit : settings.rate_limit
  const status = !settings.fetched
    ? null
    : customOpenAISettings.enable && customOpenAISettings.apiKey
      ? {
          label: '自定义 API',
          tone: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
        }
      : settings.enable_rate_limit
        ? {
            label: `${settings.user_name ? '已登录' : '游客'} · ${formatRateLimit(quota)}`,
            tone: 'text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/25',
          }
        : null

  // 移动端顶栏标题推导
  const currentDivinationKey = pathname.startsWith('/divination/')
    ? pathname.split('/')[2]
    : null
  const currentDivination = currentDivinationKey ? getDivinationOption(currentDivinationKey) : null
  const mobileTitle = currentDivination
    ? divinationMeta(currentDivination).title
    : pathname.startsWith('/history')
      ? t.navHistory
      : pathname === '/settings'
        ? t.navSettings
        : pathname === '/about'
          ? t.navEncyclopedia
          : pathname.startsWith('/login')
            ? t.login
            : t.brand

  const isHome = pathname === '/'
  const isDivinationRoute = pathname.startsWith('/divination')

  const [sidebarQuery, setSidebarQuery] = useState('')
  const [openGroups, setOpenGroups] = useState<Record<DivinationCategory, boolean>>(() => {
    const activeCat = currentDivination?.category
    return {
      eastern_destiny: activeCat ? activeCat === 'eastern_destiny' : true,
      eastern_oracle: activeCat === 'eastern_oracle',
      western: activeCat ? activeCat === 'western' : true,
      daily: activeCat === 'daily',
    }
  })

  useEffect(() => {
    if (currentDivination?.category) {
      setOpenGroups((prev) =>
        prev[currentDivination.category]
          ? prev
          : { ...prev, [currentDivination.category]: true }
      )
    }
  }, [pathname, currentDivination?.category])

  const toggleGroup = (cat: DivinationCategory) => {
    setOpenGroups((prev) => ({ ...prev, [cat]: !prev[cat] }))
  }

  const normalizedQuery = sidebarQuery.trim().toLowerCase()
  const filteredSidebarOptions = normalizedQuery
    ? DIVINATION_OPTIONS.filter((opt) => {
        const loc = divinationMeta(opt)
        return (
          opt.label.toLowerCase().includes(normalizedQuery) ||
          opt.title.toLowerCase().includes(normalizedQuery) ||
          opt.badge.toLowerCase().includes(normalizedQuery) ||
          loc.label.toLowerCase().includes(normalizedQuery) ||
          loc.title.toLowerCase().includes(normalizedQuery) ||
          loc.badge.toLowerCase().includes(normalizedQuery)
        )
      })
    : []

  const sidebarCategories = DIVINATION_CATEGORIES.filter(
    (c): c is { key: DivinationCategory; label: string } => c.key !== 'all'
  )

  const normalizedSwitcherQuery = switcherQuery.trim().toLowerCase()
  const filteredSwitcherOptions = DIVINATION_OPTIONS.filter((opt) => {
    if (switcherCategory !== 'all' && opt.category !== switcherCategory) return false
    if (normalizedSwitcherQuery) {
      const loc = divinationMeta(opt)
      return (
        opt.title.toLowerCase().includes(normalizedSwitcherQuery) ||
        opt.label.toLowerCase().includes(normalizedSwitcherQuery) ||
        opt.badge.toLowerCase().includes(normalizedSwitcherQuery) ||
        loc.title.toLowerCase().includes(normalizedSwitcherQuery) ||
        loc.label.toLowerCase().includes(normalizedSwitcherQuery) ||
        loc.badge.toLowerCase().includes(normalizedSwitcherQuery)
      )
    }
    return true
  })

  return (
    <div className="app-shell bg-background text-foreground flex flex-col lg:flex-row">
      {/* ================= 桌面端左侧常驻典籍侧栏 (≥ 1024px) ================= */}
      <aside
        aria-label="主导航侧栏"
        className="hidden lg:flex lg:flex-col lg:w-64 xl:w-68 shrink-0 border-r border-border/75 bg-card/65 sticky top-0 h-screen overflow-y-auto"
      >
        {/* 品牌头 */}
        <div className="px-5 pt-6 pb-4 border-b border-border/60">
          <Link to="/" className="flex items-center gap-3 group">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="font-serif-display text-lg font-semibold tracking-tight text-foreground leading-tight">
                {t.brand}
              </div>
              {todayLunar && (
                <div className="text-[11px] text-muted-foreground font-mono-data mt-0.5 truncate">
                  {todayLunar}
                </div>
              )}
            </div>
          </Link>
        </div>

        {/* 导航菜单 */}
        <nav className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-3 py-4 space-y-5">
          <div className="space-y-1">
            <Link
              to="/"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                isHome
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
              }`}
            >
              <Compass className="h-4 w-4 shrink-0" />
              {t.navObservatory}
            </Link>
            <Link
              to="/history"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                pathname.startsWith('/history')
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
              }`}
            >
              <History className="h-4 w-4 shrink-0" />
              {t.navHistory}
            </Link>
          </div>

          {/* 侧栏快捷搜索 */}
          <div className="relative px-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={sidebarQuery}
              onChange={(e) => setSidebarQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full h-8 rounded-lg border border-border/75 bg-background/70 pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground/75 focus:outline-none focus:border-primary/60 transition-colors"
            />
            {sidebarQuery && (
              <button
                type="button"
                onClick={() => setSidebarQuery('')}
                aria-label="清空搜索"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {normalizedQuery ? (
            <div className="space-y-1">
              <div className="px-3 pb-1 text-[11px] font-medium text-muted-foreground/80">
                搜索结果（{filteredSidebarOptions.length}）
              </div>
              {filteredSidebarOptions.length > 0 ? (
                filteredSidebarOptions.map(({ key, label, icon: Icon }) => {
                  const path = `/divination/${key}`
                  const active = pathname === path
                  return (
                    <Link
                      key={key}
                      to={path}
                      onMouseEnter={() => prefetchRoute(path)}
                      onFocus={() => prefetchRoute(path)}
                      onPointerDown={() => prefetchRoute(path)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-colors ${
                        active
                          ? 'bg-primary/10 text-primary font-medium'
                          : 'text-foreground/80 hover:bg-muted/70 hover:text-foreground'
                      }`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-primary' : 'text-muted-foreground'}`} />
                      <span className="truncate">{label}</span>
                    </Link>
                  )
                })
              ) : (
                <div className="px-3 py-2 text-xs text-muted-foreground">未找到匹配的占卜术</div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {sidebarCategories.map((cat) => {
                const items = DIVINATION_OPTIONS.filter((o) => o.category === cat.key)
                const isOpen = openGroups[cat.key]
                const hasActive = items.some((o) => pathname === `/divination/${o.key}`)
                return (
                  <div key={cat.key} className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => toggleGroup(cat.key)}
                      aria-expanded={isOpen}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                        hasActive
                          ? 'text-primary'
                          : 'text-muted-foreground/85 hover:text-foreground hover:bg-muted/50'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span>{categoryLabel(cat.key)}</span>
                        <span className="font-mono-data text-[10px] opacity-70">{items.length}</span>
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-150 ${
                          isOpen ? 'rotate-0' : '-rotate-90'
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="space-y-0.5 pl-1">
                        {items.map((opt) => {
                          const { key, icon: Icon } = opt
                          const localized = divinationMeta(opt)
                          const path = `/divination/${key}`
                          const active = pathname === path
                          return (
                            <Link
                              key={key}
                              to={path}
                              onMouseEnter={() => prefetchRoute(path)}
                              onFocus={() => prefetchRoute(path)}
                              onPointerDown={() => prefetchRoute(path)}
                              className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] transition-colors ${
                                active
                                  ? 'bg-primary/10 text-primary font-medium'
                                  : 'text-foreground/80 hover:bg-muted/70 hover:text-foreground'
                              }`}
                            >
                              <Icon
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  active ? 'text-primary' : 'text-muted-foreground'
                                }`}
                              />
                              <span className="truncate">{localized.label}</span>
                            </Link>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

        </nav>

        {/* 侧栏底部固定菜单、状态与工具（不随占卜列表滚动） */}
        <div className="shrink-0 max-h-[50vh] overflow-y-auto custom-scrollbar p-3.5 border-t border-border/60 space-y-2.5">
          <nav
            aria-label={`${t.navEncyclopedia} / ${t.navSettings}`}
            className="space-y-1"
          >
            <Link
              to="/about"
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                pathname === '/about'
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
              }`}
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              {t.navEncyclopedia}
            </Link>
            <Link
              to="/settings"
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                pathname === '/settings'
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
              }`}
            >
              <Settings className="h-4 w-4 shrink-0" />
              {t.navSettings}
            </Link>
          </nav>

          {status && (
            <Link
              to="/settings"
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-opacity hover:opacity-80 ${status.tone}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current shrink-0" />
              <span className="truncate">{status.label}</span>
            </Link>
          )}

          <div className="flex items-center justify-between gap-1.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="flex-1 justify-start gap-2 h-9 text-xs text-muted-foreground hover:text-foreground"
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-border/80 shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${activeThemeMeta.swatchBg} 50%, ${activeThemeMeta.swatchAccent} 50%)`,
                    }}
                  />
                  <span className="truncate">{themeMeta(activeThemeMeta.key).label}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" side="top" className="w-52">
                <DropdownMenuLabel className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <Palette className="h-3.5 w-3.5" />
                  {t.themeMenuTitle}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {THEME_PRESETS.map((preset) => {
                  const selected = preset.key === themePreset
                  const tMeta = themeMeta(preset.key)
                  return (
                    <DropdownMenuItem
                      key={preset.key}
                      onSelect={() => setThemePreset(preset.key)}
                      className="flex items-center justify-between gap-2 py-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-4 w-4 rounded-full border border-border shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${preset.swatchBg} 50%, ${preset.swatchAccent} 50%)`,
                          }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-medium leading-tight">{tMeta.label}</div>
                          <div className="text-[10px] text-muted-foreground truncate">
                            {tMeta.description}
                          </div>
                        </div>
                      </div>
                      {selected && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t.languageMenuTitle}
                  title={t.languageMenuTitle}
                  className="h-9 w-9 text-muted-foreground hover:text-foreground shrink-0"
                >
                  <Globe className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" side="top" className="w-40">
                <DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
                  {t.languageMenuTitle}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {LOCALE_OPTIONS.map((opt) => (
                  <DropdownMenuItem
                    key={opt.key}
                    onSelect={() => setLocale(opt.key)}
                    className="flex items-center justify-between text-xs"
                  >
                    <span>{opt.label}</span>
                    {locale === opt.key && <Check className="h-3.5 w-3.5 text-primary" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="ghost"
              size="icon"
              asChild
              className="h-9 w-9 text-muted-foreground hover:text-foreground shrink-0"
            >
              <a
                href="https://github.com/dreamhunter2333/chatgpt-tarot-divination"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                title="GitHub"
              >
                <GithubIcon className="h-4 w-4" />
              </a>
            </Button>

            {settings.enable_login &&
              (settings.user_name ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`账户：${settings.user_name}`}
                      className="h-9 w-9 rounded-full shrink-0"
                    >
                      {settings.login_type === 'github' ? (
                        <img
                          src={`https://github.com/${settings.user_name}.png?size=48`}
                          alt=""
                          className="h-6 w-6 rounded-full"
                        />
                      ) : (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                          {settings.user_name.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel className="font-normal">
                      <div className="truncate text-sm font-medium text-foreground">
                        {settings.user_name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        已通过 {settings.login_type === 'github' ? 'GitHub' : settings.login_type} 登录
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={logOut}
                      className="text-destructive focus:text-destructive"
                    >
                      <LogOut />
                      登出
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/login')}
                  className="h-9 px-2.5 gap-1 text-xs shrink-0"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  登录
                </Button>
              ))}
          </div>
        </div>
      </aside>

      {/* ================= 移动端顶部精炼栏 (< 1024px) ================= */}
      <header className="lg:hidden sticky top-0 z-40 border-b border-border/70 bg-background/92 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="h-13 px-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {isHome ? (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Sparkles className="h-4 w-4" />
              </span>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  if (window.history.length > 1) {
                    navigate(-1)
                  } else {
                    navigate('/')
                  }
                }}
                aria-label="返回上一页"
                className="h-10 w-10 -ml-1.5 shrink-0"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
            )}
            <div className="min-w-0">
              {isDivinationRoute && currentDivination ? (
                (() => {
                  const CurrentIcon = currentDivination.icon
                  const localizedCurrent = divinationMeta(currentDivination)
                  return (
                    <button
                      type="button"
                      onClick={() => setSwitcherOpen(true)}
                      aria-haspopup="dialog"
                      aria-expanded={switcherOpen}
                      aria-label={`${localizedCurrent.title} — ${t.switchLabel}`}
                      className="inline-flex items-center gap-2 rounded-full border border-border/90 bg-card hover:border-primary/45 active:scale-[0.98] shadow-2xs px-3 py-1.5 transition-all min-h-[36px] max-w-full"
                    >
                      <CurrentIcon className="h-4 w-4 text-primary shrink-0" />
                      <span className="font-serif-display text-sm font-semibold tracking-tight text-foreground truncate">
                        {localizedCurrent.title}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[11px] text-primary font-medium pl-1 border-l border-border/70 shrink-0">
                        {t.switchLabel}
                        <ChevronsUpDown className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  )
                })()
              ) : (
                <>
                  <div className="font-serif-display text-base font-semibold tracking-tight text-foreground truncate">
                    {mobileTitle}
                  </div>
                  {isHome && todayLunar && (
                    <div className="text-[11px] text-muted-foreground font-mono-data leading-none mt-0.5">
                      {todayLunar}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            {isDivinationRoute && currentDivination && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => navigate(`/history/${currentDivination.key}`)}
                aria-label="查看历史记录"
                className="h-10 w-10 text-muted-foreground"
              >
                <History className="h-5 w-5" />
              </Button>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t.languageMenuTitle}
                  className="h-10 w-10 text-muted-foreground"
                >
                  <Globe className="h-[18px] w-[18px]" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
                  {t.languageMenuTitle}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {LOCALE_OPTIONS.map((opt) => (
                  <DropdownMenuItem
                    key={opt.key}
                    onSelect={() => setLocale(opt.key)}
                    className="flex items-center justify-between text-xs"
                  >
                    <span>{opt.label}</span>
                    {locale === opt.key && <Check className="h-3.5 w-3.5 text-primary" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`切换主题皮肤（当前：${activeThemeMeta.label}）`}
                  className="h-10 w-10 text-muted-foreground"
                >
                  {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <Palette className="h-3.5 w-3.5" />
                  意境配色皮肤
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {THEME_PRESETS.map((preset) => {
                  const selected = preset.key === themePreset
                  return (
                    <DropdownMenuItem
                      key={preset.key}
                      onSelect={() => setThemePreset(preset.key)}
                      className="flex items-center justify-between gap-2 py-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-4 w-4 rounded-full border border-border shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${preset.swatchBg} 50%, ${preset.swatchAccent} 50%)`,
                          }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-medium leading-tight">{preset.label}</div>
                          <div className="text-[10px] text-muted-foreground truncate">
                            {preset.description}
                          </div>
                        </div>
                      </div>
                      {selected && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="ghost"
              size="icon"
              asChild
              className="h-10 w-10 text-muted-foreground"
            >
              <a
                href="https://github.com/dreamhunter2333/chatgpt-tarot-divination"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub 仓库"
                title="GitHub"
              >
                <GithubIcon className="h-[18px] w-[18px]" />
              </a>
            </Button>

            {settings.enable_login &&
              (settings.user_name ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`账户：${settings.user_name}`}
                      className="h-10 w-10 rounded-full"
                    >
                      {settings.login_type === 'github' ? (
                        <img
                          src={`https://github.com/${settings.user_name}.png?size=48`}
                          alt=""
                          className="h-7 w-7 rounded-full"
                        />
                      ) : (
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                          {settings.user_name.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel className="font-normal">
                      <div className="truncate text-sm font-medium">{settings.user_name}</div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={logOut} className="text-destructive focus:text-destructive">
                      <LogOut />
                      登出
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => navigate('/login')}
                  aria-label="登录"
                  className="h-10 w-10 text-muted-foreground"
                >
                  <LogIn className="h-5 w-5" />
                </Button>
              ))}
          </div>
        </div>

      </header>

      {/* 移动端：原生 <dialog> 底部「择术起卦」切换面板（替代难滑的顶部气泡条） */}
      <dialog
        ref={switcherDialogRef}
        aria-labelledby={switcherTitleId}
        {...({ closedby: 'any' } as Record<string, unknown>)}
        className="divination-dialog fixed inset-x-0 bottom-0 m-0 mt-auto w-full rounded-t-2xl shadow-2xl overflow-hidden"
      >
        <div className="bg-card text-card-foreground border-t border-border/80 rounded-t-2xl pb-safe max-h-[90dvh] flex flex-col">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-border/70 shrink-0">
            <h1 id={switcherTitleId} className="font-serif-display text-base font-semibold">
              选择占卜术（{DIVINATION_OPTIONS.length} 门）
            </h1>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setSwitcherOpen(false)}
              aria-label="关闭"
              className="h-9 w-9 rounded-full"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="px-4 pt-3 pb-2.5 space-y-2.5 border-b border-border/60 bg-muted/20 shrink-0">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={switcherQuery}
                onChange={(e) => setSwitcherQuery(e.target.value)}
                placeholder="搜索占卜术名称或关键词…"
                aria-label="搜索占卜术"
                className="w-full h-9 rounded-xl border border-border/80 bg-background pl-8.5 pr-8 text-xs text-foreground placeholder:text-muted-foreground/75 focus:outline-none focus:border-primary/60"
              />
              {switcherQuery && (
                <button
                  type="button"
                  onClick={() => setSwitcherQuery('')}
                  aria-label="清空搜索"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
              {DIVINATION_CATEGORIES.map((cat) => {
                const active = switcherCategory === cat.key
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setSwitcherCategory(cat.key)}
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-primary/65 bg-primary/15 text-primary'
                        : 'border-border/80 bg-card text-foreground/75'
                    }`}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-3 grid grid-cols-2 gap-2">
            {filteredSwitcherOptions.length > 0 ? (
              filteredSwitcherOptions.map(({ key, title, badge, category, icon: Icon }) => {
                const path = `/divination/${key}`
                const active = pathname === path
                const tone = CATEGORY_TONES[category]
                return (
                  <button
                    key={key}
                    type="button"
                    onPointerDown={() => prefetchRoute(path)}
                    onClick={() => {
                      prefetchRoute(path)
                      setSwitcherOpen(false)
                      setSwitcherQuery('')
                      navigate(path)
                    }}
                    className={`text-left rounded-xl border p-2.5 flex items-center gap-2.5 transition-colors active:scale-[0.98] ${
                      active
                        ? 'border-primary bg-primary/10'
                        : 'border-border/75 bg-background/60 hover:border-primary/40'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                        active ? 'bg-primary text-primary-foreground border-primary' : tone.iconBg
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`font-serif-display text-xs font-semibold truncate ${
                          active ? 'text-primary' : 'text-foreground'
                        }`}
                      >
                        {title}
                      </div>
                      <div className="text-[10px] text-muted-foreground truncate mt-0.5">
                        {badge}
                      </div>
                    </div>
                  </button>
                )
              })
            ) : (
              <div className="col-span-2 py-8 text-center text-xs text-muted-foreground">
                未找到匹配的占卜术
              </div>
            )}
          </div>
        </div>
      </dialog>

      {/* ================= 主内容区 ================= */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex-1 w-full px-3 pt-3.5 pb-20 lg:px-8 lg:py-6 xl:px-10">
          <div className="w-full max-w-[1800px] mx-auto flex items-start gap-6">
            <main className="flex-1 min-w-0">
              {children}
            </main>

            {showAd && (
              <div
                aria-hidden={adCollapsed}
                className={
                  adCollapsed
                    ? 'hidden xl:block w-0 -ml-6 overflow-hidden opacity-0 pointer-events-none shrink-0'
                    : 'hidden xl:block w-[220px] shrink-0'
                }
              >
                <div className="w-[220px]">
                  <ins
                    ref={adInsRef}
                    className="adsbygoogle sticky top-8"
                    style={{ display: 'block', minWidth: '200px' }}
                    data-manual-ad="true"
                    data-ad-client={settings.ad_client}
                    data-ad-slot={settings.ad_slot}
                    data-ad-format="auto"
                    data-full-width-responsive="true"
                  ></ins>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 桌面端极简页脚 */}
        <footer className="hidden lg:block border-t border-border/60 py-3.5 px-6 lg:px-8 xl:px-10 text-xs text-muted-foreground">
          <div className="w-full max-w-[1800px] mx-auto flex items-center justify-between">
            <span>© {new Date().getFullYear()} 灵枢占卜 · 内容由 AI 生成，仅供娱乐与启发思考</span>
            <Link to="/about" className="hover:text-foreground transition-colors">
              占卜典籍说明
            </Link>
          </div>
        </footer>
      </div>

      {/* ================= 移动端底部原生感 Tab Bar (< 1024px) ================= */}
      <nav
        aria-label="移动端底部导航"
        className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border/75 bg-card/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-4 h-15">
          {[
            {
              to: '/',
              label: '观象',
              icon: Compass,
              active: isHome,
            },
            {
              to: currentDivination ? `/divination/${currentDivination.key}` : '/divination/tarot',
              label: '起卦',
              icon: Sparkles,
              active: isDivinationRoute,
            },
            {
              to: '/history',
              label: '典录',
              icon: History,
              active: pathname.startsWith('/history'),
            },
            {
              to: '/settings',
              label: '设置',
              icon: Settings,
              active: pathname === '/settings' || pathname === '/about',
            },
          ].map(({ to, label, icon: Icon, active }) => (
            <Link
              key={label}
              to={to}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors min-h-[48px] ${
                active ? 'text-primary' : 'text-muted-foreground active:text-foreground'
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  )
}
