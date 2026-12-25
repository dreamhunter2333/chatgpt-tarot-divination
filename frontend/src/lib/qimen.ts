import { Solar } from 'lunar-javascript'

/**
 * 洛书九宫顺序（3×3 网格从左上到右下：巽4 离9 坤2 / 震3 中5 兑7 / 艮8 坎1 乾6）
 */
export const QIMEN_GRID_ORDER = [4, 9, 2, 3, 5, 7, 8, 1, 6] as const

/** 外八宫顺时针转盘顺序：坎1 → 艮8 → 震3 → 巽4 → 离9 → 坤2 → 兑7 → 乾6 */
const RING_ORDER = [1, 8, 3, 4, 9, 2, 7, 6] as const

const PALACE_META: Record<number, { name: string; trigram: string; direction: string; element: string }> = {
  1: { name: '坎一宫', trigram: '坎', direction: '正北', element: '水' },
  2: { name: '坤二宫', trigram: '坤', direction: '西南', element: '土' },
  3: { name: '震三宫', trigram: '震', direction: '正东', element: '木' },
  4: { name: '巽四宫', trigram: '巽', direction: '东南', element: '木' },
  5: { name: '中五宫', trigram: '中', direction: '中央', element: '土' },
  6: { name: '乾六宫', trigram: '乾', direction: '西北', element: '金' },
  7: { name: '兑七宫', trigram: '兑', direction: '正西', element: '金' },
  8: { name: '艮八宫', trigram: '艮', direction: '东北', element: '土' },
  9: { name: '离九宫', trigram: '离', direction: '正南', element: '火' },
}

/** 三奇六仪固定飞布顺序 */
const QIYI_SEQ = ['戊', '己', '庚', '辛', '壬', '癸', '丁', '丙', '乙'] as const

/** 原宫九星（对应外八宫顺时针顺序：1,8,3,4,9,2,7,6） */
const RING_STARS = ['天蓬', '天任', '天冲', '天辅', '天英', '天芮', '天柱', '天心'] as const
const HOME_STAR: Record<number, string> = {
  1: '天蓬',
  8: '天任',
  3: '天冲',
  4: '天辅',
  9: '天英',
  2: '天芮',
  7: '天柱',
  6: '天心',
  5: '天禽',
}

/** 原宫八门（对应外八宫顺时针顺序：1,8,3,4,9,2,7,6） */
const RING_DOORS = ['休门', '生门', '伤门', '杜门', '景门', '死门', '惊门', '开门'] as const
const HOME_DOOR: Record<number, string> = {
  1: '休门',
  8: '生门',
  3: '伤门',
  4: '杜门',
  9: '景门',
  2: '死门',
  7: '惊门',
  6: '开门',
  5: '死门', // 中五寄坤二
}

/** 八神顺序 */
const DEITIES = ['值符', '腾蛇', '太阴', '六合', '白虎', '玄武', '九地', '九天'] as const

/** 二十四节气对应阴阳遁及上中下三元局数 */
const JIEQI_JU: Record<string, { yang: boolean; ju: [number, number, number] }> = {
  冬至: { yang: true, ju: [1, 7, 4] },
  小寒: { yang: true, ju: [2, 8, 5] },
  大寒: { yang: true, ju: [3, 9, 6] },
  立春: { yang: true, ju: [8, 5, 2] },
  雨水: { yang: true, ju: [9, 6, 3] },
  惊蛰: { yang: true, ju: [1, 7, 4] },
  春分: { yang: true, ju: [3, 9, 6] },
  清明: { yang: true, ju: [4, 1, 7] },
  谷雨: { yang: true, ju: [5, 2, 8] },
  立夏: { yang: true, ju: [4, 1, 7] },
  小满: { yang: true, ju: [5, 2, 8] },
  芒种: { yang: true, ju: [6, 3, 9] },
  夏至: { yang: false, ju: [9, 3, 6] },
  小暑: { yang: false, ju: [8, 2, 5] },
  大暑: { yang: false, ju: [7, 1, 4] },
  立秋: { yang: false, ju: [2, 5, 8] },
  处暑: { yang: false, ju: [1, 4, 7] },
  白露: { yang: false, ju: [9, 3, 6] },
  秋分: { yang: false, ju: [7, 1, 4] },
  寒露: { yang: false, ju: [6, 9, 3] },
  霜降: { yang: false, ju: [5, 8, 2] },
  立冬: { yang: false, ju: [6, 9, 3] },
  小雪: { yang: false, ju: [5, 8, 2] },
  大雪: { yang: false, ju: [4, 7, 1] },
}

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const

