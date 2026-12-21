import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import {
  XIAOLIUREN_PALACES,
  XiaoLiuRenResult,
  calculateXiaoLiuRenByDate,
  calculateXiaoLiuRenByNumbers,
  formatXiaoLiuRenSummary,
} from '@/lib/xiaoliuren'
import { Clock, Dices, RefreshCw } from 'lucide-react'

const CONFIG = getDivinationOption('xiaoliuren')!

const QUICK_QUESTIONS = [
  '今天出门办事顺利吗？',
  '刚丢失的物品还能找回来吗？',
  '这次约见/面试结果如何？',
  '这件事我现在做合不合适？',
]

// 传统掌上六宫布局：上排 留连(1) / 速喜(2) / 赤口(3)，下排 大安(0) / 空亡(5) / 小吉(4)
const PALM_GRID_ORDER = [1, 2, 3, 0, 5, 4] as const

export default function XiaoLiuRenPage() {
  const [question, setQuestion] = useLocalStorage('xlr_question', '')
  const [mode, setMode] = useLocalStorage<'time' | 'number'>('xlr_mode', 'time')
  const [num1, setNum1] = useState(3)
  const [num2, setNum2] = useState(7)
  const [num3, setNum3] = useState(9)
  const [timeResult, setTimeResult] = useState<XiaoLiuRenResult | null>(null)
  const [submittedSummary, setSubmittedSummary] = useState('')
  const divination = useDivination('xiaoliuren')

  const refreshTimeResult = () => {
    calculateXiaoLiuRenByDate(new Date()).then(setTimeResult)
  }

  useEffect(() => {
    refreshTimeResult()
  }, [])

  const numberResult = useMemo(
    () => calculateXiaoLiuRenByNumbers(num1 || 1, num2 || 1, num3 || 1, '报数起课'),
    [num1, num2, num3]
  )

  const activeResult = mode === 'time' ? timeResult : numberResult

  const handleRandomNumbers = () => {
    const rand = () => Math.floor(Math.random() * 99) + 1
    setNum1(rand())
    setNum2(rand())
    setNum3(rand())
  }

  const handleSubmit = async () => {
    const cleanQuestion = question.trim() || '当下所问之事吉凶如何'
    const current = activeResult ?? (await calculateXiaoLiuRenByDate(new Date()))
    const summary = formatXiaoLiuRenSummary(current)
    const flow = current.palaces.map((p) => p.name).join(' → ')
    setSubmittedSummary(`${flow} · ${cleanQuestion}`)

    divination.onSubmit({
      prompt: `${cleanQuestion} · ${flow}`,
      xiaoliuren: {
        question: cleanQuestion,
        method: current.method,
        summary,
      },
    })
  }

  const promptSummary = activeResult
    ? `${activeResult.palaces.map((p) => p.name).join(' → ')} · ${question.trim() || '日常速断'}`
    : question.trim() || '掌上六宫速断'

  return (
    <DivinationWorkspace
      divinationType="xiaoliuren"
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
      submitLabel="掐指速断吉凶"
      promptSummary={submittedSummary || promptSummary}
    >
      {/* 起课方式切换 */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">起课方式</Label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('time')
              refreshTimeResult()
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-medium transition-colors ${
              mode === 'time'
                ? 'border-primary bg-primary/10 text-foreground'
                : 'border-border/80 bg-muted/25 text-muted-foreground hover:text-foreground'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            当前时辰起课
          </button>
          <button
            type="button"
            onClick={() => setMode('number')}
            className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-medium transition-colors ${
              mode === 'number'
                ? 'border-primary bg-primary/10 text-foreground'
                : 'border-border/80 bg-muted/25 text-muted-foreground hover:text-foreground'
            }`}
          >
            <Dices className="h-3.5 w-3.5" />
            报三数起课
          </button>
        </div>
      </div>

      {/* 报数输入或时间刷新 */}
      {mode === 'number' ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-muted-foreground">随心报出三个正整数（1–999）</Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRandomNumbers}
              className="h-7 px-2 gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <Dices className="h-3 w-3" />
              随机三数
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Input
              type="number"
              min={1}
              max={999}
              value={num1}
              onChange={(e) => setNum1(Math.max(1, Number(e.target.value) || 1))}
              className="h-10 text-center font-mono-data"
              aria-label="第一数"
            />
            <Input
              type="number"
              min={1}
              max={999}
              value={num2}
              onChange={(e) => setNum2(Math.max(1, Number(e.target.value) || 1))}
              className="h-10 text-center font-mono-data"
              aria-label="第二数"
            />
            <Input
              type="number"
              min={1}
              max={999}
              value={num3}
              onChange={(e) => setNum3(Math.max(1, Number(e.target.value) || 1))}
              className="h-10 text-center font-mono-data"
              aria-label="第三数"
            />
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/25 px-3 py-2 text-xs">
          <span className="text-muted-foreground truncate">
            {timeResult ? timeResult.inputLabel : '正在读取当前农历时辰…'}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={refreshTimeResult}
            className="h-7 px-2 gap-1 text-xs shrink-0"
          >
            <RefreshCw className="h-3 w-3" />
            刷新
          </Button>
        </div>
      )}

      {/* 占问事项 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="xlr-question" className="text-sm font-medium">
            所问之事
          </Label>
          <span className="text-xs text-muted-foreground font-mono-data">
            {question.length} / 100
          </span>
        </div>
        <Textarea
          id="xlr-question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="小六壬重在快断日常具体小事，例如：今天去谈合作顺利吗？"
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

      {/* 掌上六宫格实时排盘 */}
      {activeResult && (
        <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">掌上六宫落点</span>
            <span className="font-serif-display font-semibold text-primary">
              {activeResult.palaces.map((p) => p.name).join(' → ')}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {PALM_GRID_ORDER.map((palaceIdx) => {
              const palace = XIAOLIUREN_PALACES[palaceIdx]
              const badges: string[] = []
              if (activeResult.palaces[0].index === palaceIdx) badges.push('初')
              if (activeResult.palaces[1].index === palaceIdx) badges.push('中')
              if (activeResult.palaces[2].index === palaceIdx) badges.push('末')
              const isFinal = activeResult.palaces[2].index === palaceIdx
              const isHit = badges.length > 0

              return (
                <div
                  key={palace.name}
                  className={`relative rounded-xl border p-2.5 text-center transition-colors ${
                    isFinal
                      ? 'border-primary bg-primary/12'
                      : isHit
                        ? 'border-primary/45 bg-card'
                        : 'border-border/60 bg-card/60 opacity-75'
                  }`}
                >
                  {badges.length > 0 && (
                    <div className="absolute -top-1.5 right-1.5 flex gap-0.5">
                      {badges.map((b) => (
                        <span
                          key={b}
                          className={`px-1 py-0.5 rounded text-[9px] font-semibold leading-none ${
                            b === '末'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-foreground/80 text-background'
                          }`}
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="text-[10px] text-muted-foreground">{palace.fingerSlot}</div>
                  <div className="font-serif-display text-sm font-semibold text-foreground mt-0.5">
                    {palace.name}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    {palace.element} · {palace.fortune}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="rounded-lg bg-card/85 border border-border/60 px-3 py-2 text-[11px] text-muted-foreground leading-relaxed">
            <span className="font-medium text-foreground">
              末传落「{activeResult.palaces[2].name}」：
            </span>
            {activeResult.palaces[2].shortVerse}
          </div>
        </div>
      )}
    </DivinationWorkspace>
  )
}
