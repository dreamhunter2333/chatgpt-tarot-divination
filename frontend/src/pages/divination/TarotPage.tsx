import { KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import {
  DrawnTarotCard,
  TAROT_SPREADS,
  drawTarotSpread,
  getSuitLabel,
} from '@/lib/tarot'
import { RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react'

const CONFIG = getDivinationOption('tarot')!

const QUICK_PROMPTS = [
  '近期事业与工作发展如何？',
  '我的财务状况会有哪些变化？',
  '这段感情接下来该如何走向？',
  '当下最需要留意的人或事是什么？',
]

const SPREAD_SHORT_LABELS: Record<string, string> = {
  three_time: '圣三角 · 3张',
  single: '单张指引',
  love: '情感 · 3张',
  choice: '二选一 · 5张',
}

export default function TarotPage() {
  const [prompt, setPrompt] = useLocalStorage('prompt', '')
  const [spreadId, setSpreadId] = useLocalStorage('tarot_spread_id', 'three_time')
  const [allowReversed, setAllowReversed] = useLocalStorage('tarot_allow_reversed', true)
  const [majorOnly, setMajorOnly] = useLocalStorage('tarot_major_only', false)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [manualMode, setManualMode] = useState(false)
  const [selectedSlots, setSelectedSlots] = useState<number[]>([])
  const [manualPool, setManualPool] = useState<DrawnTarotCard[]>([])
  const [drawSeq, setDrawSeq] = useState(0)
  const [shuffling, setShuffling] = useState(false)
  const [drawnCards, setDrawnCards] = useState<DrawnTarotCard[]>([])
  const [drawnSpreadName, setDrawnSpreadName] = useState('')
  const [submittedSummary, setSubmittedSummary] = useState('')
  const timerRef = useRef<number | null>(null)
  const divination = useDivination('tarot')

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const currentSpread = TAROT_SPREADS.find((s) => s.id === spreadId) ?? TAROT_SPREADS[0]
  const requiredCount = currentSpread.positions.length

  const buildUniquePool = (rev: boolean, major: boolean, size = 12): DrawnTarotCard[] => {
    const seen = new Set<string>()
    const pool: DrawnTarotCard[] = []
    let guard = 0
    while (pool.length < size && guard < 20) {
      guard += 1
      const { cards } = drawTarotSpread('choice', rev, major)
      for (const c of cards) {
        if (!seen.has(c.card.id)) {
          seen.add(c.card.id)
          pool.push(c)
        }
        if (pool.length >= size) break
      }
    }
    return pool
  }

  const startManualDeck = (rev = allowReversed, major = majorOnly) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setShuffling(false)
    setManualPool(buildUniquePool(rev, major, 12))
    setSelectedSlots([])
    setDrawnCards([])
    setManualMode(true)
  }

  const handlePickSlot = (slotIdx: number) => {
    if (selectedSlots.includes(slotIdx) || selectedSlots.length >= requiredCount) return
    const nextSlots = [...selectedSlots, slotIdx]
    setSelectedSlots(nextSlots)
    const picked = nextSlots.map((idx, posIdx) => {
      const posMeta = currentSpread.positions[posIdx]
      return {
        ...manualPool[idx],
        position: posMeta?.name ?? `第${posIdx + 1}张`,
        positionHint: posMeta?.hint ?? '',
      }
    })
    setDrawnCards(picked)
    setDrawnSpreadName(currentSpread.name)
    setDrawSeq((n) => n + 1)
  }

  const handleStop = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setShuffling(false)
    divination.stop()
  }

  const submitCards = (spreadName: string, cards: DrawnTarotCard[]) => {
    const question = prompt.trim() || '我的财务状况如何'
    const summarySnapshot = `${spreadName} · ${cards.map((c) => `${c.card.name}(${c.reversed ? '逆' : '正'})`).join(' / ')}`
    setSubmittedSummary(summarySnapshot)
    divination.onSubmit({
      prompt: question,
      tarot: {
        spread_name: spreadName,
        cards: cards.map((item) => ({
          position: item.position,
          name: item.card.name,
          english_name: item.card.englishName,
          orientation: item.reversed ? '逆位' : '正位',
          keywords: item.reversed ? item.card.reversedKeywords : item.card.uprightKeywords,
        })),
      },
    })
  }

  const handleAutoDrawAndSubmit = () => {
    if (shuffling) return
    setShuffling(true)

    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      const { spread, cards } = drawTarotSpread(spreadId, allowReversed, majorOnly)
      setShuffling(false)
      setManualMode(false)
      setSelectedSlots([])
      setDrawSeq((n) => n + 1)
      setDrawnCards(cards)
      setDrawnSpreadName(spread.name)
      submitCards(spread.name, cards)
    }, 360)
  }

  // 一键洗牌抽牌（或解读手动已选满的牌阵）
  const handleSubmit = () => {
    if (shuffling) return
    if (manualMode && drawnCards.length === requiredCount) {
      submitCards(currentSpread.name, drawnCards)
      return
    }
    handleAutoDrawAndSubmit()
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !divination.loading && !divination.streaming) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const fallbackSummary = prompt.trim() || '我的财务状况如何'

  return (
    <DivinationWorkspace
      divinationType="tarot"
      title={CONFIG.title}
      description={CONFIG.description}
      icon={CONFIG.icon}
      result={divination.result}
      error={divination.error}
      loading={divination.loading || shuffling}
      resultLoading={divination.resultLoading}
      streaming={divination.streaming}
      elapsedMs={divination.elapsedMs}
      showDrawer={divination.showDrawer}
      setShowDrawer={divination.setShowDrawer}
      onSubmit={handleSubmit}
      onFollowUp={divination.askFollowUp}
      onStop={handleStop}
      onRetry={divination.retry}
      canRetry={divination.canRetry}
      submitLabel={
        shuffling
          ? '正在洗牌抽牌…'
          : manualMode && drawnCards.length === requiredCount
            ? '开始解读已选牌阵'
            : '一键抽牌并解读'
      }
      promptSummary={submittedSummary || fallbackSummary}
    >
      {/* 1. 提问置顶（第一视觉焦点） */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="tarot-prompt" className="text-sm font-medium">
            您想占卜的问题
          </Label>
          <span className="text-xs text-muted-foreground font-mono-data">
            {prompt.length} / 120
          </span>
        </div>
        <Textarea
          id="tarot-prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="例如：我的财务状况如何（留空将使用此默认问题）"
          maxLength={120}
          rows={3}
          className="resize-none leading-relaxed"
        />
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setPrompt(item)}
              className="text-xs rounded-full border border-border/80 bg-muted/40 hover:bg-accent hover:border-primary/40 text-foreground/85 px-2.5 py-1 transition-colors text-left"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* 2. 紧凑一行牌阵胶囊 + 可折叠高级设置 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label className="text-xs font-medium text-muted-foreground">牌阵与抽牌方式</Label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => (manualMode ? setManualMode(false) : startManualDeck())}
              className="text-[11px] font-medium text-primary hover:underline underline-offset-4"
            >
              {manualMode ? '切回一键抽牌' : '亲手选牌'}
            </button>
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              aria-expanded={showAdvanced}
              className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span>
                {allowReversed ? '含逆位' : '仅正位'}
                {majorOnly ? ' · 仅大牌' : ''}
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TAROT_SPREADS.map((spread) => {
            const active = spread.id === currentSpread.id
            return (
              <button
                key={spread.id}
                type="button"
                onClick={() => {
                if (spread.id === currentSpread.id) return
                setSpreadId(spread.id)
                if (manualMode) {
                  setSelectedSlots([])
                  setDrawnCards([])
                }
              }}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-primary/65 bg-primary/15 text-primary'
                    : 'border-border/80 bg-muted/30 text-foreground/75 hover:border-primary/40 hover:text-foreground'
                }`}
              >
                {SPREAD_SHORT_LABELS[spread.id] ?? spread.name}
              </button>
            )
          })}
        </div>

        {showAdvanced && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/25 px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <Switch
                id="tarot-reversed"
                checked={allowReversed}
                onCheckedChange={(checked) => {
                  setAllowReversed(checked)
                  if (manualMode) startManualDeck(checked, majorOnly)
                }}
              />
              <Label htmlFor="tarot-reversed" className="text-xs cursor-pointer">
                启用逆位
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="tarot-major-only"
                checked={majorOnly}
                onCheckedChange={(checked) => {
                  setMajorOnly(checked)
                  if (manualMode) startManualDeck(allowReversed, checked)
                }}
              />
              <Label htmlFor="tarot-major-only" className="text-xs cursor-pointer">
                仅 22 张大阿卡纳
              </Label>
            </div>
          </div>
        )}

        {/* 手动选牌牌堆 */}
        {manualMode && (
          <div className="rounded-xl border border-primary/25 bg-primary/5 p-3 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">
                凭直觉点选 {requiredCount} 张牌（已选 {selectedSlots.length} / {requiredCount}）
              </span>
              <button
                type="button"
                onClick={() => startManualDeck()}
                className="text-[11px] text-primary hover:underline underline-offset-4"
              >
                重新洗牌
              </button>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {manualPool.map((_, slotIdx) => {
                const pickOrder = selectedSlots.indexOf(slotIdx)
                const picked = pickOrder >= 0
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    disabled={picked || selectedSlots.length >= requiredCount}
                    onClick={() => handlePickSlot(slotIdx)}
                    className={`h-14 rounded-lg border text-xs font-mono-data transition-all flex items-center justify-center ${
                      picked
                        ? 'border-primary bg-primary text-primary-foreground font-semibold -translate-y-0.5'
                        : 'border-primary/35 bg-card hover:border-primary hover:-translate-y-0.5 text-primary/70 disabled:opacity-40'
                    }`}
                  >
                    {picked ? `#${pickOrder + 1}` : '✦'}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* 3. 洗牌动画与抽牌后错峰展开的真实牌面 */}
      {shuffling ? (
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 flex items-center justify-center gap-2.5 text-xs text-primary">
          <Sparkles className="h-4 w-4 animate-spin" />
          <span>正在真随机洗牌并抽取 {currentSpread.positions.length} 张塔罗牌…</span>
        </div>
      ) : drawnCards.length > 0 && (
        <div className="rounded-xl border border-border/80 bg-muted/30 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>本次抽出 · {drawnSpreadName}</span>
            </div>
            <button
              type="button"
              onClick={handleAutoDrawAndSubmit}
              disabled={divination.loading || divination.streaming || shuffling}
              className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline underline-offset-4 disabled:opacity-50"
            >
              <RotateCcw className="h-3 w-3" />
              换牌重测
            </button>
          </div>

          {/* 牌桌视觉：3D 翻牌入场 + 线稿塔罗卡面 */}
          <div
            className={`grid gap-2 ${
              drawnCards.length === 1
                ? 'grid-cols-1 max-w-[160px] mx-auto'
                : drawnCards.length === 3
                  ? 'grid-cols-3'
                  : 'grid-cols-3 sm:grid-cols-5 lg:grid-cols-3'
            }`}
          >
            {drawnCards.map((item, idx) => (
              <div
                key={`deck-${drawSeq}-${item.card.id}-${idx}`}
                style={{ animationDelay: `${idx * 110}ms` }}
                className={`animate-tarot-flip relative rounded-xl border p-2 text-center flex flex-col items-center justify-between min-h-[118px] bg-card shadow-2xs overflow-hidden ${
                  item.reversed
                    ? 'border-amber-500/45 bg-gradient-to-b from-amber-500/8 to-card'
                    : 'border-primary/40 bg-gradient-to-b from-primary/8 to-card'
                }`}
              >
                {/* 内描边装饰线 */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 rounded-lg border border-dashed border-primary/20"
                />
                <span className="text-[10px] text-muted-foreground truncate max-w-full relative z-10">
                  {idx + 1}. {item.position}
                </span>
                <div
                  className={`relative z-10 my-1 flex flex-col items-center justify-center transition-transform ${
                    item.reversed ? 'rotate-180' : ''
                  }`}
                >
                  <span className="font-mono-data text-xs font-semibold text-primary/85 tracking-wider">
                    {item.card.numeral}
                  </span>
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 text-primary/75 my-0.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    aria-hidden="true"
                  >
                    <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5Z" />
                    <circle cx="12" cy="12" r="2.2" />
                  </svg>
                </div>
                <div className="relative z-10 space-y-0.5 w-full">
                  <div className="font-serif-display text-xs font-semibold text-foreground truncate">
                    {item.card.name}
                  </div>
                  <div
                    className={`inline-block text-[9px] px-1.5 py-0.2 rounded font-medium ${
                      item.reversed
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'bg-primary/12 text-primary'
                    }`}
                  >
                    {item.reversed ? '逆位' : '正位'}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-1.5 pt-1">
            {drawnCards.map((item, idx) => (
              <div
                key={`${drawSeq}-${item.card.id}-${idx}`}
                style={{ animationDelay: `${idx * 90}ms` }}
                className="animate-card-reveal flex items-start justify-between gap-2.5 rounded-xl border border-border/70 bg-card px-3 py-2"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className={`flex h-9 w-7 shrink-0 items-center justify-center rounded-lg border text-[11px] font-mono-data font-semibold ${
                      item.reversed
                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 rotate-180'
                        : 'border-primary/35 bg-primary/10 text-primary'
                    }`}
                  >
                    {item.card.numeral}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-muted-foreground">
                        {idx + 1}. {item.position}
                      </span>
                      <span className="text-xs font-semibold text-foreground">
                        {item.card.name}
                      </span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                          item.reversed
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'bg-primary/12 text-primary'
                        }`}
                      >
                        {item.reversed ? '逆位' : '正位'}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed mt-0.5">
                      {item.reversed ? item.card.reversedKeywords : item.card.uprightKeywords}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] text-muted-foreground shrink-0 hidden sm:inline">
                  {getSuitLabel(item.card.suit)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </DivinationWorkspace>
  )
}