const XUN_TABLE: Array<{
  xunShou: string
  yinStem: string
  kongBranches: [string, string]
}> = [
  { xunShou: '甲子', yinStem: '戊', kongBranches: ['戌', '亥'] },
  { xunShou: '甲戌', yinStem: '己', kongBranches: ['申', '酉'] },
  { xunShou: '甲申', yinStem: '庚', kongBranches: ['午', '未'] },
  { xunShou: '甲午', yinStem: '辛', kongBranches: ['辰', '巳'] },
  { xunShou: '甲辰', yinStem: '壬', kongBranches: ['寅', '卯'] },
  { xunShou: '甲寅', yinStem: '癸', kongBranches: ['子', '丑'] },
]

/** 地支对应九宫（用于标示空亡与驿马） */
const BRANCH_TO_PALACE: Record<string, number> = {
  子: 1,
  丑: 8,
  寅: 8,
  卯: 3,
  辰: 4,
  巳: 4,
  午: 9,
  未: 2,
  申: 2,
  酉: 7,
  戌: 6,
  亥: 6,
}

/** 时支驿马对应宫位 */
function getHorsePalace(branch: string): number {
  if ('申子辰'.includes(branch)) return 8 // 寅在艮8
  if ('寅午戌'.includes(branch)) return 2 // 申在坤2
  if ('巳酉丑'.includes(branch)) return 6 // 亥在乾6
  return 4 // 亥卯未 -> 巳在巽4
}

function getJiaziIndex(ganZhi: string): number {
  const stem = ganZhi.charAt(0)
  const branch = ganZhi.charAt(1)
  const sIdx = STEMS.indexOf(stem as (typeof STEMS)[number])
  const bIdx = BRANCHES.indexOf(branch as (typeof BRANCHES)[number])
  if (sIdx < 0 || bIdx < 0) return 0
  for (let i = 0; i < 60; i++) {
    if (i % 10 === sIdx && i % 12 === bIdx) return i
  }
  return 0
}

export interface QimenPalace {
  palace: number
  name: string
  trigram: string
  direction: string
  element: string
  earthStem: string
  heavenStem: string
  extraHeavenStem?: string // 中五宫天禽寄坤二带来的副干
  star: string
  door: string
  deity: string
  isKong: boolean
  isHorse: boolean
  isZhiFu: boolean
  isZhiShi: boolean
}

export interface QimenChart {
  datetime: string
  pillars: { year: string; month: string; day: string; hour: string }
  jieQi: string
  yuan: '上元' | '中元' | '下元'
  isYang: boolean
  juNumber: number
  dunLabel: string
  xunShou: string
  xunYinStem: string
  zhiFuStar: string
  zhiShiDoor: string
  kongBranches: [string, string]
  palaces: Record<number, QimenPalace>
  summary: string
}

