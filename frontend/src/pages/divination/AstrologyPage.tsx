import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DateTimeFields } from '@/components/DateTimeFields'
import { BirthProfileBar } from '@/components/BirthProfileBar'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { NatalChartSvg } from '@/components/NatalChartSvg'
import { useDivination } from '@/hooks/useDivination'
import { useBirthProfile } from '@/hooks/useBirthProfile'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import {
  PRESET_CITIES,
  calculateNatalChart,
  formatNatalChartSummary,
} from '@/lib/astrology'
import { Clock } from 'lucide-react'

const CONFIG = getDivinationOption('astrology')!

const FOCUS_PRESETS = ['核心人格与天赋', '事业方向与天顶 MC', '亲密关系与金星火星', '情绪课题与成长']

function formatLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export default function AstrologyPage() {
  const {
    birthdayDateTime: birthday,
    setBirthdayDateTime: setBirthday,
    cityId,
    setCityId,
  } = useBirthProfile()
  const [focus, setFocus] = useLocalStorage('astrology_focus', '')
  const [submittedSummary, setSubmittedSummary] = useState('')
  const divination = useDivination('astrology')

  const selectedCity = useMemo(
    () => PRESET_CITIES.find((c) => c.id === cityId) ?? PRESET_CITIES[0],
    [cityId]
  )

  const chart = useMemo(
    () => calculateNatalChart(birthday, selectedCity),
    [birthday, selectedCity]
  )

  const liveSummary = chart
    ? `太阳${chart.planets[0].sign.name} · 月亮${chart.planets[1].sign.name} · 上升${chart.ascendant.sign.name}（${selectedCity.name}）`
    : birthday

  const handleSubmit = () => {
    if (!chart) return
    const summary = formatNatalChartSummary(chart)
    setSubmittedSummary(liveSummary)

    divination.onSubmit({
      prompt: `${liveSummary}${focus.trim() ? ` · ${focus.trim()}` : ''}`,
      astrology: {
        birthday: chart.dateTimeText,
        location: selectedCity.name,
        focus: focus.trim(),
        chart_summary: summary,
      },
    })
  }

  return (
    <DivinationWorkspace
      divinationType="astrology"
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
      submitLabel="解读本命星盘"
      promptSummary={submittedSummary || liveSummary}
    >
      <BirthProfileBar />
      {/* 公历出生日期与时间 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="astro-year" className="text-sm font-medium">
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
            此刻天象
          </Button>
        </div>
        <DateTimeFields
          mode="datetime"
          value={birthday}
          onChange={setBirthday}
          idPrefix="astro"
        />
      </div>

      {/* 出生城市（计算上升与宫位） */}
      <div className="space-y-1.5">
        <Label htmlFor="astro-city" className="text-sm font-medium">
          出生城市（用于精确推算上升星座与宫位）
        </Label>
        <Select value={cityId} onValueChange={setCityId}>
          <SelectTrigger id="astro-city" className="h-10 rounded-xl">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PRESET_CITIES.map((city) => (
              <SelectItem key={city.id} value={city.id}>
                {city.name}（{city.lat >= 0 ? 'N' : 'S'}
                {Math.abs(city.lat).toFixed(1)}° / {city.lon >= 0 ? 'E' : 'W'}
                {Math.abs(city.lon).toFixed(1)}° · UTC{city.tzOffset >= 0 ? '+' : ''}
                {city.tzOffset}）
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 重点关注方向 */}
      <div className="space-y-2">
        <Label htmlFor="astro-focus" className="text-sm font-medium">
          重点解读方向（选填）
        </Label>
        <Input
          id="astro-focus"
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          placeholder="例如：事业天赋、亲密关系模式或内在成长课题"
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

      {/* 实时 SVG 圆形本命星盘与核心三巨头 */}
      {chart ? (
        <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5 space-y-3">
          {/* 太阳 / 月亮 / 上升三巨头 */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-card border border-primary/30 py-2 px-1.5">
              <div className="text-[10px] text-muted-foreground">☉ 太阳星座</div>
              <div className="font-serif-display text-sm font-semibold text-foreground mt-0.5">
                {chart.planets[0].sign.symbol} {chart.planets[0].sign.name}
              </div>
              <div className="text-[10px] font-mono-data text-muted-foreground">
                {chart.planets[0].degreeText} · {chart.planets[0].house}宫
              </div>
            </div>
            <div className="rounded-xl bg-card border border-border/70 py-2 px-1.5">
              <div className="text-[10px] text-muted-foreground">☽ 月亮星座</div>
              <div className="font-serif-display text-sm font-semibold text-foreground mt-0.5">
                {chart.planets[1].sign.symbol} {chart.planets[1].sign.name}
              </div>
              <div className="text-[10px] font-mono-data text-muted-foreground">
                {chart.planets[1].degreeText} · {chart.planets[1].house}宫
              </div>
            </div>
            <div className="rounded-xl bg-card border border-border/70 py-2 px-1.5">
              <div className="text-[10px] text-muted-foreground">ASC 上升</div>
              <div className="font-serif-display text-sm font-semibold text-primary mt-0.5">
                {chart.ascendant.sign.symbol} {chart.ascendant.sign.name}
              </div>
              <div className="text-[10px] font-mono-data text-muted-foreground">
                {chart.ascendant.degreeText} · MC {chart.midheaven.sign.name.slice(0, 2)}
              </div>
            </div>
          </div>

          {/* 高清 SVG 圆形星盘 */}
          <div className="rounded-xl bg-card/90 border border-border/60 p-2.5">
            <NatalChartSvg chart={chart} />
          </div>

          {/* 十大行星简表 */}
          <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono-data">
            {chart.planets.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-lg bg-card/75 border border-border/50 px-2.5 py-1.5"
              >
                <span className="text-foreground font-medium">
                  {p.symbol} {p.name}
                  {p.retrograde ? ' ℞' : ''}
                </span>
                <span className="text-muted-foreground">
                  {p.sign.name.slice(0, 2)} {p.degreeText} · {p.house}宫
                </span>
              </div>
            ))}
          </div>

          {/* 四大元素分布 */}
          <div className="flex items-center justify-between rounded-lg bg-card/70 border border-border/50 px-3 py-1.5 text-[11px] font-mono-data text-muted-foreground">
            <span>火 {chart.elements.火}</span>
            <span>土 {chart.elements.土}</span>
            <span>风 {chart.elements.风}</span>
            <span>水 {chart.elements.水}</span>
            <span>相位 {chart.aspects.length} 条</span>
          </div>
        </div>
      ) : (
        <p className="text-xs text-destructive">请选择有效的出生日期与时间</p>
      )}
    </DivinationWorkspace>
  )
}
