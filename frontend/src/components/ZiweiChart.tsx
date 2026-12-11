import { useEffect, useMemo, useState } from 'react'
import type FunctionalAstrolabe from 'iztro/lib/astro/FunctionalAstrolabe'
import { formatPalaceName } from '@/lib/ziwei'

interface ZiweiChartProps {
  astrolabe: FunctionalAstrolabe
}

// 传统紫微星盘 4x4 环形布局（index 0..11 对应 寅..丑，null 表示中间 2x2 中宫）
const RING_POSITIONS: Array<{ index: number; col: number; row: number }> = [
  { index: 3, col: 1, row: 1 }, // 巳
  { index: 4, col: 2, row: 1 }, // 午
  { index: 5, col: 3, row: 1 }, // 未
  { index: 6, col: 4, row: 1 }, // 申
  { index: 2, col: 1, row: 2 }, // 辰
  { index: 7, col: 4, row: 2 }, // 酉
  { index: 1, col: 1, row: 3 }, // 卯
  { index: 8, col: 4, row: 3 }, // 戌
  { index: 0, col: 1, row: 4 }, // 寅
  { index: 11, col: 2, row: 4 }, // 丑
  { index: 10, col: 3, row: 4 }, // 子
  { index: 9, col: 4, row: 4 }, // 亥
]

const MUTAGEN_TONE: Record<string, string> = {
  禄: 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-400',
  权: 'bg-amber-600/15 text-amber-700 dark:text-amber-400',
  科: 'bg-sky-600/15 text-sky-700 dark:text-sky-400',
  忌: 'bg-rose-600/15 text-rose-700 dark:text-rose-400',
}

