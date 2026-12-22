import { KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import {
  DrawnLenormandCard,
  LENORMAND_SPREADS,
  drawLenormandSpread,
  getPolarityBadgeClass,
} from '@/lib/lenormand'
import { LayoutGrid, RotateCcw } from 'lucide-react'

const CONFIG = getDivinationOption('lenormand')!

const QUICK_PROMPTS = [
  '这周的面试或合作洽谈会有什么结果？',
  '我和对方接下来一个月关系会怎么发展？',
  '最近等待的重要消息何时到来？',
  '眼前这件事背后的真实情况是什么？',
]

const SPREAD_SHORT_LABELS: Record<string, string> = {
  three_line: '三张直断链',
  five_cross: '五张十字阵',
  nine_box: '九宫格全景 · 9张',
}

export default function LenormandPage() {
  const [prompt, setPrompt] = useLocalStorage('lenormand_prompt', '')
  const [spreadId, setSpreadId] = useLocalStorage('lenormand_spread_id', 'three_line')
  const [drawSeq, setDrawSeq] = useState(0)
  const [drawing, setDrawing] = useState(false)
  const [drawnCards, setDrawnCards] = useState<DrawnLenormandCard[]>([])
  const [drawnSpreadName, setDrawnSpreadName] = useState('')
  const [drawnLayout, setDrawnLayout] = useState<'row' | 'cross' | 'grid3x3'>('row')
  const [submittedSummary, setSubmittedSummary] = useState('')
  const timerRef = useRef<number | null>(null)
  const divination = useDivination('lenormand')

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const currentSpread =
    LENORMAND_SPREADS.find((s) => s.id === spreadId) ?? LENORMAND_SPREADS[0]

  const handleSubmit = () => {
    if (drawing) return
    const question = prompt.trim() || '请为我直断近期最需要关注的具体事件走向'
    setDrawing(true)

    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      const { spread, cards } = drawLenormandSpread(spreadId)
      setDrawing(false)
      setDrawSeq((n) => n + 1)
      setDrawnCards(cards)
      setDrawnSpreadName(spread.name)
      setDrawnLayout(spread.layout)

      const summarySnapshot = `${spread.name} · ${cards.map((c) => c.card.name).join(' + ')}`
      setSubmittedSummary(summarySnapshot)

      divination.onSubmit({
        prompt: question,
        lenormand: {
          spread_name: spread.name,
          cards: cards.map((item) => ({
            position: item.position,
            number: item.card.number,
            name: item.card.name,
            english_name: item.card.englishName,
            polarity: item.card.polarity,
            keywords: item.card.keywords,
          })),
        },
      })
    }, 360)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !divination.loading && !divination.streaming) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const fallbackSummary = prompt.trim() || '36 张雷诺曼卡直断'

  return (
    <DivinationWorkspace
      divinationType="lenormand"
      title={CONFIG.title}
      description={CONFIG.description}
      icon={CONFIG.icon}
      result={divination.result}
      error={divination.error}
      loading={divination.loading || drawing}
      resultLoading={divination.resultLoading}
      streaming={divination.streaming}
      elapsedMs={divination.elapsedMs}
      showDrawer={divination.showDrawer}
      setShowDrawer={divination.setShowDrawer}
      onSubmit={handleSubmit}
      onFollowUp={divination.askFollowUp}
      onStop={divination.stop}
      onRetry={divination.retry}
      canRetry={divination.canRetry}
      submitLabel={drawing ? '正在洗牌抽牌…' : '抽取雷诺曼卡'}
      promptSummary={submittedSummary || fallbackSummary}
    >
      {/* 1. 提问置顶 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="lenormand-prompt" className="text-sm font-medium">
            您想占问的具体事件
          </Label>
          <span className="text-xs text-muted-foreground font-mono-data">
            {prompt.length} / 120
          </span>
        </div>
        <Textarea
          id="lenormand-prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="雷诺曼擅长直断具体事件，例如：这次合作能顺利签约吗？"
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

      {/* 2. 紧凑一行牌阵胶囊 */}
      <div className="space-y-2">
        <Label className="text-xs font-medium text-muted-foreground">牌阵（36 张 · 无逆位）</Label>
        <div className="flex flex-wrap gap-1.5">
          {LENORMAND_SPREADS.map((spread) => {
            const active = spread.id === currentSpread.id
            return (
              <button
                key={spread.id}
                type="button"
                onClick={() => setSpreadId(spread.id)}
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
      </div>

      {/* 3. 洗牌动画与错峰浮现的雷诺曼牌阵 */}
      {drawing ? (
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 flex items-center justify-center gap-2.5 text-xs text-primary">
          <LayoutGrid className="h-4 w-4 animate-pulse" />
          <span>正在洗牌并展开 {currentSpread.positions.length} 张雷诺曼牌阵…</span>
        </div>
      ) : drawnCards.length > 0 && (
        <div className="rounded-xl border border-border/80 bg-muted/30 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
              <LayoutGrid className="h-3.5 w-3.5 text-primary" />
              <span>本次抽出 · {drawnSpreadName}</span>
            </div>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={divination.loading || divination.streaming || drawing}
              className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline underline-offset-4 disabled:opacity-50"
            >
              <RotateCcw className="h-3 w-3" />
              换牌重测
            </button>
          </div>

          {drawnLayout === 'grid3x3' ? (
            <div className="grid grid-cols-3 gap-2">
              {drawnCards.map((item, idx) => {
                const isCenter = idx === 4
                return (
                  <div
                    key={`${drawSeq}-${item.card.number}-${idx}`}
                    style={{ animationDelay: `${idx * 45}ms` }}
                    className={`animate-card-reveal rounded-xl border p-2 text-center space-y-1 ${
                      isCenter
                        ? 'border-primary bg-primary/10'
                        : 'border-border/70 bg-card'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono-data text-muted-foreground">
                      <span>#{item.card.number}</span>
                      <span>{item.card.playingCard}</span>
                    </div>
                    <div className="text-lg leading-none">{item.card.symbol}</div>
                    <div className="text-xs font-semibold text-foreground">{item.card.name}</div>
                    <div className="text-[10px] text-muted-foreground truncate">{item.position}</div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-1.5">
              {drawnCards.map((item, idx) => (
                <div
                  key={`${drawSeq}-${item.card.number}-${idx}`}
                  style={{ animationDelay: `${idx * 80}ms` }}
                  className="animate-card-reveal flex items-start justify-between gap-2.5 rounded-xl border border-border/70 bg-card px-3 py-2"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-base">
                      {item.card.symbol}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] text-muted-foreground">
                          {idx + 1}. {item.position}
                        </span>
                        <span className="text-xs font-semibold text-foreground">
                          #{item.card.number} {item.card.name}
                        </span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${getPolarityBadgeClass(item.card.polarity)}`}
                        >
                          {item.card.polarity}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-relaxed mt-0.5">
                        {item.card.keywords}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono-data text-muted-foreground shrink-0">
                    {item.card.playingCard}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DivinationWorkspace>
  )
}
