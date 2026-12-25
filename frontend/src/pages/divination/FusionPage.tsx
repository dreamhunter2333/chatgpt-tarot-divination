import { useMemo, useState } from 'react'
import { Solar } from 'lunar-javascript'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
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
import { useDivination } from '@/hooks/useDivination'
import { useBirthProfile } from '@/hooks/useBirthProfile'
import { getDivinationOption } from '@/config/constants'
import { PRESET_CITIES, calculateNatalChart } from '@/lib/astrology'
import { calculateNumerology } from '@/lib/numerology'
import { calculateMayaKin } from '@/lib/maya'

const CONFIG = getDivinationOption('fusion')!

const FOCUS_PRESETS = [
  '东西方视角下的核心天赋与性格共识',
  '未来一年的事业转折与财富策略',
  '亲密关系模式与适合的伴侣特质',
  '我最容易陷入的内耗盲区与破局之道',
]

export default function FusionPage() {
  const {
    birthdayDateTime,
    birthDate,
    sex,
    cityId,
    setBirthdayDateTime,
    setSex,
    setCityId,
  } = useBirthProfile()
  const [focus, setFocus] = useState('')
  const [submittedSummary, setSubmittedSummary] = useState('')
  const divination = useDivination('fusion')

  const city = useMemo(
    () => PRESET_CITIES.find((c) => c.id === cityId) ?? PRESET_CITIES[0],
    [cityId]
  )

  const snapshot = useMemo(() => {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(birthdayDateTime)
    if (!m) return null
    const solar = Solar.fromYmdHms(
      Number(m[1]),
      Number(m[2]),
      Number(m[3]),
      Number(m[4]),
      Number(m[5]),
      0
    )
    const lunar = solar.getLunar()
    const ec = lunar.getEightChar()
    const bazi = {
      year: ec.getYear(),
      month: ec.getMonth(),
      day: ec.getDay(),
      hour: ec.getTime(),
      zodiac: lunar.getYearShengXiao(),
    }

    const natal = calculateNatalChart(birthdayDateTime, city)
    const num = calculateNumerology(birthDate)
    const maya = calculateMayaKin(birthDate)
    if (!natal || !num || !maya) return null

    const sun = natal.planets[0]
    const moon = natal.planets[1]
    const asc = natal.ascendant

    const summary = [
      `基本信息：${sex} · 公历 ${birthdayDateTime.replace('T', ' ')} · 出生地 ${city.name}`,
      `【东方四柱八字】年柱 ${bazi.year} / 月柱 ${bazi.month} / 日柱 ${bazi.day}（日主：${bazi.day.charAt(0)}）/ 时柱 ${bazi.hour}（生肖：${bazi.zodiac}）`,
      `【西方本命星盘】太阳 ${sun.sign.name}(${sun.house}宫) · 月亮 ${moon.sign.name}(${moon.house}宫) · 上升 ${asc.sign.name} · 元素分布 火${natal.elements['火']}/土${natal.elements['土']}/风${natal.elements['风']}/水${natal.elements['水']}`,
      `【毕达哥拉斯生命灵数】主命数 ${num.lifePathNumber}（${num.archetype.title}）· 流年数 ${num.personalYearNumber} · 缺失数字 ${num.missingDigits.length ? num.missingDigits.join('、') : '无'}`,
      `【玛雅卓尔金历】${maya.fullTitle}（${maya.wavespellSeal.name}波符 · 指引 ${maya.guideSeal.name} · 挑战 ${maya.antipodeSeal.name}）`,
    ].join('\n')

    return { bazi, sun, moon, asc, num, maya, summary }
  }, [birthdayDateTime, birthDate, sex, city])

  const liveSummary = snapshot
    ? `日柱${snapshot.bazi.day} × ${snapshot.sun.sign.name}/${snapshot.asc.sign.name} × 灵数${snapshot.num.lifePathNumber}`
    : '东西方双盘合参'

  const handleSubmit = () => {
    if (!snapshot) return
    const cleanFocus = focus.trim() || '东西方命理交叉印证：核心天赋、事业财运、感情模式与年度建议'
    setSubmittedSummary(liveSummary)
    divination.onSubmit({
      prompt: `东西方双盘合参 · ${cleanFocus}`,
      fusion: {
        birthday: birthdayDateTime.replace('T', ' '),
        focus: cleanFocus,
        summary: snapshot.summary,
      },
    })
  }

  return (
    <DivinationWorkspace
      divinationType="fusion"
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
      submitLabel="启动东西方双盘合参"
      promptSummary={submittedSummary || liveSummary}
    >
      <BirthProfileBar />

      <div className="space-y-2">
        <Label className="text-sm font-medium">公历出生日期与时间</Label>
        <DateTimeFields mode="datetime" value={birthdayDateTime} onChange={setBirthdayDateTime} />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">性别</Label>
          <Select value={sex} onValueChange={(v) => setSex(v as '男' | '女')}>
            <SelectTrigger className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="男">男</SelectItem>
              <SelectItem value="女">女</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">出生城市</Label>
          <Select value={cityId} onValueChange={setCityId}>
            <SelectTrigger className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRESET_CITIES.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 东西方双盘同屏预览 */}
      {snapshot && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="rounded-xl border border-border/80 bg-muted/25 p-3 space-y-1.5">
            <div className="text-[11px] font-semibold text-primary">东方四柱命局</div>
            <div className="font-serif-display text-sm font-semibold text-foreground tracking-wide">
              {snapshot.bazi.year} · {snapshot.bazi.month} · {snapshot.bazi.day} · {snapshot.bazi.hour}
            </div>
            <div className="text-[11px] text-muted-foreground">
              日主「{snapshot.bazi.day.charAt(0)}」 · 生肖属{snapshot.bazi.zodiac}
            </div>
          </div>

          <div className="rounded-xl border border-border/80 bg-muted/25 p-3 space-y-1.5">
            <div className="text-[11px] font-semibold text-primary">西方星盘 × 灵数 × 玛雅</div>
            <div className="text-xs font-medium text-foreground">
              日{snapshot.sun.sign.name} · 月{snapshot.moon.sign.name} · 升{snapshot.asc.sign.name}
            </div>
            <div className="text-[11px] text-muted-foreground">
              主命数 {snapshot.num.lifePathNumber} · {snapshot.maya.fullTitle}
            </div>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="fusion-focus" className="text-sm font-medium">
          想交叉印证的问题（选填）
        </Label>
        <Textarea
          id="fusion-focus"
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          placeholder="例如：对比东方八字与西方星盘，我未来两年最适合往哪个方向发力？"
          maxLength={140}
          rows={2}
          className="resize-none leading-relaxed"
        />
        <div className="flex flex-wrap gap-1.5">
          {FOCUS_PRESETS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFocus(item)}
              className="text-xs rounded-full border border-border/80 bg-muted/40 hover:bg-accent hover:border-primary/40 text-foreground/85 px-2.5 py-1 transition-colors text-left"
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </DivinationWorkspace>
  )
}
