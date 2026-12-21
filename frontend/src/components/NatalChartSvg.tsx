import { useMemo, useState } from 'react'
import { NatalChart, ZODIAC_SIGNS, ZodiacElement } from '@/lib/astrology'

interface NatalChartSvgProps {
  chart: NatalChart
}

const CX = 200
const CY = 200
const R_OUTER = 184
const R_ZODIAC_IN = 152
const R_PLANET = 126
const R_ASPECT = 98

const ELEMENT_FILL: Record<ZodiacElement, string> = {
  火: 'rgba(225, 29, 72, 0.08)',
  土: 'rgba(180, 83, 9, 0.08)',
  风: 'rgba(14, 165, 233, 0.08)',
  水: 'rgba(99, 102, 241, 0.08)',
}

const ELEMENT_TEXT: Record<ZodiacElement, string> = {
  火: 'fill-rose-600 dark:fill-rose-400',
  土: 'fill-amber-700 dark:fill-amber-400',
  风: 'fill-sky-600 dark:fill-sky-400',
  水: 'fill-indigo-600 dark:fill-indigo-400',
}

// 将黄经映射为 SVG 角度：ASC 固定在正左方(180°)，黄道逆时针递增（即 SVG 角度递减）
function lonToSvgRad(lon: number, asc: number): number {
  const deg = 180 - (lon - asc)
  return (deg * Math.PI) / 180
}

function polar(r: number, rad: number): { x: number; y: number } {
  return {
    x: CX + r * Math.cos(rad),
    y: CY + r * Math.sin(rad),
  }
}

function describeArcSlice(
  rInner: number,
  rOuter: number,
  startRad: number,
  endRad: number
): string {
  const p1 = polar(rOuter, startRad)
  const p2 = polar(rOuter, endRad)
  const p3 = polar(rInner, endRad)
  const p4 = polar(rInner, startRad)
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 0 0 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 0 1 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ')
}

