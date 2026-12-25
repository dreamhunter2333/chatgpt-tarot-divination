import { KeyboardEvent, useMemo, useState } from 'react'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DateTimeFields } from '@/components/DateTimeFields'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import { QIMEN_GRID_ORDER, calculateQimenChart } from '@/lib/qimen'
import { Clock } from 'lucide-react'

const CONFIG = getDivinationOption('qimen')!

const QUICK_QUESTIONS = [
  '这个合作或项目推进是否顺利，有哪些暗藏阻力？',
  '近期求职/跳槽/晋升的契机与有利方位？',
  '目前困扰我的这件事，该如何破局？',
  '这段关系的真实态势与后续走向？',
]

function getNowDateTime(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function QimenPage() {
  const [question, setQuestion] = useLocalStorage('qimen_question', '')
  const [datetime, setDatetime] = useState<string>(() => getNowDateTime())
  const [selectedPalace, setSelectedPalace] = useState<number | null>(null)
  const divination = useDivination('qimen')

  const chart = useMemo(() => calculateQimenChart(datetime), [datetime])

  const handleSubmit = () => {
    if (!chart) return
    const cleanQuestion = question.trim() || '问当下大势、关键机遇与趋吉避凶方位'
    divination.onSubmit({
      prompt: cleanQuestion,
      qimen: {
        question: cleanQuestion,
        summary: chart.summary,
      },
    })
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

  const inspected = selectedPalace && chart ? chart.palaces[selectedPalace] : null

  return (
    <DivinationWorkspace
      divinationType="qimen"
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
      submitLabel="起奇门遁甲局"
      promptSummary={
        chart
          ? `${chart.dunLabel}（${chart.zhiFuStar}/${chart.zhiShiDoor}）· ${question.trim() || '时家转盘断局'}`
          : '奇门遁甲'
      }
    >
      {/* 所问之事 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="qimen-question" className="text-sm font-medium">
            所测之事
          </Label>
          <span className="text-xs text-muted-foreground font-mono-data">
            {question.length} / 120
          </span>
        </div>
        <Textarea
          id="qimen-question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="例如：这个合作项目值得推进吗？（留空将综合断当下运势与有利方位）"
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

      {/* 起局时间 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-medium text-muted-foreground">起局时间（时家拆补）</Label>
          <button
            type="button"
            onClick={() => setDatetime(getNowDateTime())}
            className="inline-flex items-center gap-1 text-xs text-primary hover:underline underline-offset-4"
          >
            <Clock className="h-3 w-3" />
            此刻起局
          </button>
        </div>
        <DateTimeFields mode="datetime" value={datetime} onChange={setDatetime} />
      </div>

      {/* 3×3 九宫奇门盘实时可视化 */}
      {chart && (
        <div className="rounded-xl border border-border/80 bg-muted/25 p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
            <span className="font-semibold text-primary">
              {chart.jieQi}{chart.yuan} · {chart.dunLabel}
            </span>
            <span className="font-mono-data text-muted-foreground">
              {chart.pillars.year} {chart.pillars.month} {chart.pillars.day} {chart.pillars.hour}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            <span>旬首：<strong className="text-foreground">{chart.xunShou}</strong></span>
            <span>值符：<strong className="text-foreground">{chart.zhiFuStar}</strong></span>
            <span>值使：<strong className="text-foreground">{chart.zhiShiDoor}</strong></span>
            <span>空亡：<strong className="text-foreground">{chart.kongBranches.join('')}</strong></span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {QIMEN_GRID_ORDER.map((palaceNum) => {
              const p = chart.palaces[palaceNum]
              const isSelected = selectedPalace === palaceNum
              if (palaceNum === 5) {
                return (
                  <button
                    key={palaceNum}
                    type="button"
                    onClick={() => setSelectedPalace(isSelected ? null : palaceNum)}
                    className={`rounded-lg border p-2 text-center flex flex-col items-center justify-center min-h-[82px] transition-colors ${
                      isSelected
                        ? 'border-primary bg-primary/10'
                        : 'border-border/70 bg-muted/40 hover:border-primary/40'
                    }`}
                  >
                    <span className="text-[10px] text-muted-foreground">中五宫</span>
                    <span className="font-serif-display text-base font-semibold text-foreground mt-0.5">
                      {p.earthStem}
                    </span>
                    <span className="text-[9px] text-muted-foreground mt-0.5">寄坤二宫</span>
                  </button>
                )
              }

              return (
                <button
                  key={palaceNum}
                  type="button"
                  onClick={() => setSelectedPalace(isSelected ? null : palaceNum)}
                  className={`rounded-lg border p-2 text-left min-h-[82px] flex flex-col justify-between transition-colors ${
                    isSelected
                      ? 'border-primary bg-primary/10'
                      : p.isZhiFu || p.isZhiShi
                        ? 'border-primary/45 bg-card hover:border-primary'
                        : 'border-border/75 bg-card hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[10px]">
                    <span className="text-muted-foreground truncate">{p.deity}</span>
                    <span className="flex items-center gap-0.5 shrink-0">
                      {p.isKong && (
                        <span className="px-1 rounded bg-muted text-muted-foreground text-[9px]">空</span>
                      )}
                      {p.isHorse && (
                        <span className="px-1 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[9px]">马</span>
                      )}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-1 my-1">
                    <span className="text-[11px] font-medium text-foreground/90">{p.star}</span>
                    <span className="font-serif-display text-xs font-semibold text-primary">
                      {p.heavenStem}
                      {p.extraHeavenStem ? <span className="text-[9px] opacity-75">/{p.extraHeavenStem}</span> : null}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-1">
                    <span className="text-[11px] font-semibold text-foreground">{p.door}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {p.trigram}{p.palace} · {p.earthStem}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>

          {inspected && (
            <div className="rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-[11px] text-foreground/90 space-y-0.5">
              <div className="font-medium text-primary">
                {inspected.name}（{inspected.direction} · 五行属{inspected.element}）
              </div>
              {inspected.palace === 5 ? (
                <div className="text-muted-foreground">
                  中五宫地盘干为「{inspected.earthStem}」，传统转盘奇门中天禽星寄坤二宫随天芮同转。
                </div>
              ) : (
                <div className="text-muted-foreground">
                  八神「{inspected.deity}」· 九星「{inspected.star}」· 八门「{inspected.door}」· 天盘干「{inspected.heavenStem}」临地盘干「{inspected.earthStem}」
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </DivinationWorkspace>
  )
}
