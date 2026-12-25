import { useMemo, useState } from 'react'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DateTimeFields } from '@/components/DateTimeFields'
import { BirthProfileBar } from '@/components/BirthProfileBar'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useBirthProfile } from '@/hooks/useBirthProfile'
import { getDivinationOption } from '@/config/constants'
import { MAYA_COLOR_STYLES, calculateMayaKin } from '@/lib/maya'
import { Calendar, Sparkles } from 'lucide-react'

const CONFIG = getDivinationOption('maya')!

const FOCUS_PRESETS = [
  '天赋使命与核心优势',
  '事业发展与财富流动',
  '亲密关系与人际共鸣',
  '当下如何调频与突破瓶颈',
]

function getTodayDateString(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export default function MayaPage() {
  const { birthDate, setBirthdayDate } = useBirthProfile()
  const [focus, setFocus] = useState('')
  const divination = useDivination('maya')

  const profile = useMemo(() => calculateMayaKin(birthDate), [birthDate])

  const handleSubmit = () => {
    if (!profile) return
    const cleanFocus = focus.trim() || '天赋使命、事业方向与人际能量'
    divination.onSubmit({
      prompt: `${profile.fullTitle} · ${cleanFocus}`,
      maya: {
        birthday: birthDate,
        focus: cleanFocus,
        summary: profile.summary,
      },
    })
  }

  return (
    <DivinationWorkspace
      divinationType="maya"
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
      submitLabel="解读玛雅能量图腾"
      promptSummary={
        profile ? `${profile.fullTitle}（${profile.wavespellSeal.name}波符）` : birthDate
      }
    >
      <BirthProfileBar />
      {/* 公历日期输入 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label className="text-sm font-medium">公历出生日期（或查询日）</Label>
          <button
            type="button"
            onClick={() => setBirthdayDate(getTodayDateString())}
            className="inline-flex items-center gap-1 text-xs text-primary hover:underline underline-offset-4"
          >
            <Calendar className="h-3 w-3" />
            看今日 Kin
          </button>
        </div>
        <DateTimeFields mode="date" value={birthDate} onChange={setBirthdayDate} />
      </div>

      {/* 实时玛雅能量十字盘预览 */}
      {profile && (
        <div className="rounded-xl border border-border/80 bg-muted/25 p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  MAYA_COLOR_STYLES[profile.seal.color].badge
                }`}
              >
                <Sparkles className="h-3 w-3" />
                Kin {profile.kin}
              </span>
              <span className="font-serif-display text-sm font-semibold text-foreground truncate">
                {profile.tone.name}的{profile.seal.name}
              </span>
            </div>
            <span className="text-[11px] text-muted-foreground shrink-0">
              {profile.wavespellSeal.name}波符
            </span>
          </div>

          {/* 能量十字图（上指引 / 左挑战 / 中主印记 / 右支持 / 下隐藏推动） */}
          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div />
            <div className="rounded-lg border border-border/75 bg-card px-2 py-1.5">
              <div className="text-[10px] text-muted-foreground">指引</div>
              <div className="text-xs font-medium text-foreground mt-0.5">
                {profile.guideSeal.glyph} {profile.guideSeal.name}
              </div>
            </div>
            <div />

            <div className="rounded-lg border border-border/75 bg-card px-2 py-1.5">
              <div className="text-[10px] text-muted-foreground">挑战</div>
              <div className="text-xs font-medium text-foreground mt-0.5">
                {profile.antipodeSeal.glyph} {profile.antipodeSeal.name}
              </div>
            </div>

            <div
              className="rounded-xl border-2 bg-card px-2 py-2 shadow-xs"
              style={{ borderColor: MAYA_COLOR_STYLES[profile.seal.color].ring }}
            >
              <div className="text-base leading-none">{profile.seal.glyph}</div>
              <div className="text-xs font-semibold text-foreground mt-1">
                {profile.seal.name}
              </div>
              <div className="text-[10px] text-muted-foreground">
                调性 {profile.tone.number} · {profile.tone.name}
              </div>
            </div>

            <div className="rounded-lg border border-border/75 bg-card px-2 py-1.5">
              <div className="text-[10px] text-muted-foreground">支持</div>
              <div className="text-xs font-medium text-foreground mt-0.5">
                {profile.analogSeal.glyph} {profile.analogSeal.name}
              </div>
            </div>

            <div />
            <div className="rounded-lg border border-border/75 bg-card px-2 py-1.5">
              <div className="text-[10px] text-muted-foreground">隐藏推动</div>
              <div className="text-xs font-medium text-foreground mt-0.5">
                {profile.occultSeal.glyph} {profile.occultSeal.name}
              </div>
            </div>
            <div />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-muted-foreground pt-1 border-t border-border/50">
            <span>关键词：{profile.seal.action} · {profile.seal.power} · {profile.seal.essence}</span>
            <span>{profile.seal.direction}</span>
          </div>
        </div>
      )}

      {/* 关注方向 */}
      <div className="space-y-2">
        <Label htmlFor="maya-focus" className="text-sm font-medium">
          想重点解读的方向（选填）
        </Label>
        <Textarea
          id="maya-focus"
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          placeholder="例如：我的天赋适合做什么行业？最近感觉能量低迷如何调频？"
          maxLength={120}
          rows={2}
          className="resize-none leading-relaxed"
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
    </DivinationWorkspace>
  )
}
