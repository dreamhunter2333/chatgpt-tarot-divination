import { useMemo } from 'react'
import { astro } from 'iztro'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DateTimeFields } from '@/components/DateTimeFields'
import { BirthProfileBar } from '@/components/BirthProfileBar'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { ZiweiChart } from '@/components/ZiweiChart'
import { formatAstrolabeSummary } from '@/lib/ziwei'
import { useDivination } from '@/hooks/useDivination'
import { useBirthProfile } from '@/hooks/useBirthProfile'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'

const CONFIG = getDivinationOption('ziwei')!

const TIME_SLOTS = [
  { index: 0, label: '早子时 (00:00–01:00)' },
  { index: 1, label: '丑时 (01:00–03:00)' },
  { index: 2, label: '寅时 (03:00–05:00)' },
  { index: 3, label: '卯时 (05:00–07:00)' },
  { index: 4, label: '辰时 (07:00–09:00)' },
  { index: 5, label: '巳时 (09:00–11:00)' },
  { index: 6, label: '午时 (11:00–13:00)' },
  { index: 7, label: '未时 (13:00–15:00)' },
  { index: 8, label: '申时 (15:00–17:00)' },
  { index: 9, label: '酉时 (17:00–19:00)' },
  { index: 10, label: '戌时 (19:00–21:00)' },
  { index: 11, label: '亥时 (21:00–23:00)' },
  { index: 12, label: '晚子时 (23:00–24:00)' },
]

const FOCUS_OPTIONS = [
  '综合命盘格局',
  '事业与官禄发展',
  '财运与财帛趋势',
  '感情与夫妻宫',
  '大限流年走势',
]

export default function ZiweiPage() {
  const {
    birthDate,
    setBirthdayDate: setBirthDate,
    ziweiTimeIndex: timeIndex,
    setZiweiTimeIndex: setTimeIndex,
    sex,
    setSex,
  } = useBirthProfile()
  const [focus, setFocus] = useLocalStorage('ziwei_focus', '综合命盘格局')
  const divination = useDivination('ziwei')

  const astrolabe = useMemo(() => {
    try {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null
      return astro.bySolar(birthDate, timeIndex, sex, true, 'zh-CN')
    } catch (error) {
      console.error('Failed to build ziwei astrolabe:', error)
      return null
    }
  }, [birthDate, timeIndex, sex])

  const handleSubmit = () => {
    const slot = TIME_SLOTS.find((t) => t.index === timeIndex)
    const chartSummary = astrolabe ? formatAstrolabeSummary(astrolabe, sex) : ''
    const summaryLabel = `${birthDate} ${slot?.label.split(' ')[0] || ''} · ${sex} · ${focus}`

    divination.onSubmit({
      prompt: summaryLabel,
      ziwei: {
        birthday: `${birthDate} 00:00:00`,
        sex,
        focus,
        chart_summary: chartSummary,
      },
    })
  }

  return (
    <DivinationWorkspace
      divinationType="ziwei"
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
      submitLabel="起盘解读"
      promptSummary={
        astrolabe
          ? `${astrolabe.fiveElementsClass} · ${sex} · ${focus}`
          : `${birthDate} · ${sex}`
      }
    >
      <BirthProfileBar />
      <div className="space-y-1.5">
        <Label htmlFor="ziwei-year" className="text-sm">公历出生日期</Label>
        <DateTimeFields
          mode="date"
          value={birthDate}
          onChange={setBirthDate}
          idPrefix="ziwei"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="ziwei-time" className="text-sm">出生时辰</Label>
          <Select
            value={String(timeIndex)}
            onValueChange={(v) => setTimeIndex(Number(v))}
          >
            <SelectTrigger id="ziwei-time" className="h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TIME_SLOTS.map((slot) => (
                <SelectItem key={slot.index} value={String(slot.index)}>
                  {slot.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ziwei-sex" className="text-sm">性别</Label>
          <Select value={sex} onValueChange={(v) => setSex(v as '男' | '女')}>
            <SelectTrigger id="ziwei-sex" className="h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="男">男（乾造）</SelectItem>
              <SelectItem value="女">女（坤造）</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-xs font-medium text-muted-foreground">重点解读方向</span>
        <div className="flex flex-wrap gap-1.5">
          {FOCUS_OPTIONS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFocus(item)}
              className={`text-xs rounded-full border px-3 py-1.5 transition-colors ${
                focus === item
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'border-border/80 bg-muted/40 hover:bg-accent text-foreground/85'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* 实时互动十二宫紫微星盘 */}
      {astrolabe ? (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>十二宫星盘预览</span>
            <span>点击宫位查看三方四正</span>
          </div>
          <ZiweiChart astrolabe={astrolabe} />
        </div>
      ) : (
        <p className="text-xs text-destructive">请选择有效的公历出生日期</p>
      )}
    </DivinationWorkspace>
  )
}
