import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DateTimeFields } from '@/components/DateTimeFields'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useBirthProfile } from '@/hooks/useBirthProfile'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import {
  NumerologyProfile,
  calculateNumerology,
  formatNumerologySummary,
} from '@/lib/numerology'
import { Calendar } from 'lucide-react'

const CONFIG = getDivinationOption('numerology')!

const FOCUS_PRESETS = ['性格天赋与人生课题', '事业财富赛道', '感情与人际相处', '今年流年运势']

// 毕达哥拉斯九宫坐标（3x3，列：1-2-3 / 4-5-6 / 7-8-9）
const GRID_COORDS: Record<number, { x: number; y: number }> = {
  1: { x: 45, y: 40 },
  2: { x: 45, y: 110 },
  3: { x: 45, y: 180 },
  4: { x: 135, y: 40 },
  5: { x: 135, y: 110 },
  6: { x: 135, y: 180 },
  7: { x: 225, y: 40 },
  8: { x: 225, y: 110 },
  9: { x: 225, y: 180 },
}

function NumerologyGridSvg({ profile }: { profile: NumerologyProfile }) {
  return (
    <svg
      viewBox="0 0 270 220"
      className="w-full max-w-[260px] mx-auto select-none"
      role="img"
      aria-label={`生命灵数九宫连线图，主命数 ${profile.lifePathNumber}`}
    >
      {/* 底网格辅助线 */}
      <line x1="90" y1="16" x2="90" y2="204" stroke="currentColor" className="text-border" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="180" y1="16" x2="180" y2="204" stroke="currentColor" className="text-border" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="16" y1="75" x2="254" y2="75" stroke="currentColor" className="text-border" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="16" y1="145" x2="254" y2="145" stroke="currentColor" className="text-border" strokeWidth="1" strokeDasharray="3 3" />

      {/* 激活连线 */}
      {profile.activeLines.map((line) => {
        const start = GRID_COORDS[line.digits[0]]
        const end = GRID_COORDS[line.digits[line.digits.length - 1]]
        return (
          <line
            key={line.id}
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            stroke="currentColor"
            className={line.type === 'main' ? 'text-primary/70' : 'text-amber-500/60'}
            strokeWidth={line.type === 'main' ? 2.6 : 1.8}
            strokeDasharray={line.type === 'main' ? undefined : '4 3'}
            strokeLinecap="round"
          />
        )
      })}

      {/* 1..9 节点与重数圆环 */}
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
        const { x, y } = GRID_COORDS[digit]
        const count = profile.counts[digit]
        const isLifePath = digit === profile.baseLifePath
        const rings = Math.min(count, 3)

        return (
          <g key={digit}>
            {count > 0 &&
              Array.from({ length: rings }).map((_, rIdx) => (
                <circle
                  key={rIdx}
                  cx={x}
                  cy={y}
                  r={18 + rIdx * 4.5}
                  fill={rIdx === 0 ? 'currentColor' : 'none'}
                  fillOpacity={rIdx === 0 ? (isLifePath ? 0.16 : 0.08) : 0}
                  stroke="currentColor"
                  className={isLifePath ? 'text-primary' : 'text-foreground/65'}
                  strokeWidth={rIdx === 0 ? 1.8 : 1.1}
                />
              ))}
            <text
              x={x}
              y={y + 5}
              textAnchor="middle"
              className={`font-mono-data text-[15px] font-semibold ${
                count === 0
                  ? 'fill-muted-foreground/45'
                  : isLifePath
                    ? 'fill-primary'
                    : 'fill-foreground'
              }`}
            >
              {digit}
            </text>
            {count > 1 && (
              <text
                x={x + 24}
                y={y - 19}
                textAnchor="middle"
                className="font-mono-data text-[9px] font-semibold fill-primary"
              >
                ×{count}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

function formatTodayDate(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export default function NumerologyPage() {
  const { birthDate: birthday, setBirthdayDate: setBirthday } = useBirthProfile()
  const [focus, setFocus] = useLocalStorage('numerology_focus', '')
  const [submittedSummary, setSubmittedSummary] = useState('')
  const divination = useDivination('numerology')

  const profile = useMemo(() => calculateNumerology(birthday), [birthday])

  const liveSummary = profile
    ? `主命数 ${profile.lifePathNumber} · ${profile.archetype.title} · ${profile.birthday}`
    : birthday

  const handleSubmit = () => {
    if (!profile) return
    const summary = formatNumerologySummary(profile)
    setSubmittedSummary(liveSummary)

    divination.onSubmit({
      prompt: `${liveSummary}${focus.trim() ? `（关注：${focus.trim()}）` : ''}`,
      numerology: {
        birthday: profile.birthday,
        focus: focus.trim(),
        chart_summary: summary,
      },
    })
  }

  return (
    <DivinationWorkspace
      divinationType="numerology"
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
      submitLabel="解读生命灵数盘"
      promptSummary={submittedSummary || liveSummary}
    >
      {/* 公历生日 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="numerology-year" className="text-sm font-medium">
            公历出生日期
          </Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setBirthday(formatTodayDate())}
            className="h-7 px-2 gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <Calendar className="h-3 w-3" />
            今日
          </Button>
        </div>
        <DateTimeFields
          mode="date"
          value={birthday}
          onChange={setBirthday}
          idPrefix="numerology"
        />
      </div>

      {/* 关注方向（可选） */}
      <div className="space-y-2">
        <Label htmlFor="numerology-focus" className="text-sm font-medium">
          重点关注方向（选填）
        </Label>
        <Input
          id="numerology-focus"
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          placeholder="例如：事业转型、亲密关系或今年流年建议"
          maxLength={60}
          className="h-10 rounded-xl"
        />
        <div className="flex flex-wrap gap-1.5">
          {FOCUS_PRESETS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFocus(item)}
              className="text-xs rounded-full border border-border/80 bg-muted/40 hover:bg-accent hover:border-primary/40 text-foreground/85 px-2.5 py-1 transition-colors"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* 实时灵数指标与 SVG 九宫连线图 */}
      {profile ? (
        <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5 space-y-3">
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="rounded-xl bg-card border border-primary/35 py-2 px-1">
              <div className="text-[10px] text-muted-foreground">主命数</div>
              <div className="text-lg font-mono-data font-bold text-primary mt-0.5">
                {profile.lifePathNumber}
              </div>
            </div>
            <div className="rounded-xl bg-card border border-border/70 py-2 px-1">
              <div className="text-[10px] text-muted-foreground">天赋数</div>
              <div className="text-base font-mono-data font-semibold text-foreground mt-1">
                {profile.talentDigits[0]}/{profile.talentDigits[1]}
              </div>
            </div>
            <div className="rounded-xl bg-card border border-border/70 py-2 px-1">
              <div className="text-[10px] text-muted-foreground">生日数</div>
              <div className="text-base font-mono-data font-semibold text-foreground mt-1">
                {profile.birthdayNumber}
              </div>
            </div>
            <div className="rounded-xl bg-card border border-border/70 py-2 px-1">
              <div className="text-[10px] text-muted-foreground">{profile.currentYear}流年</div>
              <div className="text-base font-mono-data font-semibold text-foreground mt-1">
                {profile.personalYearNumber}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-card/90 border border-border/60 p-3 space-y-2">
            <div className="text-center">
              <div className="font-serif-display text-sm font-semibold text-foreground">
                {profile.archetype.title}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">
                {profile.archetype.keywords}
              </div>
            </div>
            <NumerologyGridSvg profile={profile} />
          </div>

          {/* 连线与空缺数字 */}
          <div className="space-y-1.5 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-muted-foreground">已成连线：</span>
              {profile.activeLines.length > 0 ? (
                profile.activeLines.map((line) => (
                  <span
                    key={line.id}
                    className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${
                      line.type === 'main'
                        ? 'border-primary/35 bg-primary/10 text-primary'
                        : 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {line.digits.join('-')} {line.name}
                  </span>
                ))
              ) : (
                <span className="text-[11px] text-muted-foreground">无完整连线</span>
              )}
            </div>
            <div className="text-[11px] text-muted-foreground font-mono-data">
              空缺数字：{profile.missingDigits.length > 0 ? profile.missingDigits.join(' · ') : '无空缺'}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-xs text-destructive">请选择有效的公历出生日期</p>
      )}
    </DivinationWorkspace>
  )
}
