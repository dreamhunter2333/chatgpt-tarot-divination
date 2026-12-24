import { KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import { DrawnRune, RUNE_SPREADS, drawRuneSpread } from '@/lib/runes'
import { Gem, RotateCcw, SlidersHorizontal } from 'lucide-react'

const CONFIG = getDivinationOption('runes')!

const QUICK_PROMPTS = [
  '近期我最需要突破的课题是什么？',
  '这段关系或合作隐藏着什么机遇与阻力？',
  '当下这个重要决定，北欧神谕有何启示？',
  '未来三个月的整体能量流向如何？',
]

const SPREAD_SHORT_LABELS: Record<string, string> = {
  norns: '诺伦三女神 · 3枚',
  single: '单符神谕 · 1枚',
  cross: '奥丁十字 · 5枚',
}

export default function RunesPage() {
  const [prompt, setPrompt] = useLocalStorage('runes_prompt', '')
  const [spreadId, setSpreadId] = useLocalStorage('runes_spread_id', 'norns')
  const [allowReversed, setAllowReversed] = useLocalStorage('runes_allow_reversed', true)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [drawSeq, setDrawSeq] = useState(0)
  const [drawing, setDrawing] = useState(false)
  const [stones, setStones] = useState<DrawnRune[]>([])
  const [drawnSpreadName, setDrawnSpreadName] = useState('')
  const [submittedSummary, setSubmittedSummary] = useState('')
  const timerRef = useRef<number | null>(null)
  const divination = useDivination('runes')

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const currentSpread = RUNE_SPREADS.find((s) => s.id === spreadId) ?? RUNE_SPREADS[0]

  const handleSubmit = () => {
    if (drawing) return
    const question = prompt.trim() || '请为我解读当下最核心的指引与走向'
    setDrawing(true)

    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      const { spread, stones: nextStones } = drawRuneSpread(spreadId, allowReversed)
      setDrawing(false)
      setDrawSeq((n) => n + 1)
      setStones(nextStones)
      setDrawnSpreadName(spread.name)

      const summarySnapshot = `${spread.name} · ${nextStones.map((s) => `${s.rune.symbol}${s.rune.name}${s.reversed ? '(逆)' : ''}`).join(' ')}`
      setSubmittedSummary(summarySnapshot)

      divination.onSubmit({
        prompt: question,
        runes: {
          spread_name: spread.name,
          stones: nextStones.map((item) => ({
            position: item.position,
            symbol: item.rune.symbol,
            name: item.rune.name,
            chinese_name: item.rune.chineseName,
            orientation: item.reversed ? '逆位' : '正位',
            meaning: item.reversed ? item.rune.reversedMeaning : item.rune.uprightMeaning,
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

  const fallbackSummary = prompt.trim() || '北欧卢恩神谕'

  return (
    <DivinationWorkspace
      divinationType="runes"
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
      submitLabel={drawing ? '正在抽取符文石…' : '抽取卢恩符文'}
      promptSummary={submittedSummary || fallbackSummary}
    >
      {/* 1. 提问置顶 */}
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

      {/* 2. 紧凑一行阵型胶囊 + 逆位折叠设置 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label className="text-xs font-medium text-muted-foreground">符文阵型</Label>
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            aria-expanded={showAdvanced}
            className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
          >
            <SlidersHorizontal className="h-3 w-3" />
            <span>{allowReversed ? '启用逆位' : '仅正位'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {RUNE_SPREADS.map((spread) => {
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

        {showAdvanced && (
          <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/25 px-3.5 py-2.5">
            <div className="space-y-0.5 pr-2">
              <Label htmlFor="runes-reversed" className="text-xs font-medium cursor-pointer">
                启用逆位（Merkstave）
              </Label>
              <p className="text-[11px] text-muted-foreground">
                9 枚对称符文遵循传统始终为正位
              </p>
            </div>
            <Switch
              id="runes-reversed"
              checked={allowReversed}
              onCheckedChange={setAllowReversed}
            />
          </div>
        )}
      </div>

      {/* 3. 抽取动画与错峰浮现的符文石 */}
      {drawing ? (
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 flex items-center justify-center gap-2.5 text-xs text-primary">
          <Gem className="h-4 w-4 animate-pulse" />
          <span>正在从符文袋抽取 {currentSpread.positions.length} 枚古北欧符文石…</span>
        </div>
      ) : stones.length > 0 && (
        <div className="rounded-xl border border-border/80 bg-muted/30 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
              <Gem className="h-3.5 w-3.5 text-primary" />
              <span>本次抽出 · {drawnSpreadName}</span>
            </div>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={divination.loading || divination.streaming || drawing}
              className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline underline-offset-4 disabled:opacity-50"
            >
              <RotateCcw className="h-3 w-3" />
              重抽符文
            </button>
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            {stones.map((item, idx) => (
              <div
                key={`${drawSeq}-${item.rune.id}-${idx}`}
                style={{ animationDelay: `${idx * 90}ms` }}
                className="animate-card-reveal flex items-start gap-2.5 rounded-xl border border-border/70 bg-card px-3 py-2"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-xl font-serif-display ${
                    item.reversed
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 rotate-180'
                      : 'border-primary/35 bg-primary/10 text-primary'
                  }`}
                >
                  {item.rune.symbol}
                </div>
                <div className="min-w-0 flex-1">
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
                  <p className="text-[11px] text-muted-foreground leading-relaxed mt-0.5">
                    {item.reversed ? item.rune.reversedMeaning : item.rune.uprightMeaning}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </DivinationWorkspace>
  )
}
