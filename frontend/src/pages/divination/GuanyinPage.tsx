import { KeyboardEvent, useState } from 'react'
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
import { Dices, RotateCcw, ScrollText, Sparkles } from 'lucide-react'

const CONFIG = getDivinationOption('guanyin')!

const QUICK_QUESTIONS = [
  '近期事业与前程运势如何？',
  '感情姻缘何时能有好消息？',
  '求问家人健康与平安顺遂',
  '眼前这桩心愿能否顺利达成？',
]

export default function GuanyinPage() {
  const [question, setQuestion] = useLocalStorage('guanyin_question', '')
  const [lot, setLot] = useState<GuanyinLot | null>(null)
  const [jiaobei, setJiaobei] = useState<JiaobeiResult | null>(null)
  const [submittedSummary, setSubmittedSummary] = useState('')
  const divination = useDivination('guanyin')

  const handleDrawLot = () => {
    const nextLot = drawGuanyinLot()
    setLot(nextLot)
    setJiaobei(null)
    return nextLot
  }

  const handleTossJiaobei = () => {
    if (!lot) return
    setJiaobei(tossJiaobei())
  }

  const handleSubmit = () => {
    const cleanQuestion = question.trim() || '诚心祈愿，求问近期综合运势'
    const activeLot = lot ?? handleDrawLot()
    const summary = `第${activeLot.number}签（${activeLot.level} · ${activeLot.title}）· ${cleanQuestion}`
    setSubmittedSummary(summary)

    divination.onSubmit({
      prompt: summary,
      guanyin: {
        question: cleanQuestion,
        lot_number: activeLot.number,
        lot_level: activeLot.level,
        lot_title: activeLot.title,
        poem: activeLot.poem.join('，') + '。',
        jiaobei_status: jiaobei ? `${jiaobei.label}（${jiaobei.description}）` : '',
      },
    })
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !divination.loading && !divination.streaming) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const liveSummary = lot
    ? `第${lot.number}签（${lot.level} · ${lot.title}）· ${question.trim() || '诚心求签'}`
    : question.trim() || '摇签筒求取观音灵签'

  return (
    <DivinationWorkspace
      divinationType="guanyin"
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
      submitLabel={lot ? '请大师解签' : '摇签求签并解签'}
      promptSummary={submittedSummary || liveSummary}
    >
      {/* 所求事项 */}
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

      {/* 摇签筒与掷筊区 */}
      <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <ScrollText className="h-3.5 w-3.5 text-primary" />
            <span>{lot ? '已摇出灵签' : '观音一百签 · 诚心摇签'}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDrawLot}
            className="h-8 rounded-lg gap-1.5 text-xs"
          >
            {lot ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                重新求签
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                摇签筒求签
              </>
            )}
          </Button>
        </div>

        {lot ? (
          <div className="space-y-3">
            {/* 古风签诗卡片 */}
            <div className="rounded-xl border border-primary/25 bg-card p-4 space-y-3 text-center">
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

              <div className="grid grid-cols-1 gap-1 py-1 font-serif-display text-sm sm:text-base tracking-widest text-foreground/95">
                {lot.poem.map((line, i) => (
                  <p key={i}>{line}{i % 2 === 0 ? '，' : '。'}</p>
                ))}
              </div>
            </div>

            {/* 掷筊确认区 */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/70 bg-card/75 px-3 py-2.5">
              <div className="min-w-0 flex-1">
                {jiaobei ? (
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-xs font-semibold ${
                          jiaobei.approved
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        掷筊结果：{jiaobei.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">{jiaobei.description}</p>
                  </div>
                ) : (
                  <p className="text-[11px] text-muted-foreground">
                    依传统礼俗，求签后可「掷筊」问询是否应允（亦可直接解签）
                  </p>
                )}
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleTossJiaobei}
                className="h-8 px-3 gap-1.5 text-xs shrink-0"
              >
                <Dices className="h-3.5 w-3.5" />
                {jiaobei ? '再掷一筊' : '掷筊确认'}
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground leading-relaxed">
            静心默念心中所求，点击「摇签筒求签」从传统一百支观音灵签中真随机摇出一签，再由大师结合典故与签诗详批指点。
          </p>
        )}
      </div>
    </DivinationWorkspace>
  )
}
