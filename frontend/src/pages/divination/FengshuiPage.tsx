import { useMemo, useState } from 'react'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { BirthProfileBar } from '@/components/BirthProfileBar'
import { DateTimeFields } from '@/components/DateTimeFields'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useBirthProfile } from '@/hooks/useBirthProfile'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import {
  FENGSHUI_GRID_ORDER,
  HOUSE_FACINGS,
  type TrigramKey,
  calculateFengshuiChart,
  calculateLifeGua,
} from '@/lib/fengshui'

const CONFIG = getDivinationOption('fengshui')!

const SCENES = ['居家住宅 / 卧室', '办公工位 / 书房', '商铺 / 工作室']

export default function FengshuiPage() {
  const { birthDate, setBirthdayDate, sex, setSex } = useBirthProfile()
  const birthYear = useMemo(() => {
    const parsed = Number(birthDate.slice(0, 4))
    return Number.isFinite(parsed) && parsed >= 1900 && parsed <= 2100 ? parsed : 1996
  }, [birthDate])

  const [houseFacing, setHouseFacing] = useLocalStorage<TrigramKey>('fengshui_facing', 'kan')
  const [scene, setScene] = useLocalStorage('fengshui_scene', SCENES[0])
  const [question, setQuestion] = useState('')
  const [selectedSector, setSelectedSector] = useState<TrigramKey | null>(null)
  const [submittedSummary, setSubmittedSummary] = useState('')
  const divination = useDivination('fengshui')

  const chart = useMemo(
    () => calculateFengshuiChart(birthYear, sex, houseFacing, scene),
    [birthYear, sex, houseFacing, scene]
  )
  const maleLifeGua = useMemo(() => calculateLifeGua(birthYear, '男'), [birthYear])
  const femaleLifeGua = useMemo(() => calculateLifeGua(birthYear, '女'), [birthYear])

  const liveSummary = `${chart.lifeGua.name}（${chart.lifeGua.group}命）· ${
    HOUSE_FACINGS.find((f) => f.id === houseFacing)?.label ?? ''
  }`

  const handleSubmit = () => {
    const cleanQuestion = question.trim() || `针对「${scene}」优化财位、文昌位与整体气场`
    setSubmittedSummary(liveSummary)
    divination.onSubmit({
      prompt: `${chart.lifeGua.name}(${chart.lifeGua.group}命) × ${chart.houseGua.name} · ${cleanQuestion}`,
      fengshui: {
        question: cleanQuestion,
        summary: chart.summary,
      },
    })
  }

  const inspected = selectedSector ? chart.sectors[selectedSector] : null

  return (
    <DivinationWorkspace
      divinationType="fengshui"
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
      submitLabel="解读八宅布局方案"
      promptSummary={submittedSummary || liveSummary}
    >
      <BirthProfileBar />

      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground">命主公历出生日期（用于推算本命卦）</Label>
        <DateTimeFields mode="date" value={birthDate} onChange={setBirthdayDate} />
      </div>

      {/* 场景与性别 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">空间场景</Label>
          <Select value={scene} onValueChange={setScene}>
            <SelectTrigger className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SCENES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">命主性别（{birthYear}年生）</Label>
          <Select value={sex} onValueChange={(v) => setSex(v as '男' | '女')}>
            <SelectTrigger className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="男">男（{maleLifeGua.name}）</SelectItem>
              <SelectItem value="女">女（{femaleLifeGua.name}）</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 空间坐向 */}
      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground">房屋 / 工位坐向</Label>
        <Select value={houseFacing} onValueChange={(v) => setHouseFacing(v as TrigramKey)}>
          <SelectTrigger className="h-10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {HOUSE_FACINGS.map((f) => (
              <SelectItem key={f.id} value={f.id}>
                {f.label} · {f.desc}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 3×3 八宅九宫方位图 */}
      <div className="rounded-xl border border-border/80 bg-muted/25 p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
          <span className="font-semibold text-foreground">
            本命卦：{chart.lifeGua.name}（{chart.lifeGua.group}命）
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
              chart.matched
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
            }`}
          >
            {chart.matched ? '宅命相配' : '宅命相异 · 宜调和'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {FENGSHUI_GRID_ORDER.map((cell) => {
            if (cell === 'center') {
              return (
                <div
                  key="center"
                  className="rounded-lg border border-border/70 bg-muted/45 p-2 text-center flex flex-col items-center justify-center min-h-[76px]"
                >
                  <span className="text-[10px] text-muted-foreground">中宫太极</span>
                  <span className="font-serif-display text-xs font-semibold text-foreground mt-0.5">
                    {chart.houseGua.name}
                  </span>
                  <span className="text-[9px] text-muted-foreground mt-0.5">上南下北</span>
                </div>
              )
            }

            const s = chart.sectors[cell]
            const isSelected = selectedSector === cell
            const star = s.houseStar
            return (
              <button
                key={cell}
                type="button"
                onClick={() => setSelectedSector(isSelected ? null : cell)}
                className={`rounded-lg border p-2 text-left min-h-[76px] flex flex-col justify-between transition-colors ${
                  isSelected
                    ? 'border-primary bg-primary/10'
                    : star.auspicious
                      ? 'border-emerald-500/35 bg-card hover:border-emerald-500/70'
                      : 'border-border/75 bg-card/85 hover:border-primary/40'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10px]">
                  <span className="text-muted-foreground">{s.trigram.direction}</span>
                  <span
                    className={`px-1 rounded text-[9px] font-medium ${
                      star.auspicious
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {star.auspicious ? '吉' : '凶'}
                  </span>
                </div>
                <div className="font-serif-display text-xs font-semibold text-foreground">
                  {star.name}
                </div>
                <div className="text-[9px] text-muted-foreground truncate">
                  命盘：{s.lifeStar.name}
                </div>
              </button>
            )
          })}
        </div>

        {inspected && (
          <div className="rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-[11px] space-y-0.5">
            <div className="font-medium text-primary">
              {inspected.trigram.direction}（{inspected.trigram.name}）· 宅盘「{inspected.houseStar.name}」（{inspected.houseStar.tag}）
            </div>
            <div className="text-muted-foreground">{inspected.houseStar.meaning}</div>
            <div className="text-foreground/85">建议：{inspected.houseStar.usage}</div>
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="fengshui-question" className="text-sm font-medium">
          想重点改善的方向（选填）
        </Label>
        <Textarea
          id="fengshui-question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="例如：书桌放在哪个方位最旺专注力？卧室怎么布置能改善睡眠与人缘？"
          maxLength={120}
          rows={2}
          className="resize-none leading-relaxed"
        />
      </div>
    </DivinationWorkspace>
  )
}