export function calculateQimenChart(datetimeStr: string): QimenChart | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(datetimeStr.trim())
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const hour = Number(match[4])
  const minute = Number(match[5])

  const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0)
  const lunar = solar.getLunar()
  const eightChar = lunar.getEightChar()

  const pillars = {
    year: eightChar.getYear(),
    month: eightChar.getMonth(),
    day: eightChar.getDay(),
    hour: eightChar.getTime(),
  }

  // 当前所属节气（按精确交节时刻而非整日切换）
  const prevJieQi = lunar.getPrevJieQi(false)
  const jieQiName = prevJieQi ? prevJieQi.getName() : '冬至'
  const jqInfo = JIEQI_JU[jieQiName] ?? JIEQI_JU['冬至']

  // 拆补法：按日干支符头距甲/己日位置定上中下元
  const dayJiazi = getJiaziIndex(pillars.day)
  const yuanIdx = Math.floor((dayJiazi % 15) / 5) as 0 | 1 | 2
  const yuanNames: ['上元', '中元', '下元'] = ['上元', '中元', '下元']
  const yuan = yuanNames[yuanIdx]
  const isYang = jqInfo.yang
  const juNumber = jqInfo.ju[yuanIdx]
  const dunLabel = `${isYang ? '阳遁' : '阴遁'}${juNumber}局`

  // 1. 排地盘三奇六仪
  const earthMap: Record<number, string> = {}
  for (let i = 0; i < 9; i++) {
    const palace = isYang
      ? ((juNumber - 1 + i) % 9) + 1
      : (((juNumber - 1 - i) % 9) + 9) % 9 + 1
    earthMap[palace] = QIYI_SEQ[i]
  }

  // 2. 定旬首、值符星、值使门
  const hourJiazi = getJiaziIndex(pillars.hour)
  const xunGroup = Math.floor(hourJiazi / 10)
  const xunOffset = hourJiazi % 10
  const xunInfo = XUN_TABLE[xunGroup] ?? XUN_TABLE[0]

  const findPalaceByEarthStem = (stem: string): number => {
    for (let p = 1; p <= 9; p++) {
      if (earthMap[p] === stem) return p
    }
    return 1
  }

  const xunPalaceRaw = findPalaceByEarthStem(xunInfo.yinStem)
  const xunRingPalace = xunPalaceRaw === 5 ? 2 : xunPalaceRaw
  const zhiFuStar = HOME_STAR[xunPalaceRaw]
  const zhiShiDoor = HOME_DOOR[xunPalaceRaw]

  // 时干落宫（若时干为甲，则用旬首隐干）
  const hourStem = pillars.hour.charAt(0)
  const effectiveHourStem = hourStem === '甲' ? xunInfo.yinStem : hourStem
  const hourStemPalaceRaw = findPalaceByEarthStem(effectiveHourStem)
  const hourStemRingPalace = hourStemPalaceRaw === 5 ? 2 : hourStemPalaceRaw

  // 3. 转盘排九星与天盘干（值符随时干）
  const starMap: Record<number, string> = { 5: '天禽' }
  const heavenMap: Record<number, string> = { 5: earthMap[5] }
  const extraHeavenMap: Record<number, string> = {}

  const zhiFuRingStart = RING_ORDER.indexOf(xunRingPalace as (typeof RING_ORDER)[number])
  const zhiFuRingTarget = RING_ORDER.indexOf(hourStemRingPalace as (typeof RING_ORDER)[number])
  const starShift = (zhiFuRingTarget - zhiFuRingStart + 8) % 8

  for (let i = 0; i < 8; i++) {
    const origPalace = RING_ORDER[i]
    const targetPalace = RING_ORDER[(i + starShift) % 8]
    starMap[targetPalace] = RING_STARS[i]
    heavenMap[targetPalace] = earthMap[origPalace]
    if (origPalace === 2) {
      // 天芮携带中五宫天禽与中五地盘干同飞
      extraHeavenMap[targetPalace] = earthMap[5]
    }
  }

  // 4. 转盘排八门（值使随时支按阴阳遁步数落宫；转盘奇门中八门随圆盘恒顺时针排布）
  const zhiShiTargetRaw = isYang
    ? ((xunPalaceRaw - 1 + xunOffset) % 9) + 1
    : (((xunPalaceRaw - 1 - xunOffset) % 9) + 9) % 9 + 1
  const zhiShiRingTarget = zhiShiTargetRaw === 5 ? 2 : zhiShiTargetRaw

  const doorStartIdx = RING_DOORS.indexOf(zhiShiDoor as (typeof RING_DOORS)[number])
  const doorTargetRingIdx = RING_ORDER.indexOf(zhiShiRingTarget as (typeof RING_ORDER)[number])
  const doorMap: Record<number, string> = { 5: '' }
  for (let i = 0; i < 8; i++) {
    const targetPalace = RING_ORDER[(doorTargetRingIdx + i) % 8]
    doorMap[targetPalace] = RING_DOORS[(doorStartIdx + i) % 8]
  }

  // 5. 转盘排八神（小值符随大值符，阳顺阴逆）
  const deityMap: Record<number, string> = { 5: '' }
  for (let i = 0; i < 8; i++) {
    const targetIdx = isYang
      ? (zhiFuRingTarget + i) % 8
      : (zhiFuRingTarget - i + 8) % 8
    deityMap[RING_ORDER[targetIdx]] = DEITIES[i]
  }

  // 6. 空亡与马星
  const kongPalaces = new Set([
    BRANCH_TO_PALACE[xunInfo.kongBranches[0]],
    BRANCH_TO_PALACE[xunInfo.kongBranches[1]],
  ])
  const horsePalace = getHorsePalace(pillars.hour.charAt(1))

  const palaces: Record<number, QimenPalace> = {}
  for (let p = 1; p <= 9; p++) {
    const meta = PALACE_META[p]
    palaces[p] = {
      palace: p,
      ...meta,
      earthStem: earthMap[p],
      heavenStem: heavenMap[p],
      extraHeavenStem: extraHeavenMap[p],
      star: starMap[p],
      door: doorMap[p],
      deity: deityMap[p],
      isKong: kongPalaces.has(p),
      isHorse: p === horsePalace,
      isZhiFu: p === hourStemRingPalace,
      isZhiShi: p === zhiShiRingTarget,
    }
  }

  const palaceLines = QIMEN_GRID_ORDER.map((p) => {
    const item = palaces[p]
    if (p === 5) {
      return `中五宫：地盘干「${item.earthStem}」（寄坤二宫随天芮同转）`
    }
    const tags = [
      item.isZhiFu ? '值符落宫' : '',
      item.isZhiShi ? '值使落宫' : '',
      item.isKong ? '空亡' : '',
      item.isHorse ? '马星' : '',
    ].filter(Boolean)
    const heavenDisplay = item.extraHeavenStem
      ? `${item.heavenStem}(寄${item.extraHeavenStem})`
      : item.heavenStem
    return `${item.name}(${item.direction})：八神[${item.deity}] 九星[${item.star}] 八门[${item.door}] 天盘[${heavenDisplay}] / 地盘[${item.earthStem}]${tags.length ? `（${tags.join('、')}）` : ''}`
  })

  const summary = [
    `起局时间：${datetimeStr.replace('T', ' ')}`,
    `四柱干支：${pillars.year}年 ${pillars.month}月 ${pillars.day}日 ${pillars.hour}时`,
    `节气定局：${jieQiName}${yuan} · ${dunLabel}`,
    `旬首值符：${xunInfo.xunShou}${xunInfo.yinStem} ｜ 值符星：${zhiFuStar} ｜ 值使门：${zhiShiDoor} ｜ 时空：${xunInfo.kongBranches.join('')}`,
    `九宫排盘：\n${palaceLines.join('\n')}`,
  ].join('\n')

  return {
    datetime: datetimeStr,
    pillars,
    jieQi: jieQiName,
    yuan,
    isYang,
    juNumber,
    dunLabel,
    xunShou: `${xunInfo.xunShou}${xunInfo.yinStem}`,
    xunYinStem: xunInfo.yinStem,
    zhiFuStar,
    zhiShiDoor,
    kongBranches: xunInfo.kongBranches,
    palaces,
    summary,
  }
}
