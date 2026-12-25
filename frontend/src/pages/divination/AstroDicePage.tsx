import { KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import {
  AstroDiceRoll,
  formatAstroDiceSummary,
  rollAstroDice,
} from '@/lib/astroDice'
import { Dices, RotateCcw } from 'lucide-react'

const CONFIG = getDivinationOption('astro_dice')!

const QUICK_PROMPTS = [
  '这件事接下来会往什么方向发展？',
  'TA 此刻对我内心真实的想法是什么？',
  '这个工作/合作机会值得我推进吗？',
  '当下最容易被我忽略的关键点是什么？',
]

export default function AstroDicePage() {
  const [question, setQuestion] = useLocalStorage('astro_dice_question', '')
  const [rolling, setRolling] = useState(false)
  const [rollSeq, setRollSeq] = useState(0)
  const [roll, setRoll] = useState<AstroDiceRoll | null>(null)
  const [submittedSummary, setSubmittedSummary] = useState('')
  const timerRef = useRef<number | null>(null)
  const divination = useDivination('astro_dice')

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const handleRollAndSubmit = () => {
    if (rolling) return
    const cleanQuestion = question.trim() || '近期最需要留意的契机与指引'
    setRolling(true)

    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      const nextRoll = rollAstroDice()
      setRolling(false)
      setRoll(nextRoll)
      setRollSeq((n) => n + 1)

      const shortSummary = `${nextRoll.planet.symbol}${nextRoll.planet.name} · ${nextRoll.sign.symbol}${nextRoll.sign.name} · ${nextRoll.house.symbol}${nextRoll.house.name}`
      setSubmittedSummary(`${shortSummary} ｜ ${cleanQuestion}`)

      divination.onSubmit({
        prompt: cleanQuestion,
        astro_dice: {
          question: cleanQuestion,
          planet: nextRoll.planet.name,
          sign: nextRoll.sign.name,
          house: nextRoll.house.name,
          summary: formatAstroDiceSummary(nextRoll),
        },
      })
    }, 360)
  }

  const handleStop = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setRolling(false)
    divination.stop()
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      (e.metaKey || e.ctrlKey) &&
      e.key === 'Enter' &&
      !divination.loading &&
      !divination.streaming
    ) {
      e.preventDefault()
      handleRollAndSubmit()
    }
  }

  return (
    <DivinationWorkspace
      divinationType="astro_dice"
      title={CONFIG.title}
      description={CONFIG.description}
      icon={CONFIG.icon}
      result={divination.result}
      error={divination.error}
      loading={divination.loading || rolling}
      resultLoading={divination.resultLoading}
      streaming={divination.streaming}
      elapsedMs={divination.elapsedMs}
      showDrawer={divination.showDrawer}
      setShowDrawer={divination.setShowDrawer}
      onSubmit={handleRollAndSubmit}
      onFollowUp={divination.askFollowUp}
      onStop={handleStop}
      onRetry={divination.retry}
      canRetry={divination.canRetry}
      submitLabel={rolling ? '正在投掷星骰…' : '投掷三枚占星骰子'}
      promptSummary={submittedSummary || question.trim() || '占星骰子速断'}
    >
      {/* 提问输入 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="astro-dice-question" className="text-sm font-medium">
            心中默念的问题
          </Label>
          <span className="text-xs text-muted-foreground font-mono-data">
            {question.length} / 120
          </span>
        </div>
        <Textarea
          id="astro-dice-question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="例如：这个合作机会值得我推进吗？（留空将占卜近期核心指引）"
          maxLength={120}
          rows={3}
          className="resize-none leading-relaxed"
        />
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setQuestion(item)}
              className="text-xs rounded-full border border-border/80 bg-muted/40 hover:bg-accent hover:border-primary/40 text-foreground/85 px-2.5 py-1 transition-colors text-left"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* 三枚 12 面星骰展示区 */}
      <div className="rounded-xl border border-border/80 bg-muted/25 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <Dices className="h-3.5 w-3.5 text-primary" />
            <span>{roll ? '本次星骰落面' : '行星 · 星座 · 宫位'}</span>
          </div>
          {roll && (
            <button
              type="button"
              onClick={handleRollAndSubmit}
              disabled={divination.loading || divination.streaming || rolling}
              className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline underline-offset-4 disabled:opacity-50"
            >
              <RotateCcw className="h-3 w-3" />
              重掷一局
            </button>
          )}
        </div>

        {rolling ? (
          <div className="py-7 flex flex-col items-center justify-center gap-2 text-xs text-primary">
            <Dices className="h-7 w-7 animate-spin" />
            <span>三枚十二面星骰滚动落定中…</span>
          </div>
        ) : roll ? (
          <div className="grid grid-cols-3 gap-2">
            {[
              {
                role: '行星 · 能量',
                face: roll.planet,
                tone: 'border-violet-500/35 bg-violet-500/8 text-violet-700 dark:text-violet-300',
              },
              {
                role: '星座 · 方式',
                face: roll.sign,
                tone: 'border-amber-500/35 bg-amber-500/8 text-amber-800 dark:text-amber-300',
              },
              {
                role: '宫位 · 领域',
                face: roll.house,
                tone: 'border-emerald-500/35 bg-emerald-500/8 text-emerald-700 dark:text-emerald-300',
              },
            ].map((item, idx) => (
              <div
                key={`${rollSeq}-${item.role}`}
                style={{ animationDelay: `${idx * 80}ms` }}
                className="animate-card-reveal rounded-xl border border-border/80 bg-card p-2.5 text-center space-y-1.5 shadow-2xs"
              >
                <div className="text-[10px] text-muted-foreground">{item.role}</div>
                <div
                  className={`mx-auto flex h-11 w-11 items-center justify-center rounded-xl border text-xl font-serif-display ${item.tone}`}
                >
                  {item.face.symbol}
                </div>
                <div className="text-xs font-semibold text-foreground">{item.face.name}</div>
                <div className="text-[10px] text-muted-foreground leading-snug line-clamp-2">
                  {item.face.keywords}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {[
              { title: '行星骰', sub: '☉ ☽ ☿ ♀ ♂…', desc: '核心驱动力' },
              { title: '星座骰', sub: '♈ ♉ ♊ ♋ ♌…', desc: '表现方式' },
              { title: '宫位骰', sub: 'Ⅰ Ⅱ Ⅲ Ⅳ Ⅴ…', desc: '事件领域' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-dashed border-border/80 bg-card/60 p-2.5 text-center space-y-1"
              >
                <div className="text-xs font-semibold text-foreground">{item.title}</div>
                <div className="text-[11px] font-mono-data text-primary/80">{item.sub}</div>
                <div className="text-[10px] text-muted-foreground">{item.desc}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DivinationWorkspace>
  )
}
