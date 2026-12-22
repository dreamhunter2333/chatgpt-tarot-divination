import { KeyboardEvent, useRef, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'

const CONFIG = getDivinationOption('cezi')!

const SAMPLE_CHARS = ['缘', '安', '明', '行', '变', '成', '归', '守']
const QUICK_QUESTIONS = [
  '近期事业与前程走势如何？',
  '这段关系会有好结果吗？',
  '当下这件棘手的事能否顺利化解？',
  '未来一个月的整体运势提醒',
]

const HAN_CHAR_RE = /^\p{Script=Han}$/u

export default function CeziPage() {
  const [charInput, setCharInput] = useLocalStorage('cezi_char', '明')
  const [question, setQuestion] = useLocalStorage('cezi_question', '')
  const [submittedSummary, setSubmittedSummary] = useState('')
  const [charError, setCharError] = useState('')
  const isComposingRef = useRef(false)
  const divination = useDivination('cezi')

  const singleChar = Array.from(charInput.trim()).slice(-1)[0] || ''
  const isValidHan = Boolean(singleChar && HAN_CHAR_RE.test(singleChar))

  const handleCharChange = (val: string) => {
    if (isComposingRef.current) {
      setCharInput(val)
      return
    }
    const chars = Array.from(val.trim())
    const next = chars.length > 0 ? chars[chars.length - 1] : ''
    setCharInput(next)
    setCharError(next && !HAN_CHAR_RE.test(next) ? '请输入 1 个汉字（暂不支持英文字母或表情符号）' : '')
  }

  const handleCompositionEnd = (val: string) => {
    isComposingRef.current = false
    const chars = Array.from(val.trim())
    const next = chars.length > 0 ? chars[chars.length - 1] : ''
    setCharInput(next)
    setCharError(next && !HAN_CHAR_RE.test(next) ? '请输入 1 个汉字（暂不支持英文字母或表情符号）' : '')
  }

  const handleSubmit = () => {
    if (!isValidHan) {
      setCharError('请先输入 1 个有效的汉字再开始测算')
      return
    }
    setCharError('')
    const ch = singleChar
    const cleanQ = question.trim() || '近期综合运势与所问之事'
    const summary = `测「${ch}」字 · ${cleanQ}`
    setSubmittedSummary(summary)

    divination.onSubmit({
      prompt: summary,
      cezi: {
        character: ch,
        question: cleanQ,
      },
    })
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !divination.loading && !divination.streaming) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const liveSummary = `测「${singleChar || '安'}」字 · ${question.trim() || '随心一字观象'}`

  return (
    <DivinationWorkspace
      divinationType="cezi"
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
      submitLabel="拆字观象断吉凶"
      promptSummary={submittedSummary || liveSummary}
    >
      {/* 传统米字格汉字展示与输入 */}
      <div className="rounded-xl border border-border/80 bg-muted/30 p-4 flex flex-col items-center gap-3">
        <div className="relative flex h-28 w-28 items-center justify-center rounded-xl border-2 border-primary/40 bg-card shadow-inner">
          <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-primary/20" />
          <div className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-primary/20" />
          <span className="font-serif-display text-6xl font-bold text-foreground select-none">
            {singleChar || '安'}
          </span>
        </div>

        <div className="w-full max-w-[200px] space-y-1.5 text-center">
          <Label htmlFor="cezi-char" className="text-xs text-muted-foreground">
            随心输入 1 个汉字
          </Label>
          <Input
            id="cezi-char"
            value={charInput}
            onChange={(e) => handleCharChange(e.target.value)}
            onCompositionStart={() => {
              isComposingRef.current = true
            }}
            onCompositionEnd={(e) => handleCompositionEnd(e.currentTarget.value)}
            placeholder="输入单字"
            className="h-10 text-center font-serif-display text-lg rounded-xl"
          />
          {charError && <p className="text-[11px] text-destructive">{charError}</p>}
        </div>

        <div className="flex flex-wrap justify-center gap-1.5">
          {SAMPLE_CHARS.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => {
                setCharInput(ch)
                setCharError('')
              }}
              className={`h-8 w-8 rounded-lg border font-serif-display text-sm transition-colors ${
                singleChar === ch
                  ? 'border-primary/65 bg-primary/15 text-primary font-semibold'
                  : 'border-border/80 bg-card text-foreground hover:border-primary/45'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      {/* 所问之事 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="cezi-question" className="text-sm font-medium">
            所问之事
          </Label>
          <span className="text-xs text-muted-foreground font-mono-data">
            {question.length} / 100
          </span>
        </div>
        <Textarea
          id="cezi-question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="先想好问题，再写下脑海里浮现的第一个汉字"
          maxLength={100}
          rows={2}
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
    </DivinationWorkspace>
  )
}
