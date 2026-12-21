import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import {
  LiuyaoChart,
  YaoToss,
  buildLiuyaoChart,
  formatLiuyaoSummary,
  getYaoValueLabel,
  tossFullHexagram,
  tossThreeCoins,
} from '@/lib/liuyao'
import { Coins, RotateCcw, Sparkles } from 'lucide-react'

const CONFIG = getDivinationOption('liuyao')!

const QUICK_QUESTIONS = [
  '近期换工作或跳槽是否顺利？',
  '这笔投资/合作项目前景如何？',
  '我和对方近期的感情发展如何？',
  '眼下这件事最终能做成吗？',
]

const YAO_NAMES = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'] as const

export default function LiuyaoPage() {
  const [question, setQuestion] = useLocalStorage('liuyao_question', '')
  const [tosses, setTosses] = useState<YaoToss[]>([])
  const [chart, setChart] = useState<LiuyaoChart | null>(null)
  const [submittedSummary, setSubmittedSummary] = useState('')
  const castVersionRef = useRef(0)
  const mountedRef = useRef(true)
  const divination = useDivination('liuyao')

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      castVersionRef.current += 1
    }
  }, [])

  useEffect(() => {
    let active = true
    const version = castVersionRef.current
    if (tosses.length === 6) {
      buildLiuyaoChart(tosses).then((res) => {
        if (active && mountedRef.current && castVersionRef.current === version) {
          setChart(res)
        }
      })
    } else {
      setChart(null)
    }
    return () => {
      active = false
    }
  }, [tosses])

  const handleTossOne = () => {
    if (tosses.length >= 6) return
    castVersionRef.current += 1
    const next = tossThreeCoins(tosses.length)
    setTosses((prev) => [...prev, next])
  }

  const handleTossAll = () => {
    castVersionRef.current += 1
    setTosses(tossFullHexagram())
  }

  const handleReset = () => {
    castVersionRef.current += 1
    setTosses([])
    setChart(null)
  }

  const handleSubmit = async () => {
    const cleanQuestion = question.trim() || '近期综合运势与所问之事'
    let activeChart = chart
    let expectedVersion = castVersionRef.current
    if (!activeChart) {
      const full = tosses.length === 6 ? tosses : tossFullHexagram()
      if (tosses.length !== 6) {
        castVersionRef.current += 1
        expectedVersion = castVersionRef.current
        setTosses(full)
      }
      const built = await buildLiuyaoChart(full)
      if (!mountedRef.current || castVersionRef.current !== expectedVersion) {
        return
      }
      activeChart = built
      setChart(built)
    }

    const summary = formatLiuyaoSummary(activeChart)
    const snapshot = `${activeChart.baseHexagram.name}${activeChart.changedHexagram ? ` → ${activeChart.changedHexagram.name}` : '（静卦）'} · ${cleanQuestion}`
    setSubmittedSummary(snapshot)

    divination.onSubmit({
      prompt: `${cleanQuestion} · ${activeChart.baseHexagram.name}${activeChart.changedHexagram ? ` 之 ${activeChart.changedHexagram.name}` : ''}`,
      liuyao: {
        question: cleanQuestion,
        hexagram_summary: summary,
      },
    })
  }

  const promptSummary = chart
    ? `${chart.baseHexagram.name}${chart.changedHexagram ? ` → ${chart.changedHexagram.name}` : '（静卦）'} · ${question.trim() || '综合占问'}`
    : question.trim() || '摇六次铜钱起卦'

  return (
    <DivinationWorkspace
      divinationType="liuyao"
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
      submitLabel={chart ? '开始纳甲断卦' : '一键摇卦并断卦'}
      promptSummary={submittedSummary || promptSummary}
    >
      {/* 占问事项 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="liuyao-question" className="text-sm font-medium">
            占问事项
          </Label>
          <span className="text-xs text-muted-foreground font-mono-data">
            {question.length} / 120
          </span>
        </div>
        <Textarea
          id="liuyao-question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="一事一占，例如：今年下半年换工作是否顺利？"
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

      {/* 铜钱摇卦区 */}
      <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <Coins className="h-3.5 w-3.5 text-primary" />
            <span>金钱摇卦（{tosses.length} / 6 爻）</span>
          </div>
          <div className="flex items-center gap-1.5">
            {tosses.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
              >
                <RotateCcw className="h-3 w-3" />
                重摇
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleTossAll}
              className="h-7 px-2.5 text-xs gap-1"
            >
              <Sparkles className="h-3 w-3" />
              一键六爻
            </Button>
          </div>
        </div>

        {/* 逐爻手摇按钮 */}
        {tosses.length < 6 && (
          <Button
            type="button"
            variant="secondary"
            onClick={handleTossOne}
            className="w-full h-10 rounded-xl gap-2 text-xs font-medium border border-primary/25 hover:border-primary/50"
          >
            <Coins className="h-4 w-4 text-primary" />
            手摇第 {tosses.length + 1} 爻（{YAO_NAMES[tosses.length]}）
          </Button>
        )}

        {/* 最近一次铜钱面展示 */}
        {tosses.length > 0 && (
          <div className="flex items-center justify-between rounded-lg bg-card/85 border border-border/60 px-3 py-2">
            <div className="flex items-center gap-2">
              {tosses[tosses.length - 1].coins.map((face, idx) => (
                <span
                  key={idx}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-serif-display font-semibold ${
                    face === 'yang'
                      ? 'border-primary/50 bg-primary/15 text-primary'
                      : 'border-border bg-muted text-muted-foreground'
                  }`}
                >
                  {face === 'yang' ? '字' : '背'}
                </span>
              ))}
            </div>
            <span className="text-xs font-mono-data text-muted-foreground">
              {YAO_NAMES[tosses.length - 1]} · {getYaoValueLabel(tosses[tosses.length - 1].value)}
            </span>
          </div>
        )}

        {/* 未满 6 爻时展示已摇出的爻象预览 */}
        {tosses.length > 0 && !chart && (
          <div className="space-y-1.5 pt-1">
            {[...tosses].reverse().map((t) => (
              <div
                key={t.yaoIndex}
                className="flex items-center justify-between gap-2 text-xs font-mono-data px-2 py-1 rounded bg-card/60"
              >
                <span className="text-muted-foreground w-10">{YAO_NAMES[t.yaoIndex]}</span>
                <div className="flex-1 flex items-center justify-center">
                  {t.isYang ? (
                    <span className="h-2 w-24 rounded-sm bg-foreground/85" />
                  ) : (
                    <span className="flex items-center justify-between w-24">
                      <span className="h-2 w-10 rounded-sm bg-foreground/85" />
                      <span className="h-2 w-10 rounded-sm bg-foreground/85" />
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-muted-foreground w-16 text-right">
                  {t.isMoving ? (t.value === 9 ? '老阳 ○' : '老阴 ×') : t.isYang ? '少阳' : '少阴'}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* 6 爻集齐后渲染完整纳甲装卦盘 */}
        {chart && (
          <div className="space-y-2.5 pt-1">
            <div className="rounded-lg bg-card border border-primary/25 p-2.5 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="font-serif-display text-sm font-semibold text-foreground">
                  {chart.baseHexagram.name}
                  {chart.changedHexagram ? (
                    <span className="text-primary"> → {chart.changedHexagram.name}</span>
                  ) : (
                    <span className="text-xs font-normal text-muted-foreground ml-1.5">（静卦）</span>
                  )}
                </span>
                <span className="text-[11px] font-mono-data text-muted-foreground">
                  {chart.baseHexagram.palace} · {chart.baseHexagram.palaceElement}
                </span>
              </div>
              <div className="text-[11px] font-mono-data text-muted-foreground">
                {chart.monthGanZhi}月 {chart.dayGanZhi}日 · 旬空：{chart.xunKong}
              </div>
            </div>

            <div className="space-y-1">
              {[...chart.lines].reverse().map((line) => (
                <div
                  key={line.yaoIndex}
                  className={`grid grid-cols-[2.2rem_3.4rem_1fr_auto] items-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-mono-data ${
                    line.isMoving
                      ? 'bg-primary/10 border border-primary/25'
                      : 'bg-card/75 border border-border/50'
                  }`}
                >
                  <span className="text-muted-foreground">{line.god}</span>
                  <span className="text-foreground font-medium">
                    {line.relative}{line.branch}
                  </span>
                  <div className="flex items-center justify-center gap-1.5">
                    {line.isYang ? (
                      <span className="h-2 w-16 sm:w-20 rounded-sm bg-foreground/85" />
                    ) : (
                      <span className="flex items-center justify-between w-16 sm:w-20">
                        <span className="h-2 w-7 sm:w-8 rounded-sm bg-foreground/85" />
                        <span className="h-2 w-7 sm:w-8 rounded-sm bg-foreground/85" />
                      </span>
                    )}
                    {line.isMoving && (
                      <span className="text-primary font-semibold">
                        {line.value === 9 ? '○' : '×'}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 justify-end">
                    {line.isShi && (
                      <span className="px-1 py-0.5 rounded bg-primary text-primary-foreground text-[10px] leading-none">
                        世
                      </span>
                    )}
                    {line.isYing && (
                      <span className="px-1 py-0.5 rounded bg-muted-foreground/20 text-foreground text-[10px] leading-none">
                        应
                      </span>
                    )}
                    {line.isMoving && line.changedRelative && line.changedBranch && (
                      <span className="text-[10px] text-primary">
                        →{line.changedRelative}{line.changedBranch}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DivinationWorkspace>
  )
}