export function NatalChartSvg({ chart }: NatalChartSvgProps) {
  const [selectedPlanet, setSelectedPlanet] = useState<string | null>(null)
  const asc = chart.ascendant.longitude

  // 行星防重叠角度微调
  const placedPlanets = useMemo(() => {
    const sorted = [...chart.planets]
      .map((p) => ({ planet: p, displayLon: p.longitude }))
      .sort((a, b) => a.displayLon - b.displayLon)

    const minGap = 12
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < sorted.length; i++) {
        const next = sorted[(i + 1) % sorted.length]
        let diff = next.displayLon - sorted[i].displayLon
        if (diff < 0) diff += 360
        if (diff < minGap) {
          const push = (minGap - diff) / 2
          sorted[i].displayLon = (sorted[i].displayLon - push + 360) % 360
          next.displayLon = (next.displayLon + push) % 360
        }
      }
    }
    return sorted
  }, [chart.planets])

  const visibleAspects = useMemo(() => {
    if (!selectedPlanet) return chart.aspects.slice(0, 14)
    return chart.aspects.filter(
      (a) => a.planet1 === selectedPlanet || a.planet2 === selectedPlanet
    )
  }, [chart.aspects, selectedPlanet])

  const selectedInfo = useMemo(
    () => chart.planets.find((p) => p.name === selectedPlanet) ?? null,
    [chart.planets, selectedPlanet]
  )

  const mcRad = lonToSvgRad(chart.midheaven.longitude, asc)
  const icRad = lonToSvgRad((chart.midheaven.longitude + 180) % 360, asc)

  return (
    <div className="space-y-2">
      <svg
        viewBox="0 0 400 400"
        className="w-full max-w-[360px] mx-auto select-none"
        role="img"
        aria-label={`西方本命星盘：太阳${chart.planets[0].sign.name}、月亮${chart.planets[1].sign.name}、上升${chart.ascendant.sign.name}`}
      >
        {/* 外圈 12 星座环 */}
        {ZODIAC_SIGNS.map((sign) => {
          const startRad = lonToSvgRad(sign.index * 30, asc)
          const endRad = lonToSvgRad((sign.index + 1) * 30, asc)
          const midRad = lonToSvgRad(sign.index * 30 + 15, asc)
          const labelPos = polar((R_OUTER + R_ZODIAC_IN) / 2, midRad)

          return (
            <g key={sign.index}>
              <path
                d={describeArcSlice(R_ZODIAC_IN, R_OUTER, startRad, endRad)}
                fill={ELEMENT_FILL[sign.element]}
                stroke="currentColor"
                className="text-border"
                strokeWidth="0.9"
              />
              <text
                x={labelPos.x}
                y={labelPos.y + 5}
                textAnchor="middle"
                className={`text-[14px] font-medium ${ELEMENT_TEXT[sign.element]}`}
              >
                {sign.symbol}
              </text>
            </g>
          )
        })}

        {/* 宫位圈与内圆 */}
        <circle
          cx={CX}
          cy={CY}
          r={R_ZODIAC_IN}
          fill="none"
          stroke="currentColor"
          className="text-border"
          strokeWidth="1.2"
        />
        <circle
          cx={CX}
          cy={CY}
          r={R_ASPECT}
          fill="none"
          stroke="currentColor"
          className="text-border"
          strokeWidth="1"
        />

        {/* 12 宫位分割线与宫位号 */}
        {chart.houseCusps.map((cusp, idx) => {
          const rad = lonToSvgRad(cusp, asc)
          const pOut = polar(R_ZODIAC_IN, rad)
          const pIn = polar(R_ASPECT, rad)
          const isAxis = idx === 0 || idx === 6
          const midRad = lonToSvgRad(cusp + 15, asc)
          const numPos = polar(R_ASPECT + 10, midRad)

          return (
            <g key={idx}>
              <line
                x1={pIn.x}
                y1={pIn.y}
                x2={pOut.x}
                y2={pOut.y}
                stroke="currentColor"
                className={isAxis ? 'text-primary/80' : 'text-border'}
                strokeWidth={isAxis ? 1.8 : 0.8}
                strokeDasharray={isAxis ? undefined : '2 2'}
              />
              <text
                x={numPos.x}
                y={numPos.y + 3}
                textAnchor="middle"
                className="font-mono-data text-[8.5px] fill-muted-foreground/80"
              >
                {idx + 1}
              </text>
            </g>
          )
        })}

        {/* MC / IC 天顶天底轴 */}
        {(() => {
          const pMcOut = polar(R_ZODIAC_IN, mcRad)
          const pMcIn = polar(R_ASPECT, mcRad)
          const pIcOut = polar(R_ZODIAC_IN, icRad)
          const pIcIn = polar(R_ASPECT, icRad)
          const mcLabel = polar(R_ZODIAC_IN - 12, mcRad)
          return (
            <g>
              <line
                x1={pMcIn.x}
                y1={pMcIn.y}
                x2={pMcOut.x}
                y2={pMcOut.y}
                stroke="currentColor"
                className="text-primary/70"
                strokeWidth="1.5"
              />
              <line
                x1={pIcIn.x}
                y1={pIcIn.y}
                x2={pIcOut.x}
                y2={pIcOut.y}
                stroke="currentColor"
                className="text-primary/40"
                strokeWidth="1.2"
                strokeDasharray="3 2"
              />
              <text
                x={mcLabel.x}
                y={mcLabel.y + 3}
                textAnchor="middle"
                className="font-mono-data text-[8px] font-semibold fill-primary"
              >
                MC
              </text>
            </g>
          )
        })()}

        {/* ASC / DSC 轴文字 */}
        <text
          x={CX - R_ZODIAC_IN + 16}
          y={CY - 4}
          textAnchor="middle"
          className="font-mono-data text-[8.5px] font-bold fill-primary"
        >
          ASC
        </text>
        <text
          x={CX + R_ZODIAC_IN - 16}
          y={CY - 4}
          textAnchor="middle"
          className="font-mono-data text-[8.5px] font-semibold fill-muted-foreground"
        >
          DSC
        </text>

        {/* 内圈相位弦线 */}
        {visibleAspects.map((asp, idx) => {
          const p1 = polar(R_ASPECT - 2, lonToSvgRad(asp.lon1, asc))
          const p2 = polar(R_ASPECT - 2, lonToSvgRad(asp.lon2, asc))
          const strokeClass =
            asp.nature === 'harmonious'
              ? 'text-sky-500/70 dark:text-sky-400/70'
              : asp.nature === 'challenging'
                ? 'text-rose-500/70 dark:text-rose-400/70'
                : 'text-amber-500/80'

          return (
            <line
              key={`${asp.planet1}-${asp.planet2}-${idx}`}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke="currentColor"
              className={strokeClass}
              strokeWidth={selectedPlanet ? 1.5 : 1}
              strokeDasharray={asp.type === '六分' ? '3 2' : undefined}
            />
          )
        })}

        {/* 十大行星符号 */}
        {placedPlanets.map(({ planet, displayLon }) => {
          const exactRad = lonToSvgRad(planet.longitude, asc)
          const dispRad = lonToSvgRad(displayLon, asc)
          const tickOut = polar(R_ZODIAC_IN, exactRad)
          const tickIn = polar(R_ZODIAC_IN - 6, exactRad)
          const pos = polar(R_PLANET, dispRad)
          const isSelected = selectedPlanet === planet.name

          return (
            <g
              key={planet.id}
              onClick={() =>
                setSelectedPlanet((prev) => (prev === planet.name ? null : planet.name))
              }
              className="cursor-pointer"
            >
              <line
                x1={tickIn.x}
                y1={tickIn.y}
                x2={tickOut.x}
                y2={tickOut.y}
                stroke="currentColor"
                className={isSelected ? 'text-primary' : 'text-foreground/60'}
                strokeWidth={isSelected ? 1.6 : 1}
              />
              <circle
                cx={pos.x}
                cy={pos.y}
                r={10.5}
                className={
                  isSelected
                    ? 'fill-primary text-primary'
                    : 'fill-card stroke-border hover:stroke-primary'
                }
                strokeWidth={isSelected ? 1.5 : 1}
              />
              <text
                x={pos.x}
                y={pos.y + 4.5}
                textAnchor="middle"
                className={`text-[12px] font-semibold ${
                  isSelected ? 'fill-primary-foreground' : 'fill-foreground'
                }`}
              >
                {planet.symbol}
              </text>
              {planet.retrograde && (
                <text
                  x={pos.x + 11}
                  y={pos.y - 6}
                  textAnchor="middle"
                  className="font-mono-data text-[7.5px] font-bold fill-amber-600 dark:fill-amber-400"
                >
                  R
                </text>
              )}
            </g>
          )
        })}
      </svg>

      {/* 交互提示栏 */}
      <div className="text-center text-[11px] text-muted-foreground min-h-[18px]">
        {selectedInfo ? (
          <span>
            <strong className="text-foreground">
              {selectedInfo.symbol} {selectedInfo.name}
            </strong>{' '}
            落 {selectedInfo.sign.name} {selectedInfo.degreeText} · 第 {selectedInfo.house} 宫
            {selectedInfo.retrograde ? '（逆行）' : ''} · 共 {visibleAspects.length} 条相位（再点取消）
          </span>
        ) : (
          <span>点击星盘中任意行星，可高亮查看其专属相位连线</span>
        )}
      </div>
    </div>
  )
}
