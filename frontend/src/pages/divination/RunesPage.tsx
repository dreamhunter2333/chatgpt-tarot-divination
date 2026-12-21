import { KeyboardEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import { DrawnRune, RUNE_SPREADS, drawRuneSpread } from '@/lib/runes'
import { Gem, RotateCcw, Shuffle } from 'lucide-react'

const CONFIG = getDivinationOption('runes')!

const QUICK_PROMPTS = [
  '近期我最需要突破的课题是什么？',
  '这段关系或合作隐藏着什么机遇与阻力？',
  '当下这个重要决定，北欧神谕有何启示？',
  '未来三个月的整体能量流向如何？',
]

export default function RunesPage() {
  const [prompt, setPrompt] = useLocalStorage('runes_prompt', '')
  const [spreadId, setSpreadId] = useLocalStorage('runes_spread_id', 'norns')
  const [allowReversed, setAllowReversed] = useLocalStorage('runes_allow_reversed', true)
  const [stones, setStones] = useState<DrawnRune[]>([])
  const [drawnSpreadName, setDrawnSpreadName] = useState('')
  const [submittedSummary, setSubmittedSummary] = useState('')
  const divination = useDivination('runes')

  const currentSpread = RUNE_SPREADS.find((s) => s.id === spreadId) ?? RUNE_SPREADS[0]

  const handleSpreadChange = (nextId: string) => {
    setSpreadId(nextId)
    setStones([])
    setDrawnSpreadName('')
  }

  const handleDraw = () => {
    const drawn = drawRuneSpread(spreadId, allowReversed)
    setStones(drawn.stones)
    setDrawnSpreadName(drawn.spread.name)
    return drawn
  }

  const handleSubmit = () => {
    const question = prompt.trim() || '请为我解读当下最核心的指引与走向'
    let activeStones = stones
    let activeSpreadName = drawnSpreadName || currentSpread.name

    if (activeStones.length !== currentSpread.positions.length) {
      const drawn = handleDraw()
      activeStones = drawn.stones
      activeSpreadName = drawn.spread.name
    }

    const summarySnapshot = `${activeSpreadName} · ${activeStones.map((s) => `${s.rune.symbol}${s.rune.name}${s.reversed ? '(逆)' : ''}`).join(' ')}`
    setSubmittedSummary(summarySnapshot)

    divination.onSubmit({
      prompt: question,
      runes: {
        spread_name: activeSpreadName,
        stones: activeStones.map((item) => ({
          position: item.position,
          symbol: item.rune.symbol,
          name: item.rune.name,
          chinese_name: item.rune.chineseName,
          orientation: item.reversed ? '逆位' : '正位',
          meaning: item.reversed ? item.rune.reversedMeaning : item.rune.uprightMeaning,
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

  const promptSummary = stones.length
    ? `${drawnSpreadName || currentSpread.name} · ${stones.map((s) => `${s.rune.symbol}${s.rune.name}${s.reversed ? '(逆)' : ''}`).join(' ')}`
    : prompt.trim() || '北欧卢恩神谕'

  return (
    <DivinationWorkspace
      divinationType="runes"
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
      submitLabel={stones.length > 0 ? '解读卢恩神谕' : '抽取符文石并解读'}
      promptSummary={submittedSummary || promptSummary}
    >
      {/* 阵型选择 */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">选择符文阵型</Label>
        <div className="grid grid-cols-1 gap-2">
          {RUNE_SPREADS.map((spread) => {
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
                    {spread.positions.length} 枚符文石
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">{spread.description}</p>
              </button>
            )
          })}
        </div>
      </div>

      {/* 逆位开关 */}
      <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/25 px-3.5 py-2.5">
        <div className="space-y-0.5">
          <Label htmlFor="runes-reversed" className="text-xs font-medium cursor-pointer">
            启用逆位（Merkstave）
          </Label>
          <p className="text-[11px] text-muted-foreground">
            对称符文（如 Gebo ᚷ、Isa ᛁ、Sowilo ᛊ 等 9 枚）遵循传统始终为正位
          </p>
        </div>
        <Switch
          id="runes-reversed"
          checked={allowReversed}
          onCheckedChange={(checked) => {
            setAllowReversed(checked)
            setStones([])
          }}
        />
      </div>

      {/* 提问输入 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="runes-prompt" className="text-sm font-medium">
            向北欧神谕提问
          </Label>
          <span className="text-xs text-muted-foreground font-mono-data">
            {prompt.length} / 120
          </span>
        </div>
        <Textarea
          id="runes-prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="静心默念你的困惑，例如：接下来该如何走出瓶颈？"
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

      {/* 符文石抽取与展示 */}
      <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <Gem className="h-3.5 w-3.5 text-primary" />
            <span>{stones.length > 0 ? '已抽出的符文石' : '符文袋（古老弗萨克 24 符）'}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDraw}
            className="h-8 rounded-lg gap-1.5 text-xs"
          >
            {stones.length > 0 ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                重新抽取
              </>
            ) : (
              <>
                <Shuffle className="h-3.5 w-3.5" />
                抽取符文石
              </>
            )}
          </Button>
        </div>

        {stones.length > 0 ? (
          <div className="grid grid-cols-1 gap-2">
            {stones.map((item, idx) => (
              <div
                key={`${item.rune.id}-${idx}`}
                className="flex items-start gap-3 rounded-xl border border-border/70 bg-card px-3 py-2.5"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-2xl font-serif-display ${
                    item.reversed
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 rotate-180'
                      : 'border-primary/35 bg-primary/10 text-primary'
                  }`}
                >
                  {item.rune.symbol}
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-muted-foreground">{item.position}</span>
                    <span className="text-xs font-semibold text-foreground">
                      {item.rune.name} · {item.rune.chineseName}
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
                    {item.reversed ? item.rune.reversedMeaning : item.rune.uprightMeaning}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground leading-relaxed">
            点击「抽取符文石」从 24 枚古北欧符文石中随机抽取 {currentSpread.positions.length} 枚，或直接点击下方按钮抽取并解读。
          </p>
        )}
      </div>
    </DivinationWorkspace>
  )
}
