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
import { DateTimeFields } from '@/components/DateTimeFields'
import { BirthProfileBar } from '@/components/BirthProfileBar'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useBirthProfile } from '@/hooks/useBirthProfile'
import { getDivinationOption } from '@/config/constants'
import { PRESET_CITIES } from '@/lib/astrology'
import {
  type CenterId,
  HD_CENTERS,
  calculateHumanDesign,
} from '@/lib/humanDesign'

const CONFIG = getDivinationOption('human_design')!

const FOCUS_PRESETS = [
  '我的类型策略与日常正确做决定的方式',
  '最适合我的工作节奏与事业发挥模式',
  '开放能量中心容易受哪些外界制约影响？',
  '我的核心通道赋予了哪些独特天赋？',
]

const CENTER_COORDS: Record<CenterId, { x: number; y: number; shape: 'tri-up' | 'tri-down' | 'square' | 'diamond' | 'tri-left' | 'tri-right' }> = {
  head: { x: 110, y: 24, shape: 'tri-up' },
  ajna: { x: 110, y: 62, shape: 'tri-down' },
  throat: { x: 110, y: 102, shape: 'square' },
  g: { x: 110, y: 146, shape: 'diamond' },
  heart: { x: 152, y: 162, shape: 'tri-up' },
  spleen: { x: 56, y: 192, shape: 'tri-right' },
  sacral: { x: 110, y: 196, shape: 'square' },
  solar: { x: 164, y: 192, shape: 'tri-left' },
  root: { x: 110, y: 242, shape: 'square' },
}

function renderCenterShape(id: CenterId, defined: boolean) {
  const { x, y, shape } = CENTER_COORDS[id]
  const fill = defined ? 'hsl(var(--primary) / 0.24)' : 'hsl(var(--card))'
  const stroke = defined ? 'hsl(var(--primary))' : 'hsl(var(--border))'
  const strokeDash = defined ? undefined : '3 2'

  if (shape === 'square') {
    return (
      <rect
        x={x - 15}
        y={y - 13}
        width={30}
        height={26}
        rx={4}
        fill={fill}
        stroke={stroke}
        strokeWidth={1.6}
        strokeDasharray={strokeDash}
      />
    )
  }
  if (shape === 'diamond') {
    return (
      <polygon
        points={`${x},${y - 18} ${x + 18},${y} ${x},${y + 18} ${x - 18},${y}`}
        fill={fill}
        stroke={stroke}
        strokeWidth={1.6}
        strokeDasharray={strokeDash}
      />
    )
  }
  if (shape === 'tri-up') {
    return (
      <polygon
        points={`${x},${y - 15} ${x + 17},${y + 13} ${x - 17},${y + 13}`}
        fill={fill}
        stroke={stroke}
        strokeWidth={1.6}
        strokeDasharray={strokeDash}
      />
    )
  }
  if (shape === 'tri-down') {
    return (
      <polygon
        points={`${x - 17},${y - 13} ${x + 17},${y - 13} ${x},${y + 15}`}
        fill={fill}
        stroke={stroke}
        strokeWidth={1.6}
        strokeDasharray={strokeDash}
      />
    )
  }
  if (shape === 'tri-right') {
    return (
      <polygon
        points={`${x - 14},${y - 16} ${x + 16},${y} ${x - 14},${y + 16}`}
        fill={fill}
        stroke={stroke}
        strokeWidth={1.6}
        strokeDasharray={strokeDash}
      />
    )
  }
  return (
    <polygon
      points={`${x + 14},${y - 16} ${x - 16},${y} ${x + 14},${y + 16}`}
      fill={fill}
      stroke={stroke}
      strokeWidth={1.6}
      strokeDasharray={strokeDash}
    />
  )
}

