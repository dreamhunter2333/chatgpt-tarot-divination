import { useMemo } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface DateTimeFieldsProps {
  /** 'date' 对应 YYYY-MM-DD；'datetime' 对应 YYYY-MM-DDTHH:mm */
  mode: 'date' | 'datetime'
  value: string
  onChange: (nextValue: string) => void
  idPrefix?: string
  maxYear?: number
}

const CURRENT_YEAR = new Date().getFullYear()
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)
const HOURS = Array.from({ length: 24 }, (_, i) => i)
const MINUTES = Array.from({ length: 60 }, (_, i) => i)

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

function parseValue(value: string, maxYear: number) {
  const match = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s](\d{1,2}):(\d{1,2}))?/)
  if (!match) {
    return { year: 2000, month: 8, day: 17, hour: 0, minute: 0 }
  }
  const year = Math.min(maxYear, Math.max(1920, Number(match[1]) || 2000))
  const month = Math.min(12, Math.max(1, Number(match[2]) || 1))
  const maxDay = getDaysInMonth(year, month)
  const day = Math.min(maxDay, Math.max(1, Number(match[3]) || 1))
  const hour = Math.min(23, Math.max(0, Number(match[4] ?? 0) || 0))
  const minute = Math.min(59, Math.max(0, Number(match[5] ?? 0) || 0))
  return { year, month, day, hour, minute }
}

/**
 * 主题感知的公历日期/时间选择器（基于 Radix Select）：
 * - 100% 跟随深浅主题，无移动端原生 picker 风格割裂
 * - 严格网格自适应，绝不超出手机端外框
 * - 一步直达出生年份，比翻日历更适合命理生辰场景
 */
export function DateTimeFields({
  mode,
  value,
  onChange,
  idPrefix = 'dt',
  maxYear = CURRENT_YEAR,
}: DateTimeFieldsProps) {
  const years = useMemo(
    () => Array.from({ length: maxYear - 1920 + 1 }, (_, i) => maxYear - i),
    [maxYear]
  )
  const parts = useMemo(() => parseValue(value, maxYear), [value, maxYear])
  const days = useMemo(() => {
    const count = getDaysInMonth(parts.year, parts.month)
    return Array.from({ length: count }, (_, i) => i + 1)
  }, [parts.year, parts.month])

  const emit = (next: Partial<typeof parts>) => {
    const year = next.year ?? parts.year
    const month = next.month ?? parts.month
    const maxDay = getDaysInMonth(year, month)
    const day = Math.min(maxDay, next.day ?? parts.day)
    const hour = next.hour ?? parts.hour
    const minute = next.minute ?? parts.minute

    const dateStr = `${year}-${pad2(month)}-${pad2(day)}`
    if (mode === 'date') {
      onChange(dateStr)
    } else {
      onChange(`${dateStr}T${pad2(hour)}:${pad2(minute)}`)
    }
  }

  return (
    <div className="space-y-2.5 w-full min-w-0">
      {/* 年 / 月 / 日 */}
      <div className="grid grid-cols-3 gap-2 w-full min-w-0">
        <Select
          value={String(parts.year)}
          onValueChange={(v) => emit({ year: Number(v) })}
        >
          <SelectTrigger
            id={`${idPrefix}-year`}
            aria-label="出生年份"
            className="h-11 rounded-xl px-2.5 font-mono-data text-sm min-w-0 w-full"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-64">
            {years.map((y) => (
              <SelectItem key={y} value={String(y)} className="font-mono-data">
                {y}年
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={String(parts.month)}
          onValueChange={(v) => emit({ month: Number(v) })}
        >
          <SelectTrigger
            id={`${idPrefix}-month`}
            aria-label="出生月份"
            className="h-11 rounded-xl px-2.5 font-mono-data text-sm min-w-0 w-full"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-64">
            {MONTHS.map((m) => (
              <SelectItem key={m} value={String(m)} className="font-mono-data">
                {pad2(m)}月
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={String(parts.day)}
          onValueChange={(v) => emit({ day: Number(v) })}
        >
          <SelectTrigger
            id={`${idPrefix}-day`}
            aria-label="出生日期"
            className="h-11 rounded-xl px-2.5 font-mono-data text-sm min-w-0 w-full"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-64">
            {days.map((d) => (
              <SelectItem key={d} value={String(d)} className="font-mono-data">
                {pad2(d)}日
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 时 / 分（datetime 模式） */}
      {mode === 'datetime' && (
        <div className="grid grid-cols-2 gap-2 w-full min-w-0">
          <Select
            value={String(parts.hour)}
            onValueChange={(v) => emit({ hour: Number(v) })}
          >
            <SelectTrigger
              id={`${idPrefix}-hour`}
              aria-label="出生小时"
              className="h-11 rounded-xl px-3 font-mono-data text-sm min-w-0 w-full"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-64">
              {HOURS.map((h) => (
                <SelectItem key={h} value={String(h)} className="font-mono-data">
                  {pad2(h)}时
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={String(parts.minute)}
            onValueChange={(v) => emit({ minute: Number(v) })}
          >
            <SelectTrigger
              id={`${idPrefix}-minute`}
              aria-label="出生分钟"
              className="h-11 rounded-xl px-3 font-mono-data text-sm min-w-0 w-full"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-64">
              {MINUTES.map((min) => (
                <SelectItem key={min} value={String(min)} className="font-mono-data">
                  {pad2(min)}分
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  )
}
