import { KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import {
  GuanyinLot,
  JiaobeiResult,
  drawGuanyinLot,
  getLevelStyle,
  tossJiaobei,
} from '@/lib/guanyin'
import { Dices, RotateCcw, ScrollText } from 'lucide-react'

const CONFIG = getDivinationOption('guanyin')!

const QUICK_QUESTIONS = [
  '近期事业与前程运势如何？',
  '感情姻缘何时能有好消息？',
  '求问家人健康与平安顺遂',
  '眼前这桩心愿能否顺利达成？',
]

export default function GuanyinPage() {
  const [question, setQuestion] = useLocalStorage('guanyin_question', '')
  const [drawSeq, setDrawSeq] = useState(0)
  const [shaking, setShaking] = useState(false)
  const [lot, setLot] = useState<GuanyinLot | null>(null)
  const [jiaobei, setJiaobei] = useState<JiaobeiResult | null>(null)
  const [submittedSummary, setSubmittedSummary] = useState('')
  const timerRef = useRef<number | null>(null)
  const divination = useDivination('guanyin')

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const submitReading = (targetLot: GuanyinLot, targetJiaobei: JiaobeiResult | null) => {
    const cleanQuestion = question.trim() || '诚心祈愿，求问近期综合运势'
    const jiaobeiTag = targetJiaobei ? ` · ${targetJiaobei.label}` : ''
    const summary = `第${targetLot.number}签（${targetLot.level} · ${targetLot.title}${jiaobeiTag}）· ${cleanQuestion}`
    setSubmittedSummary(summary)

    divination.onSubmit({
      prompt: summary,
      guanyin: {
        question: cleanQuestion,
        lot_number: targetLot.number,
        lot_level: targetLot.level,
        lot_title: targetLot.title,
        poem: targetLot.poem.join('，') + '。',
        jiaobei_status: targetJiaobei
          ? `${targetJiaobei.label}（${targetJiaobei.description}）`
          : '',
      },
    })
  }

  // 一键摇签（带签筒摇动微动画）并立刻解签
  const handleSubmit = () => {
    if (shaking) return
    setShaking(true)

    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      const nextLot = drawGuanyinLot()
      setShaking(false)
      setDrawSeq((n) => n + 1)
      setLot(nextLot)
      setJiaobei(null)
      submitReading(nextLot, null)
    }, 380)
  }

  const handleTossJiaobei = () => {
    if (!lot) return
    setJiaobei(tossJiaobei())
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !divination.loading && !divination.streaming) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const fallbackSummary = question.trim() || '摇签求取观音灵签'

  return (
    <DivinationWorkspace
      divinationType="guanyin"
      title={CONFIG.title}
      description={CONFIG.description}
      icon={CONFIG.icon}
      result={divination.result}
      error={divination.error}
      loading={divination.loading || shaking}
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
      submitLabel={shaking ? '正在诚心摇签…' : '诚心求签解签'}
      promptSummary={submittedSummary || fallbackSummary}
    >
      {/* 1. 所求事项置顶 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="guanyin-question" className="text-sm font-medium">
            诚心默念所求之事
          </Label>
          <span className="text-xs text-muted-foreground font-mono-data">
            {question.length} / 120
          </span>
        </div>
        <Textarea
          id="guanyin-question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="一事一求，例如：今年求职或事业晋升前景如何？"
          maxLength={120}
          rows={3}
          className="resize-none leading-relaxed"
        />
        <div className="flex flex-wrap gap-1.5">
          {QUICK_QUESTIONS.map((item) => (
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

      {/* 2. 摇签动画与浮现的古风签诗卡片 */}
      {shaking ? (
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 flex items-center justify-center gap-2.5 text-xs text-primary">
          <ScrollText className="h-4 w-4 animate-bounce" />
          <span>诚心摇签筒，静候灵签落出…</span>
        </div>
      ) : lot && (
        <div key={drawSeq} className="animate-card-reveal rounded-xl border border-border/80 bg-muted/30 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
              <ScrollText className="h-3.5 w-3.5 text-primary" />
              <span>本次求得灵签</span>
            </div>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={divination.loading || divination.streaming}
              className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline underline-offset-4 disabled:opacity-50"
            >
              <RotateCcw className="h-3 w-3" />
              重新求签
            </button>
          </div>

          <div className="rounded-xl border border-primary/25 bg-card p-3.5 space-y-2.5 text-center">
            <div className="flex items-center justify-center gap-2">
              <span className="font-mono-data text-xs text-muted-foreground">
                第 {lot.number} 签
              </span>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getLevelStyle(lot.level)}`}
              >
                {lot.level}签
              </span>
              <span className="font-serif-display text-sm font-semibold text-foreground">
                {lot.title}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-0.5 py-0.5 font-serif-display text-sm sm:text-base tracking-widest text-foreground/95">
              {lot.poem.map((line, i) => (
                <p key={i}>
                  {line}
                  {i % 2 === 0 ? '，' : '。'}
                </p>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-card/75 px-3 py-2">
            <div className="min-w-0 flex-1">
              {jiaobei ? (
                <span
                  className={`text-xs font-semibold ${
                    jiaobei.approved
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  掷筊：{jiaobei.label} · {jiaobei.description}
                </span>
              ) : (
                <span className="text-[11px] text-muted-foreground">
                  可选礼俗：掷筊问询菩萨是否应允此签
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {jiaobei && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={divination.loading || divination.streaming || shaking}
                  onClick={() => submitReading(lot, jiaobei)}
                  className="h-7 px-2 text-[11px]"
                >
                  结合掷筊重解
                </Button>
              )}
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleTossJiaobei}
                className="h-7 px-2.5 gap-1 text-[11px]"
              >
                <Dices className="h-3 w-3" />
                {jiaobei ? '再掷一筊' : '掷筊'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </DivinationWorkspace>
  )
}
