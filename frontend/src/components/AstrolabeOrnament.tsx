import { cn } from '@/lib/utils'

interface AstrolabeOrnamentProps {
  className?: string
  spinning?: boolean
  fast?: boolean
}

/**
 * 精准几何星盘罗盘纹饰（纯几何圆环、十二宫刻度与八方星点），
 * 用于观象台背景氛围与起卦推演加载态。
 */
export function AstrolabeOrnament({
  className,
  spinning = false,
  fast = false,
}: AstrolabeOrnamentProps) {
  const ticks = Array.from({ length: 12 }, (_, i) => i * 30)
  const dots = Array.from({ length: 8 }, (_, i) => {
    const rad = ((i * 45 - 90) * Math.PI) / 180
    return {
      cx: 100 + Math.cos(rad) * 62,
      cy: 100 + Math.sin(rad) * 62,
    }
  })

  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
      className={cn(
        'text-primary select-none pointer-events-none',
        spinning && (fast ? 'astrolabe-spin-fast' : 'astrolabe-spin'),
        className
      )}
    >
      <circle cx="100" cy="100" r="92" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1" />
      <circle cx="100" cy="100" r="78" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="3 5" />
      <circle cx="100" cy="100" r="62" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
      <circle cx="100" cy="100" r="36" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
      <polygon
        points="100,26 164,137 36,137"
        stroke="currentColor"
        strokeOpacity="0.15"
        strokeWidth="1"
      />
      <polygon
        points="100,174 36,63 164,63"
        stroke="currentColor"
        strokeOpacity="0.15"
        strokeWidth="1"
      />
      {ticks.map((deg) => (
        <line
          key={deg}
          x1="100"
          y1="8"
          x2="100"
          y2="16"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1"
          transform={`rotate(${deg} 100 100)`}
        />
      ))}
      {dots.map((dot, idx) => (
        <circle
          key={idx}
          cx={dot.cx}
          cy={dot.cy}
          r="2"
          fill="currentColor"
          fillOpacity="0.45"
        />
      ))}
      <circle cx="100" cy="100" r="4" fill="currentColor" fillOpacity="0.7" />
    </svg>
  )
}
