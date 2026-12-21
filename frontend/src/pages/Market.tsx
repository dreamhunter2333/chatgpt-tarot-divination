import { KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  DIVINATION_CATEGORIES,
  DIVINATION_OPTIONS,
  type DivinationCategory,
} from '@/config/constants'
import { DivinationHistoryItem, getHistory } from '@/utils/divinationHistory'
import { extractMarkdownSummary } from '@/lib/textSummary'
import { useTodayAlmanac } from '@/hooks/useTodayAlmanac'
import { AstrolabeOrnament } from '@/components/AstrolabeOrnament'
import { Button } from '@/components/ui/button'
import { ArrowRight, BookOpen, Calendar, Clock, Sparkles } from 'lucide-react'

const FEATURED_KEYS = new Set(['tarot', 'ziwei', 'birthday'])

export default function MarketPage() {
  const navigate = useNavigate()
  const [recentHistory, setRecentHistory] = useState<DivinationHistoryItem[]>([])
  const [activeCategory, setActiveCategory] = useState<'all' | DivinationCategory>('all')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const almanac = useTodayAlmanac()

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
    tabRefs.current[nextIndex]?.focus()
  }

  useEffect(() => {
    setRecentHistory(getHistory().slice(0, 3))
  }, [])

  const featuredOptions = DIVINATION_OPTIONS.filter((opt) => FEATURED_KEYS.has(opt.key))
  const catalogOptions =
    activeCategory === 'all'
      ? DIVINATION_OPTIONS.filter((opt) => !FEATURED_KEYS.has(opt.key))
      : DIVINATION_OPTIONS.filter((opt) => opt.category === activeCategory)

  return (
    <div className="space-y-8 md:space-y-10">
      {/* 观象台开篇：实时历盘 + 星轨罗盘 */}
      <section className="relative overflow-hidden rounded-2xl border border-border/80 bg-card px-5 py-6 sm:px-7 sm:py-8 md:px-9 md:py-10">
        <AstrolabeOrnament
          className="absolute -right-14 -top-14 sm:-right-10 sm:-top-10 h-56 w-56 md:h-72 md:w-72 opacity-55"
          spinning
        />

        <div className="relative z-10 max-w-xl space-y-4">
          {almanac && (
            <div className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono-data text-muted-foreground">
              <span>{almanac.solarDate}</span>
              <span aria-hidden="true">·</span>
              <span className="text-primary font-medium">{almanac.pillars}</span>
              <span aria-hidden="true">·</span>
              <span>{almanac.zodiac}年</span>
            </div>
          )}

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-foreground leading-snug">
            观星问卜，以象启思
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            融合东方易理与西方塔罗。择一门占卜术静心提问，解卦卷轴将逐段流式展开。
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Button
              type="button"
              onClick={() => navigate('/divination/tarot')}
              className="h-11 px-5 gap-2 rounded-xl text-sm font-medium"
            >
              <Sparkles className="h-4 w-4" />
              抽取塔罗牌
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/divination/birthday')}
              className="h-11 px-4 gap-2 rounded-xl text-sm"
            >
              <Calendar className="h-4 w-4" />
              生辰排盘
            </Button>
          </div>
        </div>
      </section>

      {/* 主推三术 */}
      <section aria-label="热门占卜" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {featuredOptions.map((option) => {
          const Icon = option.icon
          return (
            <button
              key={option.key}
              type="button"
              onClick={() => navigate(`/divination/${option.key}`)}
              className="group text-left rounded-2xl border border-border/80 bg-card hover:border-primary/45 active:bg-muted/40 p-5 sm:p-6 transition-colors flex flex-col justify-between min-h-[156px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/15 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Icon className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg sm:text-xl font-semibold text-foreground">
                    {option.title}
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {option.description}
                  </p>
                </div>
              </div>
              <span className="mt-4 text-xs font-medium text-primary">
                进入占卜台
              </span>
            </button>
          )
        })}
      </section>

      {/* 全部占卜术：典籍目录与分类筛选 */}
      <section aria-label="全部占卜术" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-foreground">
            {activeCategory === 'all' ? '更多占卜术' : DIVINATION_CATEGORIES.find((c) => c.key === activeCategory)?.label}
          </h2>
          <Link
            to="/about"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5" />
            典籍释义
          </Link>
        </div>

        <div
          role="tablist"
          aria-label="占卜术分类"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {DIVINATION_CATEGORIES.map((cat, idx) => {
            const active = activeCategory === cat.key
            const count =
              cat.key === 'all'
                ? DIVINATION_OPTIONS.length - FEATURED_KEYS.size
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
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveCategory(cat.key)}
                onKeyDown={(e) => handleCategoryKeyDown(e, idx)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border/80 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-[10px] font-mono-data ${
                    active ? 'text-primary-foreground/80' : 'text-muted-foreground/75'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="rounded-2xl border border-border/80 bg-card divide-y divide-border/70 overflow-hidden">
          {catalogOptions.map((option) => {
            const Icon = option.icon
            return (
              <button
                key={option.key}
                type="button"
                onClick={() => navigate(`/divination/${option.key}`)}
                className="group w-full text-left px-4 py-4 sm:px-6 hover:bg-muted/45 active:bg-muted/65 transition-colors flex items-center gap-3.5 sm:gap-4 min-h-[68px] focus-visible:outline-none focus-visible:bg-muted/55"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground/80 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-serif-display text-base font-semibold text-foreground">
                    {option.title}
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground truncate mt-0.5">
                    {option.description}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
              </button>
            )
          })}
        </div>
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