export function ZiweiChart({ astrolabe }: ZiweiChartProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)

  useEffect(() => {
    setSelectedIndex(null)
  }, [astrolabe])

  const selectedPalace =
    selectedIndex !== null ? astrolabe.palaces[selectedIndex] : undefined

  // 三方四正索引：仅在用户主动点选某宫位时高亮本宫 + 对宫(+6) + 三合(+4, +8)
  const relatedSet = useMemo(() => {
    if (selectedIndex === null) return new Set<number>()
    return new Set([
      (selectedIndex + 4) % 12,
      (selectedIndex + 6) % 12,
      (selectedIndex + 8) % 12,
    ])
  }, [selectedIndex])

  return (
    <div className="space-y-3">
      {/* 经典 4×4 紫微十二宫星盘 */}
      <div className="grid grid-cols-4 gap-1 rounded-xl border border-border/80 bg-muted/35 p-1.5 select-none">
        {/* 中宫 2×2 命盘总览 */}
        <div
          style={{ gridColumn: '2 / span 2', gridRow: '2 / span 2' }}
          className="rounded-lg border border-border/70 bg-card/95 p-2.5 flex flex-col justify-between text-center"
        >
          <div className="space-y-0.5">
            <div className="font-serif-display text-xs sm:text-sm font-semibold text-primary">
              {astrolabe.fiveElementsClass}
            </div>
            <div className="text-[10px] sm:text-[11px] text-muted-foreground leading-tight">
              命主 {astrolabe.soul} · 身主 {astrolabe.body}
            </div>
          </div>

          <div className="my-1 py-1 border-y border-border/50 space-y-0.5">
            <div className="text-[10px] font-mono-data text-foreground/90 leading-tight">
              {astrolabe.chineseDate}
            </div>
            <div className="text-[10px] text-muted-foreground leading-tight">
              {astrolabe.lunarDate}
            </div>
          </div>

          <div className="text-[10px] text-muted-foreground">
            {astrolabe.zodiac}年 · {astrolabe.time}
          </div>
        </div>

        {/* 环形十二宫 */}
        {RING_POSITIONS.map(({ index, col, row }) => {
          const palace = astrolabe.palaces[index]
          if (!palace) return null
          const isSelected = index === selectedIndex
          const isRelated = relatedSet.has(index)
          const isMing = palace.name === '命宫'

          return (
            <button
              key={index}
              type="button"
              onClick={() => setSelectedIndex((prev) => (prev === index ? null : index))}
              style={{ gridColumn: col, gridRow: row }}
              className={`text-left rounded-lg border p-1.5 min-h-[76px] sm:min-h-[84px] flex flex-col justify-between transition-colors ${
                isSelected
                  ? 'border-primary bg-primary/10 ring-1 ring-primary/30'
                  : isRelated
                    ? 'border-primary/35 bg-primary/5'
                    : 'border-border/70 bg-card hover:border-border'
              }`}
            >
              {/* 主星列表 */}
              <div className="space-y-0.5">
                {palace.majorStars.length > 0 ? (
                  palace.majorStars.slice(0, 2).map((star) => (
                    <div
                      key={star.name}
                      className="flex items-center justify-between gap-0.5 leading-none"
                    >
                      <span className="text-[11px] font-serif-display font-semibold text-primary truncate">
                        {star.name}
                      </span>
                      {star.mutagen ? (
                        <span
                          className={`text-[9px] px-1 py-0.5 rounded font-medium leading-none shrink-0 ${
                            MUTAGEN_TONE[star.mutagen] || 'bg-muted text-foreground'
                          }`}
                        >
                          {star.mutagen}
                        </span>
                      ) : star.brightness ? (
                        <span className="text-[9px] text-muted-foreground shrink-0">
                          {star.brightness}
                        </span>
                      ) : null}
                    </div>
                  ))
                ) : (
                  <span className="text-[10px] text-muted-foreground/60">空宫</span>
                )}
              </div>

              {/* 宫名与干支 */}
              <div className="pt-1 mt-auto border-t border-border/40 flex items-center justify-between gap-0.5">
                <span
                  className={`text-[10px] font-medium truncate ${
                    isMing || palace.isBodyPalace ? 'text-primary' : 'text-foreground/85'
                  }`}
                >
                  {palace.name}
                  {palace.isBodyPalace ? '·身' : ''}
                </span>
                <span className="text-[9px] font-mono-data text-muted-foreground shrink-0">
                  {palace.heavenlyStem}
                  {palace.earthlyBranch}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* 选中宫位详情条（点击任意宫位查看完整星曜与三方四正） */}
      {selectedPalace && (
        <div className="rounded-xl border border-border/75 bg-muted/30 px-3.5 py-2.5 text-xs space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-serif-display font-semibold text-foreground">
              {formatPalaceName(selectedPalace.name)}
              {selectedPalace.isBodyPalace ? '（身宫）' : ''}
              <span className="ml-1.5 font-mono-data font-normal text-muted-foreground">
                {selectedPalace.heavenlyStem}
                {selectedPalace.earthlyBranch}
              </span>
            </span>
            {selectedPalace.decadal?.range && (
              <span className="text-[11px] font-mono-data text-muted-foreground">
                大限 {selectedPalace.decadal.range[0]}–{selectedPalace.decadal.range[1]} 岁
              </span>
            )}
          </div>
          <div className="text-muted-foreground leading-relaxed">
            <span className="text-foreground/80 font-medium">主星：</span>
            {selectedPalace.majorStars.length > 0
              ? selectedPalace.majorStars
                  .map(
                    (s) =>
                      `${s.name}${s.brightness ? `(${s.brightness})` : ''}${s.mutagen ? `[化${s.mutagen}]` : ''}`
                  )
                  .join('、')
              : '空宫（借对宫主星）'}
          </div>
          {selectedPalace.minorStars.length > 0 && (
            <div className="text-muted-foreground leading-relaxed">
              <span className="text-foreground/80 font-medium">辅星：</span>
              {selectedPalace.minorStars
                .map((s) => `${s.name}${s.mutagen ? `[化${s.mutagen}]` : ''}`)
                .join('、')}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
