import { KeyboardEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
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
import { LayoutGrid, RotateCcw, Shuffle } from 'lucide-react'

const CONFIG = getDivinationOption('lenormand')!

const QUICK_PROMPTS = [
  '这周的面试或合作洽谈会有什么结果？',
  '我和对方接下来一个月关系会怎么发展？',
  '最近等待的重要消息何时到来？',
  '眼前这件事背后的真实情况是什么？',
]

export default function LenormandPage() {
  const [prompt, setPrompt] = useLocalStorage('lenormand_prompt', '')
  const [spreadId, setSpreadId] = useLocalStorage('lenormand_spread_id', 'three_line')
  const [drawnCards, setDrawnCards] = useState<DrawnLenormandCard[]>([])
  const [drawnSpreadName, setDrawnSpreadName] = useState('')
  const [submittedSummary, setSubmittedSummary] = useState('')
  const divination = useDivination('lenormand')

  const currentSpread =
    LENORMAND_SPREADS.find((s) => s.id === spreadId) ?? LENORMAND_SPREADS[0]

  const handleSpreadChange = (nextId: string) => {
    setSpreadId(nextId)
    setDrawnCards([])
    setDrawnSpreadName('')
  }

  const handleDraw = () => {
    const drawn = drawLenormandSpread(spreadId)
    setDrawnCards(drawn.cards)
    setDrawnSpreadName(drawn.spread.name)
    return drawn
  }

  const handleSubmit = () => {
    const question = prompt.trim() || '请为我直断近期最需要关注的具体事件走向'
    let activeCards = drawnCards
    let activeSpreadName = drawnSpreadName || currentSpread.name

    if (activeCards.length !== currentSpread.positions.length) {
      const drawn = handleDraw()
      activeCards = drawn.cards
      activeSpreadName = drawn.spread.name
    }

    const summarySnapshot = `${activeSpreadName} · ${activeCards.map((c) => `${c.card.name}`).join(' + ')}`
    setSubmittedSummary(summarySnapshot)

    divination.onSubmit({
      prompt: question,
      lenormand: {
        spread_name: activeSpreadName,
        cards: activeCards.map((item) => ({
          position: item.position,
          number: item.card.number,
          name: item.card.name,
          english_name: item.card.englishName,
          polarity: item.card.polarity,
          keywords: item.card.keywords,
        })),
      },
    })
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !divination.loading && !divination.streaming) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const liveSummary = drawnCards.length
    ? `${drawnSpreadName || currentSpread.name} · ${drawnCards.map((c) => c.card.name).join(' + ')}`
    : prompt.trim() || '36 张雷诺曼卡直断'

  return (
    <DivinationWorkspace
      divinationType="lenormand"
      title={CONFIG.title}
      description={CONFIG.description}
      icon={CONFIG.icon}
      result={divination.result}
      error={divination.error}
      loading={divination.loading}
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
      submitLabel={drawnCards.length > 0 ? '连读解读此牌阵' : '洗牌抽牌并连读'}
      promptSummary={submittedSummary || liveSummary}
    >
      {/* 牌阵选择 */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">选择雷诺曼牌阵</Label>
        <div className="grid grid-cols-1 gap-2">
          {LENORMAND_SPREADS.map((spread) => {
            const active = spread.id === currentSpread.id
            return (
              <button
                key={spread.id}
                type="button"
                onClick={() => handleSpreadChange(spread.id)}
                className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-primary bg-primary/10 text-foreground'
                    : 'border-border/80 bg-muted/25 hover:border-primary/40 text-muted-foreground hover:text-foreground'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{spread.name}</span>
                  <span className="text-[10px] font-mono-data px-1.5 py-0.5 rounded bg-background/70 text-muted-foreground">
                    {spread.positions.length} 张
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">{spread.description}</p>
              </button>
            )
          })}
        </div>
      </div>

      {/* 提问输入 */}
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
          rows={2}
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

      {/* 抽牌与牌阵预览 */}
      <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <LayoutGrid className="h-3.5 w-3.5 text-primary" />
            <span>{drawnCards.length > 0 ? '已抽出的雷诺曼牌面' : '洗牌区（36 张雷诺曼卡 · 无逆位）'}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDraw}
            className="h-8 rounded-lg gap-1.5 text-xs"
          >
            {drawnCards.length > 0 ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                重新洗牌
              </>
            ) : (
              <>
                <Shuffle className="h-3.5 w-3.5" />
                洗牌抽牌
              </>
            )}
          </Button>
        </div>

        {drawnCards.length > 0 ? (
          currentSpread.layout === 'grid3x3' ? (
            <div className="grid grid-cols-3 gap-2">
              {drawnCards.map((item, idx) => {
                const isCenter = idx === 4
                return (
                  <div
                    key={`${item.card.number}-${idx}`}
                    className={`rounded-xl border p-2 text-center space-y-1 ${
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
            <div className="grid grid-cols-1 gap-2">
              {drawnCards.map((item, idx) => (
                <div
                  key={`${item.card.number}-${idx}`}
                  className="flex items-start justify-between gap-2.5 rounded-xl border border-border/70 bg-card px-3 py-2.5"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-base">
                      <span>{item.card.symbol}</span>
                    </div>
                    <div className="min-w-0 space-y-0.5">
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
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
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
          )
        ) : (
          <p className="text-xs text-muted-foreground leading-relaxed">
            点击「洗牌抽牌」从 36 张经典雷诺曼卡中抽取 {currentSpread.positions.length} 张牌并预览组合，或直接点击下方按钮自动抽牌连读。
          </p>
        )}
      </div>
    </DivinationWorkspace>
  )
}
