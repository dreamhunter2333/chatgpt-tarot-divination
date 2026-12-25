import { useMemo, useState } from 'react'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DateTimeFields } from '@/components/DateTimeFields'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useBirthProfile } from '@/hooks/useBirthProfile'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import { PRESET_CITIES, calculateNatalChart } from '@/lib/astrology'

const CONFIG = getDivinationOption('synastry')!

const RELATION_PRESETS = ['恋人 / 伴侣关系', '暧昧 / 心动对象', '长期婚姻契合', '事业合伙 / 挚友']

interface CrossAspect {
  p1: string
  p2: string
  type: '合相' | '六分' | '四分' | '三分' | '对分'
  symbol: string
  orb: number
  harmonious: boolean
}

const CROSS_ASPECTS = [
  { type: '合相' as const, symbol: '☌', angle: 0, orb: 7, harmonious: true },
  { type: '六分' as const, symbol: '⚹', angle: 60, orb: 5, harmonious: true },
  { type: '四分' as const, symbol: '□', angle: 90, orb: 6, harmonious: false },
  { type: '三分' as const, symbol: '△', angle: 120, orb: 6, harmonious: true },
  { type: '对分' as const, symbol: '☍', angle: 180, orb: 7, harmonious: false },
]

export default function SynastryPage() {
  const {
    birthdayDateTime: birthday1,
    setBirthdayDateTime: setBirthday1,
    cityId: cityId1,
    setCityId: setCityId1,
    savedProfiles,
  } = useBirthProfile()
  const [birthday2, setBirthday2] = useLocalStorage('synastry_b2', '1997-04-22T10:00')
  const [cityId2, setCityId2] = useLocalStorage('synastry_c2', 'shanghai')
  const [relation, setRelation] = useLocalStorage('synastry_relation', '恋人 / 伴侣关系')
  const [submittedSummary, setSubmittedSummary] = useState('')
  const divination = useDivination('synastry')

  const city1 = useMemo(
    () => PRESET_CITIES.find((c) => c.id === cityId1) ?? PRESET_CITIES[0],
    [cityId1]
  )
  const city2 = useMemo(
    () => PRESET_CITIES.find((c) => c.id === cityId2) ?? PRESET_CITIES[0],
    [cityId2]
  )

  const comparison = useMemo(() => {
    const c1 = calculateNatalChart(birthday1, city1)
    const c2 = calculateNatalChart(birthday2, city2)
    if (!c1 || !c2) return null

    // 取核心 5 颗个人行星：太阳(0)、月亮(1)、水星(2)、金星(3)、火星(4)
    const core1 = c1.planets.slice(0, 5)
    const core2 = c2.planets.slice(0, 5)
    const crossAspects: CrossAspect[] = []

    for (const a of core1) {
      for (const b of core2) {
        let sep = Math.abs(a.longitude - b.longitude)
        if (sep > 180) sep = 360 - sep
        for (const def of CROSS_ASPECTS) {
          const orb = Math.abs(sep - def.angle)
          if (orb <= def.orb) {
            crossAspects.push({
              p1: `${a.symbol}${a.name}`,
              p2: `${b.symbol}${b.name}`,
              type: def.type,
              symbol: def.symbol,
              orb: Number(orb.toFixed(1)),
              harmonious: def.harmonious,
            })
            break
          }
        }
      }
    }
    crossAspects.sort((x, y) => x.orb - y.orb)
    return { c1, c2, core1, core2, crossAspects }
  }, [birthday1, birthday2, city1, city2])

  const liveSummary = comparison
    ? `${comparison.core1[0].sign.name} × ${comparison.core2[0].sign.name} · ${relation}`
    : relation

  const handleSubmit = () => {
    if (!comparison) return
    const { c1, c2, core1, core2, crossAspects } = comparison
    const formatCore = (label: string, core: typeof core1, asc: string) =>
      `${label}（上升${asc}）：` +
      core.map((p) => `${p.name}${p.sign.name}${p.degreeText}`).join('、')

    const summary = [
      formatCore('甲方', core1, c1.ascendant.sign.name),
      formatCore('乙方', core2, c2.ascendant.sign.name),
      '',
      '核心跨盘相位（按紧密度排序）：',
      ...(crossAspects.length > 0
        ? crossAspects
            .slice(0, 10)
            .map((a) => `- 甲方${a.p1} ${a.symbol}${a.type} 乙方${a.p2}（容许度 ${a.orb}°）`)
        : ['- 个人行星无紧密主相位，关系偏向自由独立互动']),
    ].join('\n')

    setSubmittedSummary(liveSummary)
    divination.onSubmit({
      prompt: liveSummary,
      synastry: {
        person1_birthday: c1.dateTimeText,
        person2_birthday: c2.dateTimeText,
        relation,
        summary,
      },
    })
  }

  return (
    <DivinationWorkspace
      divinationType="synastry"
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
      submitLabel="开始双人合盘解析"
      promptSummary={submittedSummary || liveSummary}
    >
      {/* 关系类型 */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">关系类型</Label>
        <div className="flex flex-wrap gap-1.5">
          {RELATION_PRESETS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRelation(item)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                relation === item
                  ? 'border-primary/65 bg-primary/15 text-primary'
                  : 'border-border/80 bg-muted/35 text-foreground/75 hover:text-foreground'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* 双方出生时间与城市 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="syn1-year" className="text-sm font-medium">甲方公历出生时间</Label>
          <Select value={cityId1} onValueChange={setCityId1}>
            <SelectTrigger aria-label="甲方出生城市" className="h-7 w-28 text-xs rounded-lg">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRESET_CITIES.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {savedProfiles.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-muted-foreground">快速填入：</span>
            {savedProfiles.map((p) => (
              <button
                key={`p1-${p.id}`}
                type="button"
                onClick={() => {
                  setBirthday1(p.datetime)
                  setCityId1(p.cityId)
                }}
                className="rounded-full border border-border/80 bg-card hover:border-primary/50 hover:text-primary px-2 py-0.5 transition-colors"
              >
                {p.name}
              </button>
            ))}
          </div>
        )}
        <DateTimeFields mode="datetime" value={birthday1} onChange={setBirthday1} idPrefix="syn1" />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="syn2-year" className="text-sm font-medium">乙方公历出生时间</Label>
          <Select value={cityId2} onValueChange={setCityId2}>
            <SelectTrigger aria-label="乙方出生城市" className="h-7 w-28 text-xs rounded-lg">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRESET_CITIES.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {savedProfiles.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-muted-foreground">快速填入：</span>
            {savedProfiles.map((p) => (
              <button
                key={`p2-${p.id}`}
                type="button"
                onClick={() => {
                  setBirthday2(p.datetime)
                  setCityId2(p.cityId)
                }}
                className="rounded-full border border-border/80 bg-card hover:border-primary/50 hover:text-primary px-2 py-0.5 transition-colors"
              >
                {p.name}
              </button>
            ))}
          </div>
        )}
        <DateTimeFields mode="datetime" value={birthday2} onChange={setBirthday2} idPrefix="syn2" />
      </div>

      {/* 实时双方核心行星与跨盘相位对比 */}
      {comparison && (
        <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5 space-y-3">
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            {[
              { title: '甲方星盘', core: comparison.core1 },
              { title: '乙方星盘', core: comparison.core2 },
            ].map((side) => (
              <div
                key={side.title}
                className="rounded-xl bg-card border border-border/70 p-2.5 space-y-1"
              >
                <div className="font-semibold text-foreground text-xs">{side.title}</div>
                {side.core.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between text-[11px] font-mono-data text-muted-foreground"
                  >
                    <span>
                      {p.symbol} {p.name}
                    </span>
                    <span className="text-foreground">{p.sign.name}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-medium text-muted-foreground">
              关键跨盘相位（共 {comparison.crossAspects.length} 条）
            </div>
            <div className="flex flex-wrap gap-1.5">
              {comparison.crossAspects.slice(0, 6).map((a, idx) => (
                <span
                  key={idx}
                  className={`text-[10px] font-mono-data px-2 py-0.5 rounded-full border ${
                    a.harmonious
                      ? 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {a.p1} {a.symbol} {a.p2} ({a.orb}°)
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </DivinationWorkspace>
  )
}
