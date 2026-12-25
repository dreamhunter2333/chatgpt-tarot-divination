import { KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import {
  OracleAnswer,
  drawOracleAnswer,
  formatOracleSummary,
} from '@/lib/oracleBook'
import { BookOpen, RotateCcw, Sparkles } from 'lucide-react'

const CONFIG = getDivinationOption('oracle_book')!

const QUICK_PROMPTS = [
  '这件事我现在应该主动推进吗？',
  '这段关系值得继续投入吗？',
  '当下我最需要听见的一句提醒是什么？',
  '面对眼前的选择，我该如何取舍？',
]

export default function OracleBookPage() {
  const [question, setQuestion] = useLocalStorage('oracle_book_question', '')
  const [flipping, setFlipping] = useState(false)
  const [drawSeq, setDrawSeq] = useState(0)
  const [answer, setAnswer] = useState<OracleAnswer | null>(null)
  const [submittedSummary, setSubmittedSummary] = useState('')
  const timerRef = useRef<number | null>(null)
  const divination = useDivination('oracle_book')

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const handleStop = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setFlipping(false)
    divination.stop()
  }

  const handleFlipOnly = () => {
    if (flipping) return
    setFlipping(true)
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      setAnswer(drawOracleAnswer())
      setDrawSeq((n) => n + 1)
      setFlipping(false)
    }, 320)
  }

  const handleSubmit = () => {
    if (flipping) return
    const cleanQuestion = question.trim() || '当下最需要听见的一句指引'

    const dispatchReading = (picked: OracleAnswer) => {
      setSubmittedSummary(`第 ${picked.number} 页「${picked.imagery}」· ${cleanQuestion}`)
      divination.onSubmit({
        prompt: cleanQuestion,
        oracle_book: {
          question: cleanQuestion,
          summary: formatOracleSummary(picked),
        },
      })
    }

    if (answer) {
      dispatchReading(answer)
      return
    }

    setFlipping(true)
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      const picked = drawOracleAnswer()
      setAnswer(picked)
      setDrawSeq((n) => n + 1)
      setFlipping(false)
      dispatchReading(picked)
    }, 340)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      (e.metaKey || e.ctrlKey) &&
      e.key === 'Enter' &&
      !divination.loading &&
      !divination.streaming
    ) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <DivinationWorkspace
      divinationType="oracle_book"
      title={CONFIG.title}
      description={CONFIG.description}
      icon={CONFIG.icon}
      result={divination.result}
      error={divination.error}
      loading={divination.loading || flipping}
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
        flipping
          ? '正在翻开书页…'
          : answer
            ? 'AI 深度解读此页神谕'
            : '翻开答案之书并解读'
      }
      promptSummary={submittedSummary || question.trim() || '答案之书神谕'}
    >
      {/* 默念问题 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="oracle-question" className="text-sm font-medium">
            闭眼默念你的问题
          </Label>
          <span className="text-xs text-muted-foreground font-mono-data">
            {question.length} / 120
          </span>
        </div>
        <Textarea
          id="oracle-question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="例如：这件事我现在应该主动推进吗？（留空将抽取今日神谕）"
          maxLength={120}
          rows={2}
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

      {/* 神谕书页展示区（支持先纯翻一页看答案，满意后再让 AI 展开） */}
      <div className="rounded-2xl border border-border/80 bg-muted/25 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
            <BookOpen className="h-3.5 w-3.5 text-primary" />
            <span>{answer ? `第 ${answer.number} 页 · ${answer.imagery}` : '灵感神谕书页'}</span>
          </span>
          <button
            type="button"
            onClick={handleFlipOnly}
            disabled={flipping || divination.loading || divination.streaming}
            className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline underline-offset-4 disabled:opacity-50"
          >
            <RotateCcw className="h-3 w-3" />
            {answer ? '再翻一页' : '先翻一页看看'}
          </button>
        </div>

        {flipping ? (
          <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-primary">
            <Sparkles className="h-6 w-6 animate-spin" />
            <span>静心翻页中…</span>
          </div>
        ) : answer ? (
          <div
            key={drawSeq}
            className="animate-tarot-flip rounded-xl border border-primary/35 bg-card p-5 text-center space-y-2.5 shadow-2xs"
          >
            <span className="inline-block rounded-full border border-primary/25 bg-primary/8 px-2.5 py-0.5 text-[10px] font-medium text-primary">
              {answer.category} · {answer.imagery}
            </span>
            <p className="font-serif-display text-base sm:text-lg font-semibold text-foreground leading-relaxed">
              「{answer.text}」
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">{answer.hint}</p>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleFlipOnly}
            className="w-full rounded-xl border border-dashed border-primary/35 bg-card/70 hover:bg-primary/5 py-7 px-4 text-center space-y-1.5 transition-colors"
          >
            <BookOpen className="h-6 w-6 text-primary/75 mx-auto" />
            <div className="font-serif-display text-sm font-medium text-foreground">
              轻触此处，翻开属于此刻的一页
            </div>
            <div className="text-[11px] text-muted-foreground">
              可先静观答案句，再按需点击下方按钮请 AI 深度展开
            </div>
          </button>
        )}
      </div>
    </DivinationWorkspace>
  )
}
