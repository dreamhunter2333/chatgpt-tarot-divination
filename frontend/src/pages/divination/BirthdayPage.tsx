import { useMemo } from 'react'
import { Solar } from 'lunar-javascript'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { DateTimeFields } from '@/components/DateTimeFields'
import { BirthProfileBar } from '@/components/BirthProfileBar'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useBirthProfile } from '@/hooks/useBirthProfile'
import { getDivinationOption } from '@/config/constants'
import { Clock } from 'lucide-react'

const CONFIG = getDivinationOption('birthday')!

function formatLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export default function BirthdayPage() {
  const { birthdayDateTime: birthday, setBirthdayDateTime: setBirthday } = useBirthProfile()
  const divination = useDivination('birthday')

  const lunarInfo = useMemo(() => {
    try {
      const date = new Date(birthday)
      if (Number.isNaN(date.getTime())) return null
      const solar = Solar.fromYmdHms(
        date.getFullYear(),
        date.getMonth() + 1,
        date.getDate(),
        date.getHours(),
        date.getMinutes(),
        date.getSeconds()
      )
      const lunar = solar.getLunar()
      const eightChar = lunar.getEightChar()
      return {
        fullText: lunar.toFullString(),
        yearPillar: eightChar.getYear(),
        monthPillar: eightChar.getMonth(),
        dayPillar: eightChar.getDay(),
        timePillar: eightChar.getTime(),
        zodiac: lunar.getYearShengXiao(),
      }
    } catch {
      return null
    }
  }, [birthday])

  const handleSubmit = () => {
    const date = new Date(birthday)
    const pad = (n: number) => String(n).padStart(2, '0')
    const formattedBirthday =
      `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
      `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`

    divination.onSubmit({
      prompt: formattedBirthday,
      birthday: formattedBirthday,
    })
  }

  return (
    <DivinationWorkspace
      divinationType="birthday"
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
      submitLabel="排盘测算"
      promptSummary={lunarInfo ? `${lunarInfo.yearPillar} ${lunarInfo.monthPillar} ${lunarInfo.dayPillar} ${lunarInfo.timePillar}` : birthday}
    >
      <BirthProfileBar />
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="birthday-year" className="text-sm font-medium">
            公历出生日期与时间
          </Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setBirthday(formatLocalDateTimeInput(new Date()))}
            className="h-7 px-2 gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <Clock className="h-3 w-3" />
            此刻
          </Button>
        </div>
        <DateTimeFields
          mode="datetime"
          value={birthday}
          onChange={setBirthday}
          idPrefix="birthday"
        />
      </div>

      {/* 四柱八字实时排盘预览 */}
      {lunarInfo ? (
        <div className="rounded-xl border border-border/70 bg-muted/35 p-4 space-y-3">
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { label: '年柱', value: lunarInfo.yearPillar },
              { label: '月柱', value: lunarInfo.monthPillar },
              { label: '日柱', value: lunarInfo.dayPillar },
              { label: '时柱', value: lunarInfo.timePillar },
            ].map((pillar) => (
              <div
                key={pillar.label}
                className="rounded-lg bg-card border border-border/60 py-2 px-1"
              >
                <div className="text-[11px] text-muted-foreground">{pillar.label}</div>
                <div className="text-base font-serif-display font-semibold text-primary mt-0.5">
                  {pillar.value}
                </div>
              </div>
            ))}
          </div>
          <div className="text-xs text-muted-foreground leading-relaxed pt-1 border-t border-border/50">
            <span className="font-medium text-foreground/80">农历：</span>
            {lunarInfo.fullText}（生肖：{lunarInfo.zodiac}）
          </div>
        </div>
      ) : (
        <p className="text-xs text-destructive">请选择有效的出生日期与时间</p>
      )}
    </DivinationWorkspace>
  )
}
