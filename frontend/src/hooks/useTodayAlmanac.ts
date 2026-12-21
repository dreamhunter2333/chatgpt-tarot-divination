import { useEffect, useState } from 'react'

export interface TodayAlmanac {
  solarDate: string
  shortPillars: string
  pillars: string
  zodiac: string
  yi: string[]
  ji: string[]
}

let cachedAlmanac: TodayAlmanac | null = null
let cachedDateKey = ''
let loadingPromise: Promise<TodayAlmanac | null> | null = null

function getTodayKey(): string {
  const now = new Date()
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`
}

async function computeTodayAlmanac(): Promise<TodayAlmanac | null> {
  const todayKey = getTodayKey()
  if (cachedAlmanac && cachedDateKey === todayKey) {
    return cachedAlmanac
  }
  if (loadingPromise && cachedDateKey === todayKey) {
    return loadingPromise
  }

  cachedDateKey = todayKey
  loadingPromise = import('lunar-javascript')
    .then(({ Solar }) => {
      const now = new Date()
      const solar = Solar.fromYmdHms(
        now.getFullYear(),
        now.getMonth() + 1,
        now.getDate(),
        now.getHours(),
        now.getMinutes(),
        now.getSeconds()
      )
      const lunar = solar.getLunar()
      const eightChar = lunar.getEightChar()
      const result: TodayAlmanac = {
        solarDate: `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`,
        shortPillars: `${eightChar.getYear()}年 · ${eightChar.getDay()}日`,
        pillars: `${eightChar.getYear()}年 · ${eightChar.getMonth()}月 · ${eightChar.getDay()}日`,
        zodiac: lunar.getYearShengXiao(),
        yi: lunar.getDayYi().slice(0, 4),
        ji: lunar.getDayJi().slice(0, 3),
      }
      cachedAlmanac = result
      return result
    })
    .catch(() => null)
    .finally(() => {
      loadingPromise = null
    })

  return loadingPromise
}

/**
 * 异步按需加载 lunar-javascript 计算今日历盘，避免 250KB 历法库阻塞首屏主包。
 */
export function useTodayAlmanac(): TodayAlmanac | null {
  const [almanac, setAlmanac] = useState<TodayAlmanac | null>(() =>
    cachedDateKey === getTodayKey() ? cachedAlmanac : null
  )

  useEffect(() => {
    let active = true
    computeTodayAlmanac().then((data) => {
      if (active && data) {
        setAlmanac(data)
      }
    })
    return () => {
      active = false
    }
  }, [])

  return almanac
}