export default function HumanDesignPage() {
  const { birthdayDateTime, setBirthdayDateTime, cityId, setCityId } = useBirthProfile()
  const [focus, setFocus] = useState('')
  const [selectedCenter, setSelectedCenter] = useState<CenterId | null>(null)
  const [submittedSummary, setSubmittedSummary] = useState('')
  const divination = useDivination('human_design')

  const city = useMemo(
    () => PRESET_CITIES.find((c) => c.id === cityId) ?? PRESET_CITIES[0],
    [cityId]
  )

  const chart = useMemo(
    () => calculateHumanDesign(birthdayDateTime, city),
    [birthdayDateTime, city]
  )

  const liveSummary = chart
    ? `${chart.type} · ${chart.profile} 人生角色 · ${chart.authority.split('（')[0]}`
    : '人类图排盘'

  const handleSubmit = () => {
    if (!chart) return
    const cleanFocus = focus.trim() || '能量类型策略、内在权威决策、开放中心制约与核心通道天赋'
    setSubmittedSummary(liveSummary)
    divination.onSubmit({
      prompt: `${chart.type}(${chart.profile}) · ${cleanFocus}`,
      human_design: {
        birthday: birthdayDateTime.replace('T', ' '),
        focus: cleanFocus,
        summary: chart.summary,
      },
    })
  }

  return (
    <DivinationWorkspace
      divinationType="human_design"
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
      submitLabel="解读我的人类图"
      promptSummary={submittedSummary || liveSummary}
    >
      <BirthProfileBar />

      <div className="space-y-2">
        <Label className="text-sm font-medium">公历出生日期与时间</Label>
        <DateTimeFields mode="datetime" value={birthdayDateTime} onChange={setBirthdayDateTime} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="hd-city" className="text-xs text-muted-foreground">出生城市</Label>
        <Select value={cityId} onValueChange={setCityId}>
          <SelectTrigger id="hd-city" className="h-10">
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

      {/* SVG 九大能量中心身体图 + 核心指标 */}
      {chart && (
        <div className="rounded-xl border border-border/80 bg-muted/25 p-3.5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-5 flex justify-center">
              <svg
                viewBox="0 0 220 268"
                className="w-44 h-auto select-none"
                role="img"
                aria-label="人类图九大能量中心身体图"
              >
                {/* 激活通道连线 */}
                {chart.activeChannels.map((ch) => {
                  const p1 = CENTER_COORDS[ch.centers[0]]
                  const p2 = CENTER_COORDS[ch.centers[1]]
                  return (
                    <line
                      key={ch.id}
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke="hsl(var(--primary) / 0.72)"
                      strokeWidth={2.6}
                      strokeLinecap="round"
                    />
                  )
                })}

                {/* 九大能量中心 */}
                {(Object.keys(CENTER_COORDS) as CenterId[]).map((cid) => {
                  const defined = chart.definedCenters.includes(cid)
                  const { x, y } = CENTER_COORDS[cid]
                  return (
                    <g
                      key={cid}
                      onClick={() => setSelectedCenter(selectedCenter === cid ? null : cid)}
                      className="cursor-pointer"
                    >
                      {renderCenterShape(cid, defined)}
                      <text
                        x={x}
                        y={y + 3}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontWeight={defined ? 600 : 500}
                        fill={defined ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'}
                      >
                        {HD_CENTERS[cid].name.replace('中心', '')}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>

            <div className="sm:col-span-7 space-y-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-primary/15 text-primary px-2.5 py-0.5 font-semibold">
                  {chart.type}
                </span>
                <span className="rounded-full border border-border/80 bg-card px-2 py-0.5 font-mono-data text-[11px]">
                  角色 {chart.profile}
                </span>
              </div>
              <div className="text-[11px] text-muted-foreground leading-relaxed">
                <div><strong className="text-foreground">策略：</strong>{chart.strategy}</div>
                <div><strong className="text-foreground">权威：</strong>{chart.authority.split('（')[0]}</div>
                <div>
                  <strong className="text-foreground">已定义：</strong>
                  {chart.definedCenters.length} / 9 中心 · {chart.activeChannels.length} 条通道
                </div>
              </div>
              {chart.activeChannels.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {chart.activeChannels.slice(0, 4).map((ch) => (
                    <span
                      key={ch.id}
                      className="text-[10px] rounded border border-primary/25 bg-primary/8 text-foreground/85 px-1.5 py-0.5"
                    >
                      {ch.id} {ch.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 键盘可操作的九大能量中心快速查看按钮 */}
          <div className="flex flex-wrap gap-1 pt-1 border-t border-border/50">
            {(Object.keys(HD_CENTERS) as CenterId[]).map((cid) => {
              const defined = chart.definedCenters.includes(cid)
              const active = selectedCenter === cid
              return (
                <button
                  key={cid}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCenter(active ? null : cid)}
                  className={`rounded-full border px-2 py-0.5 text-[10px] transition-colors ${
                    active
                      ? 'border-primary bg-primary text-primary-foreground font-medium'
                      : defined
                        ? 'border-primary/40 bg-primary/10 text-primary'
                        : 'border-border/75 bg-card text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {HD_CENTERS[cid].name.replace('中心', '')}
                </button>
              )
            })}
          </div>

          {selectedCenter && (
            <div className="rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-[11px] space-y-0.5">
              <div className="font-medium text-primary">
                {HD_CENTERS[selectedCenter].name}（
                {chart.definedCenters.includes(selectedCenter) ? '已定义 · 稳定输出' : '开放 · 敏锐吸收与放大'}）
              </div>
              <div className="text-muted-foreground">
                核心主题：{HD_CENTERS[selectedCenter].theme}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="hd-focus" className="text-sm font-medium">
          想重点解读的方向（选填）
        </Label>
        <Textarea
          id="hd-focus"
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          placeholder="例如：作为这种类型，我在职场和关系里怎样才能少走弯路、减少内耗？"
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
