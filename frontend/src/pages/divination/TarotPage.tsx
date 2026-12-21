import { KeyboardEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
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
import { RotateCcw, Shuffle, Sparkles } from 'lucide-react'

const CONFIG = getDivinationOption('tarot')!

const QUICK_PROMPTS = [
  '近期事业与工作发展如何？',
  '我的财务状况会有哪些变化？',
  '这段感情接下来该如何走向？',
  '当下最需要留意的人或事是什么？',
]

export default function TarotPage() {
  const [prompt, setPrompt] = useLocalStorage('prompt', '')
  const [spreadId, setSpreadId] = useLocalStorage('tarot_spread_id', 'three_time')
  const [allowReversed, setAllowReversed] = useLocalStorage('tarot_allow_reversed', true)
  const [majorOnly, setMajorOnly] = useLocalStorage('tarot_major_only', false)
  const [drawnCards, setDrawnCards] = useState<DrawnTarotCard[]>([])
  const [drawnSpreadName, setDrawnSpreadName] = useState('')
  const [submittedSummary, setSubmittedSummary] = useState('')
  const divination = useDivination('tarot')

  const currentSpread = TAROT_SPREADS.find((s) => s.id === spreadId) ?? TAROT_SPREADS[0]

  const handleSpreadChange = (nextId: string) => {
    setSpreadId(nextId)
    setDrawnCards([])
    setDrawnSpreadName('')
  }

  const handleDraw = () => {
    const { spread, cards } = drawTarotSpread(spreadId, allowReversed, majorOnly)
    setDrawnCards(cards)
    setDrawnSpreadName(spread.name)
    return { spread, cards }
  }

  const handleSubmit = () => {
    const question = prompt.trim() || '我的财务状况如何'
    let activeCards = drawnCards
    let activeSpreadName = drawnSpreadName || currentSpread.name

    if (activeCards.length !== currentSpread.positions.length) {
      const drawn = handleDraw()
      activeCards = drawn.cards
      activeSpreadName = drawn.spread.name
    }

    const summarySnapshot = `${activeSpreadName} · ${activeCards.map((c) => `${c.card.name}(${c.reversed ? '逆' : '正'})`).join(' / ')}`
    setSubmittedSummary(summarySnapshot)

    divination.onSubmit({
      prompt: question,
      tarot: {
        spread_name: activeSpreadName,
        cards: activeCards.map((item) => ({
          position: item.position,
          name: item.card.name,
          english_name: item.card.englishName,
          orientation: item.reversed ? '逆位' : '正位',
          keywords: item.reversed ? item.card.reversedKeywords : item.card.uprightKeywords,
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

  const cardsSummary = drawnCards.length
    ? `${drawnSpreadName || currentSpread.name} · ${drawnCards.map((c) => `${c.card.name}(${c.reversed ? '逆' : '正'})`).join(' / ')}`
    : prompt.trim() || '我的财务状况如何'

  return (
    <DivinationWorkspace
      divinationType="tarot"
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
      submitLabel={drawnCards.length > 0 ? '解读已抽牌阵' : '洗牌抽牌并解读'}
      promptSummary={submittedSummary || cardsSummary}
    >
      {/* 牌阵选择 */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">选择牌阵</Label>
        <div className="grid grid-cols-2 gap-2">
          {TAROT_SPREADS.map((spread) => {
            const active = spread.id === currentSpread.id
            return (
              <button
                key={spread.id}
                type="button"
                onClick={() => handleSpreadChange(spread.id)}
                className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-primary bg-primary/10 text-foreground'
                    : 'border-border/80 bg-muted/25 hover:border-primary/40 text-muted-foreground hover:text-foreground'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold truncate">{spread.name}</span>
                  <span className="text-[10px] font-mono-data px-1.5 py-0.5 rounded bg-background/70 text-muted-foreground shrink-0">
                    {spread.positions.length}张
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1 line-clamp-1">
                  {spread.description}
                </p>
              </button>
            )
          })}
        </div>
      </div>

      {/* 抽牌选项 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/25 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Switch
            id="tarot-reversed"
            checked={allowReversed}
            onCheckedChange={(checked) => {
              setAllowReversed(checked)
              setDrawnCards([])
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
              setDrawnCards([])
            }}
          />
          <Label htmlFor="tarot-major-only" className="text-xs cursor-pointer">
            仅 22 张大阿卡纳
          </Label>
        </div>
      </div>

      {/* 提问输入 */}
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

      {/* 洗牌抽牌与牌面预览 */}
      <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>{drawnCards.length > 0 ? '已抽出的真实牌面' : '洗牌区（支持先抽牌再解牌）'}</span>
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
          <div className="grid grid-cols-1 gap-2">
            {drawnCards.map((item, idx) => (
              <div
                key={`${item.card.id}-${idx}`}
                className="flex items-start justify-between gap-3 rounded-xl border border-border/70 bg-card px-3 py-2.5"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className={`flex h-10 w-8 shrink-0 flex-col items-center justify-center rounded-lg border text-[11px] font-mono-data font-semibold ${
                      item.reversed
                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 rotate-180'
                        : 'border-primary/35 bg-primary/10 text-primary'
                    }`}
                    title={item.reversed ? '逆位' : '正位'}
                  >
                    <span>{item.card.numeral}</span>
                  </div>
                  <div className="min-w-0 space-y-0.5">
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
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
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
        ) : (
          <p className="text-xs text-muted-foreground leading-relaxed">
            静心默念问题后点击「洗牌抽牌」查看真实抽出的 {currentSpread.positions.length} 张牌面，或直接点击下方按钮自动洗牌并开始解读。
          </p>
        )}
      </div>
    </DivinationWorkspace>
  )
}
