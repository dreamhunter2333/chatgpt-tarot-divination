import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { DateTimeFields } from '@/components/DateTimeFields'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import {
  ALMANAC_SCENES,
  AlmanacDayInfo,
  AuspiciousCandidate,
  formatAlmanacSummary,
  getAlmanacDay,
  scanAuspiciousDays,
} from '@/lib/almanac'
import { Calendar, Sparkles } from 'lucide-react'

const CONFIG = getDivinationOption('almanac')!

function formatTodayDate(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export default function AlmanacPage() {
  const [dateStr, setDateStr] = useLocalStorage('almanac_date', formatTodayDate())
  const [sceneId, setSceneId] = useLocalStorage<string>('almanac_scene', 'all')
  const [info, setInfo] = useState<AlmanacDayInfo | null>(null)
  const [candidates, setCandidates] = useState<AuspiciousCandidate[]>([])
  const [submittedSummary, setSubmittedSummary] = useState('')
  const divination = useDivination('almanac')

  const currentScene = ALMANAC_SCENES.find((s) => s.id === sceneId) ?? ALMANAC_SCENES[0]

  useEffect(() => {
    let active = true
    setInfo(null)
    getAlmanacDay(dateStr).then((res) => {
      if (active) setInfo(res)
    })
    return () => {
      active = false
    }
  }, [dateStr])

  useEffect(() => {
    let active = true
    scanAuspiciousDays(currentScene.keywords, currentScene.coreKeywords, 30).then((res) => {
      if (active) setCandidates(res)
    })
    return () => {
      active = false
    }
  }, [currentScene])

  const liveSummary = info
    ? `${info.solarText}（${info.lunarText}）· ${currentScene.label}`
    : dateStr

  const handleSubmit = () => {
    if (!info) return
    const summary = formatAlmanacSummary(info)
    setSubmittedSummary(liveSummary)

    divination.onSubmit({
      prompt: liveSummary,
      almanac: {
        date: info.dateStr,
        scene: currentScene.label,
        summary,
      },
    })
  }

  return (
    <DivinationWorkspace
      divinationType="almanac"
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
      submitLabel="深度择吉与时辰建议"
      promptSummary={submittedSummary || liveSummary}
    >
      {/* 场景择吉快捷筛选 */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">择吉场景</Label>
        <div className="flex flex-wrap gap-1.5">
          {ALMANAC_SCENES.map((scene) => {
            const active = scene.id === currentScene.id
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => setSceneId(scene.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-primary/65 bg-primary/15 text-primary'
                    : 'border-border/80 bg-muted/35 text-foreground/75 hover:text-foreground hover:border-primary/40'
                }`}
              >
                {scene.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* 未来 30 天场景推荐吉日 */}
      {candidates.length > 0 && (
        <div className="rounded-xl border border-primary/25 bg-primary/5 p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            <span>近 30 天「{currentScene.label}」推荐吉日（点选切换）</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {candidates.map((c) => {
              const selected = c.dateStr === dateStr
              return (
                <button
                  key={c.dateStr}
                  type="button"
                  onClick={() => setDateStr(c.dateStr)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-mono-data transition-colors ${
                    selected
                      ? 'border-primary/65 bg-primary/15 text-primary font-semibold'
                      : 'border-border/80 bg-card text-foreground hover:border-primary/45'
                  }`}
                >
                  {c.dateStr.slice(5)} · {c.lunarShort}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 日期选择 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="almanac-year" className="text-sm font-medium">
            查询日期
          </Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDateStr(formatTodayDate())}
            className="h-7 px-2 gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <Calendar className="h-3 w-3" />
            回到今日
          </Button>
        </div>
        <DateTimeFields
          mode="date"
          value={dateStr}
          onChange={setDateStr}
          idPrefix="almanac"
          maxYear={new Date().getFullYear() + 1}
        />
      </div>

      {/* 当日老黄历实时卡片 */}
      {info && (
        <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5 space-y-3">
          <div className="flex items-center justify-between border-b border-border/60 pb-2">
            <div>
              <div className="font-serif-display text-base font-semibold text-foreground">
                {info.lunarText}
              </div>
              <div className="text-[11px] font-mono-data text-muted-foreground mt-0.5">
                {info.pillars}
              </div>
            </div>
            <span className="text-xs font-mono-data px-2 py-0.5 rounded-full bg-card border border-border/70 text-muted-foreground">
              冲{info.chong} · 煞{info.sha}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <span className="shrink-0 flex h-5 w-5 items-center justify-center rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold">
                宜
              </span>
              <p className="text-xs text-foreground/90 leading-relaxed">
                {info.yi.slice(0, 12).join(' · ') || '诸事平稳'}
              </p>
            </div>
            <div className="flex items-start gap-2">
              <span className="shrink-0 flex h-5 w-5 items-center justify-center rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[11px] font-semibold">
                忌
              </span>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {info.ji.slice(0, 10).join(' · ') || '无特别忌讳'}
              </p>
            </div>
          </div>

          <div className="text-[11px] text-muted-foreground pt-1 border-t border-border/50">
            彭祖百忌：{info.pengzu}
          </div>
        </div>
      )}
    </DivinationWorkspace>
  )
}
