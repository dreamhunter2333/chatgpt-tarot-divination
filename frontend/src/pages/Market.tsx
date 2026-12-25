import { KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CATEGORY_TONES,
  DIVINATION_CATEGORIES,
  DIVINATION_OPTIONS,
  DIVINATION_SCENES,
  type DivinationCategory,
  type DivinationScene,
} from '@/config/constants'
import { DivinationHistoryItem, getHistory } from '@/utils/divinationHistory'
import { extractMarkdownSummary } from '@/lib/textSummary'
import { useTodayAlmanac } from '@/hooks/useTodayAlmanac'
import { useBirthProfile } from '@/hooks/useBirthProfile'
import { getDailyPersonalInsight } from '@/lib/dailyFortune'
import { useI18n } from '@/lib/i18n'
import { AstrolabeOrnament } from '@/components/AstrolabeOrnament'
import { Button } from '@/components/ui/button'
import { prefetchRoute } from '@/lib/routePrefetch'
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Clock,
  Orbit,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react'

export default function MarketPage() {
  const navigate = useNavigate()
  const [recentHistory, setRecentHistory] = useState<DivinationHistoryItem[]>([])
  const [activeCategory, setActiveCategory] = useState<'all' | DivinationCategory>('all')
  const [activeScene, setActiveScene] = useState<DivinationScene | null>(null)
  const [query, setQuery] = useState('')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const almanac = useTodayAlmanac()
  const { birthDate } = useBirthProfile()
  const { t, categoryLabel, sceneMeta, divinationMeta } = useI18n()

  const personalDaily = useMemo(
    () => (almanac ? getDailyPersonalInsight(birthDate, almanac.pillars) : null),
    [almanac, birthDate]
  )

  const handleCategoryKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const total = DIVINATION_CATEGORIES.length
    let nextIndex: number | null = null
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % total
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + total) % total
    else if (e.key === 'Home') nextIndex = 0
    else if (e.key === 'End') nextIndex = total - 1
    if (nextIndex === null) return
    e.preventDefault()
    setActiveCategory(DIVINATION_CATEGORIES[nextIndex].key)
    setActiveScene(null)
    tabRefs.current[nextIndex]?.focus()
  }

  useEffect(() => {
    setRecentHistory(getHistory().slice(0, 3))
  }, [])

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase()
    return DIVINATION_OPTIONS.filter((opt) => {
      if (activeCategory !== 'all' && opt.category !== activeCategory) return false
      if (activeScene && !opt.scenes.includes(activeScene)) return false
      if (q) {
        return (
          opt.title.toLowerCase().includes(q) ||
          opt.label.toLowerCase().includes(q) ||
          opt.description.toLowerCase().includes(q) ||
          opt.badge.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [activeCategory, activeScene, query])

  return (
    <div className="space-y-7 md:space-y-8">
      {/* 观象台开篇：实时历盘 + 今日黄历宜忌 + 双旗舰直达 */}
      <section className="relative overflow-hidden rounded-2xl border border-border/80 bg-card px-5 py-6 sm:px-7 sm:py-7 md:px-9 md:py-8">
        <AstrolabeOrnament
          className="absolute -right-14 -top-14 sm:-right-10 sm:-top-10 h-56 w-56 md:h-72 md:w-72 opacity-50"
          spinning
        />

        <div className="relative z-10 max-w-2xl space-y-4">
          {almanac && (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs font-mono-data text-muted-foreground">
              <span>{almanac.solarDate}</span>
              <span aria-hidden="true">·</span>
              <span className="text-primary font-medium">{almanac.pillars}</span>
              <span aria-hidden="true">·</span>
              <span>{almanac.zodiac}年</span>
            </div>
          )}

          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-foreground leading-snug">
              {t.heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {t.heroSubtitle(DIVINATION_OPTIONS.length)}
            </p>
          </div>

          {/* 今日黄历宜忌条 */}
          {almanac && (almanac.yi.length > 0 || almanac.ji.length > 0) && (
            <button
              type="button"
              onClick={() => navigate('/divination/almanac')}
              className="group flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl border border-border/75 bg-muted/35 hover:border-primary/40 px-3.5 py-2 text-left text-xs transition-colors"
            >
              {almanac.yi.length > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold text-[10px]">
                    宜
                  </span>
                  <span className="text-foreground/85">{almanac.yi.join(' · ')}</span>
                </span>
              )}
              {almanac.ji.length > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 font-semibold text-[10px]">
                    忌
                  </span>
                  <span className="text-muted-foreground">{almanac.ji.join(' · ')}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-primary font-medium ml-auto">
                <CalendarCheck className="h-3.5 w-3.5" />
                择吉日
              </span>
            </button>
          )}

          {/* 今日专属流日提示（基于个人生辰档案，零额外大包依赖） */}
          {personalDaily && (
            <button
              type="button"
              onClick={() => navigate('/divination/fusion')}
              className="w-full sm:w-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-xl border border-primary/25 bg-primary/6 hover:border-primary/45 px-3.5 py-2 text-left text-xs transition-colors"
            >
              <span className="inline-flex items-center gap-1 font-semibold text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                今日流日 · {personalDaily.tenGod}
              </span>
              <span className="text-foreground/80">
                本命日主「{personalDaily.natalStem}{personalDaily.natalElement}」逢今日「{personalDaily.todayStem}{personalDaily.todayElement}」：{personalDaily.hint}
              </span>
            </button>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
            <Button
              type="button"
              onClick={() => navigate('/divination/tarot')}
              className="h-10 px-4 gap-2 rounded-xl text-sm font-medium"
            >
              <Sparkles className="h-4 w-4" />
              {t.heroCtaTarot}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/divination/ziwei')}
              className="h-10 px-4 gap-2 rounded-xl text-sm"
            >
              <Orbit className="h-4 w-4" />
              {t.heroCtaZiwei}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/divination/astrology')}
              className="h-10 px-4 gap-2 rounded-xl text-sm"
            >
              <Sun className="h-4 w-4" />
              {t.heroCtaAstrology}
            </Button>
          </div>
        </div>
      </section>

      {/* 场景导览：按你想问的问题快速选术数 */}
      <section aria-label="按场景选术数" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {DIVINATION_SCENES.map((scene) => {
          const active = activeScene === scene.key
          const count = DIVINATION_OPTIONS.filter((o) => o.scenes.includes(scene.key)).length
          const sMeta = sceneMeta(scene.key)
          return (
            <button
              key={scene.key}
              type="button"
              onClick={() => {
                setActiveScene((prev) => (prev === scene.key ? null : scene.key))
                setActiveCategory('all')
              }}
              className={`text-left rounded-xl border px-3.5 py-3 transition-colors ${
                active
                  ? 'border-primary bg-primary/10'
                  : 'border-border/80 bg-card hover:border-primary/40 hover:bg-muted/30'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className={`text-sm font-semibold ${active ? 'text-primary' : 'text-foreground'}`}>
                  {sMeta.label}
                </span>
                <span className="text-[10px] font-mono-data text-muted-foreground">
                  {count}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{sMeta.hint}</p>
            </button>
          )
        })}
      </section>

      {/* 全部占卜术：3 列精致 Bento 卡片网格（彻底区别于左侧极简导航） */}
      <section aria-label="全部占卜术" className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="占卜术分类"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {DIVINATION_CATEGORIES.map((cat, idx) => {
              const active = activeCategory === cat.key && !activeScene
              const isTabStop = activeCategory === cat.key
              const count =
                cat.key === 'all'
                  ? DIVINATION_OPTIONS.length
                  : DIVINATION_OPTIONS.filter((o) => o.category === cat.key).length
              return (
                <button
                  key={cat.key}
                  ref={(el) => {
                    tabRefs.current[idx] = el
                  }}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  tabIndex={isTabStop ? 0 : -1}
                  onClick={() => {
                    setActiveCategory(cat.key)
                    setActiveScene(null)
                  }}
                  onKeyDown={(e) => handleCategoryKeyDown(e, idx)}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-primary/65 bg-primary/15 text-primary'
                      : 'border-border/80 bg-card text-foreground/75 hover:border-primary/45 hover:text-foreground'
                  }`}
                >
                  <span>{categoryLabel(cat.key)}</span>
                  <span
                    className={`text-[10px] font-mono-data ${
                      active ? 'text-primary/85' : 'text-muted-foreground'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <div className="relative w-44 sm:w-52">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="筛选术数或关键词…"
                aria-label="筛选术数或关键词"
                className="w-full h-8 rounded-full border border-border/80 bg-card pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground/75 focus:outline-none focus:border-primary/60"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="清空筛选"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <Link
              to="/about"
              className="hidden sm:inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5" />
              典籍释义
            </Link>
          </div>
        </div>

        {filteredOptions.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {filteredOptions.map((option) => {
              const Icon = option.icon
              const path = `/divination/${option.key}`
              const tone = CATEGORY_TONES[option.category]
              const meta = divinationMeta(option)
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => navigate(path)}
                  onMouseEnter={() => prefetchRoute(path)}
                  onFocus={() => prefetchRoute(path)}
                  className={`group text-left rounded-2xl border border-border/80 bg-card/95 ${tone.borderHover} hover:shadow-sm active:bg-muted/40 p-4 sm:p-5 transition-all flex flex-col justify-between min-h-[144px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary ${tone.iconBg}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span
                        className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${tone.badge}`}
                      >
                        {meta.badge}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h2 className="font-serif-display text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                        {meta.title}
                      </h2>
                      <p className="text-xs text-foreground/70 line-clamp-2 leading-relaxed">
                        {meta.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3.5 pt-2.5 border-t border-border/50 flex items-center justify-between text-[11px]">
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground/85">
                      <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
                      {categoryLabel(option.category)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-primary">
                      {t.enterDivination}
                      <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border/80 bg-card/50 py-10 text-center space-y-2">
            <p className="text-sm text-muted-foreground">没有找到匹配的占卜术</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery('')
                setActiveCategory('all')
                setActiveScene(null)
              }}
            >
              重置筛选
            </Button>
          </div>
        )}
      </section>

      {/* 最近解读 */}
      {recentHistory.length > 0 && (
        <section aria-label="最近占卜记录" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              最近解读
            </h2>
            <Link
              to="/history"
              className="text-xs font-medium text-primary hover:underline underline-offset-4"
            >
              查看全部
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {recentHistory.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(`/history?id=${encodeURIComponent(item.id)}`)}
                className="text-left rounded-xl border border-border/80 bg-card hover:border-primary/40 active:bg-muted/40 p-4 transition-colors space-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-primary">{item.title}</span>
                  <span className="text-muted-foreground font-mono-data">
                    {new Date(item.timestamp).toLocaleDateString('zh-CN', {
                      month: '2-digit',
                      day: '2-digit',
                    })}
                  </span>
                </div>
                <p className="text-sm font-medium text-foreground truncate">
                  {item.prompt || item.title}
                </p>
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {extractMarkdownSummary(item.result, 85)}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
