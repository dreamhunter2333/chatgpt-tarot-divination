import { Solar } from 'lunar-javascript'

/**
 * 河洛理数天干配数诀：
 * 戊一乙癸二，庚三辛四同，壬甲从六数，丁七丙八宫，己九无差别，五数寄于中。
 */
const STEM_NUMBER: Record<string, number> = {
  戊: 1,
  乙: 2,
  癸: 2,
  庚: 3,
  辛: 4,
  甲: 6,
  壬: 6,
  丁: 7,
  丙: 8,
  己: 9,
}

/**
 * 河洛理数地支配数诀（河图生成数）：
 * 亥子一六水，巳午二七火，寅卯三八木，申酉四九金，辰戌丑未五十土。
 */
const BRANCH_NUMBERS: Record<string, [number, number]> = {
  亥: [1, 6],
  子: [1, 6],
  巳: [2, 7],
  午: [2, 7],
  寅: [3, 8],
  卯: [3, 8],
  申: [4, 9],
  酉: [4, 9],
  辰: [5, 10],
  戌: [5, 10],
  丑: [5, 10],
  未: [5, 10],
}

const YANG_STEMS = new Set(['甲', '丙', '戊', '庚', '壬'])

export interface TrigramInfo {
  num: number // 先天八卦数 1-8
  name: string
  symbol: string
  element: string
  bits: [number, number, number] // 初爻、中爻、上爻（1阳 0阴）
}

// 先天八卦：1乾 2兑 3离 4震 5巽 6坎 7艮 8坤
const TRIGRAMS: Record<number, TrigramInfo> = {
  1: { num: 1, name: '乾', symbol: '☰', element: '金', bits: [1, 1, 1] },
  2: { num: 2, name: '兑', symbol: '☱', element: '金', bits: [1, 1, 0] },
  3: { num: 3, name: '离', symbol: '☲', element: '火', bits: [1, 0, 1] },
  4: { num: 4, name: '震', symbol: '☳', element: '木', bits: [1, 0, 0] },
  5: { num: 5, name: '巽', symbol: '☴', element: '木', bits: [0, 1, 1] },
  6: { num: 6, name: '坎', symbol: '☵', element: '水', bits: [0, 1, 0] },
  7: { num: 7, name: '艮', symbol: '☶', element: '土', bits: [0, 0, 1] },
  8: { num: 8, name: '坤', symbol: '☷', element: '土', bits: [0, 0, 0] },
}

// 六十四卦名表：KEY = `${upperNum}${lowerNum}`（先天八卦数 1..8）
const HEXAGRAM_NAMES: Record<string, string> = {
  '11': '乾为天', '12': '天泽履', '13': '天火同人', '14': '天雷无妄',
  '15': '天风姤', '16': '天水讼', '17': '天山遁', '18': '天地否',
  '21': '泽天夬', '22': '兑为泽', '23': '泽火革', '24': '泽雷随',
  '25': '泽风大过', '26': '泽水困', '27': '泽山咸', '28': '泽地萃',
  '31': '火天大有', '32': '火泽睽', '33': '离为火', '34': '火雷噬嗑',
  '35': '火风鼎', '36': '火水未济', '37': '火山旅', '38': '火地晋',
  '41': '雷天大壮', '42': '雷泽归妹', '43': '雷火丰', '44': '震为雷',
  '45': '雷风恒', '46': '雷水解', '47': '雷山小过', '48': '雷地豫',
  '51': '风天小畜', '52': '风泽中孚', '53': '风火家人', '54': '风雷益',
  '55': '巽为风', '56': '风水涣', '57': '风山渐', '58': '风地观',
  '61': '水天需', '62': '水泽节', '63': '水火既济', '64': '水雷屯',
  '65': '水风井', '66': '坎为水', '67': '水山蹇', '68': '水地比',
  '71': '山天大畜', '72': '山泽损', '73': '山火贲', '74': '山雷颐',
  '75': '山风蛊', '76': '山水蒙', '77': '艮为山', '78': '山地剥',
  '81': '地天泰', '82': '地泽临', '83': '地火明夷', '84': '地雷复',
  '85': '地风升', '86': '地水师', '87': '地山谦', '88': '坤为地',
}

function findTrigramByBits(bits: [number, number, number]): TrigramInfo {
  const found = Object.values(TRIGRAMS).find(
    (t) => t.bits[0] === bits[0] && t.bits[1] === bits[1] && t.bits[2] === bits[2]
  )
  return found ?? TRIGRAMS[8]
}

function reduceToBaguaDigit(value: number, isYangMaleOrYinFemale: boolean, isHeaven: boolean): number {
  let v = value
  if (v === 0) return 8
  // 取个位，逢十取十位
  let digit = v % 10 === 0 ? Math.floor(v / 10) : v % 10
  if (digit > 8) digit = ((digit - 1) % 8) + 1
  if (digit === 0) digit = 8
  // 五数寄宫：阳男阴女天数寄艮(7)地数寄坤(8)，阴男阳女天数寄坤(8)地数寄艮(7)
  if (digit === 5) {
    if (isYangMaleOrYinFemale) {
      return isHeaven ? 7 : 8
    }
    return isHeaven ? 8 : 7
  }
  return digit
}

function toOctalDigit(n: number): number {
  const mod = ((n % 8) + 8) % 8
  return mod === 0 ? 8 : mod
}

export interface ShaoziCalculation {
  pillars: [string, string, string, string]
  lunarText: string
  zodiac: string
  sex: '男' | '女'
  isYangYear: boolean
  heavenSum: number
  earthSum: number
  heavenRemainder: number
  earthRemainder: number
  preHeaven: {
    upper: TrigramInfo
    lower: TrigramInfo
    name: string
  }
  postHeaven: {
    upper: TrigramInfo
    lower: TrigramInfo
    name: string
  }
  yuanTangYao: number // 元堂动爻 1..6
  primaryCode: string // 四位八进制本命条文密码（无0与9）
  fortuneCode: string // 四位八进制运限条文密码（无0与9）
  pillarBreakdown: Array<{
    label: string
    ganzhi: string
    stemNum: number
    branchNums: [number, number]
  }>
}

export interface LocalDateTimeParts {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

/**
 * 直接解析本地日期时间字符串（YYYY-MM-DD[T ]HH:mm(:ss)?），
 * 避免 `new Date()` 在夏令时（DST）切换日被浏览器时区静默改写小时。
 */
export function parseLocalDateTimeParts(value: string): LocalDateTimeParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim())
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const hour = Number(match[4])
  const minute = Number(match[5])
  const second = match[6] ? Number(match[6]) : 0

  if (month < 1 || month > 12 || hour > 23 || minute > 59 || second > 59) return null
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  if (day < 1 || day > daysInMonth) return null

  return { year, month, day, hour, minute, second }
}

/**
 * 基于《河洛理数》干支配数、天地数、前后天命卦与元堂动爻规则，
 * 推演确定性的四位八进制卦数密码（每位 1..8，不含 0 与 9），供 AI 结合传统易理进行解盘。
 * 注：本算法不内置版权原书条文库，密码为河洛卦数推演标识。
 */
export function calculateShaozi(birthdayStr: string, sex: '男' | '女'): ShaoziCalculation | null {
  const parts = parseLocalDateTimeParts(birthdayStr)
  if (!parts) return null

  const solar = Solar.fromYmdHms(
    parts.year,
    parts.month,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second
  )
  const lunar = solar.getLunar()
  const eightChar = lunar.getEightChar()

  const pillars: [string, string, string, string] = [
    eightChar.getYear(),
    eightChar.getMonth(),
    eightChar.getDay(),
    eightChar.getTime(),
  ]
  const labels = ['年柱', '月柱', '日柱', '时柱']

  let heavenSum = 0
  let earthSum = 0

  const pillarBreakdown = pillars.map((gz, idx) => {
    const stem = gz.slice(0, 1)
    const branch = gz.slice(1, 2)
    const stemNum = STEM_NUMBER[stem] ?? 5
    const branchNums: [number, number] = BRANCH_NUMBERS[branch] ?? [5, 10]

    for (const num of [stemNum, branchNums[0], branchNums[1]]) {
      if (num % 2 === 1) {
        heavenSum += num
      } else {
        earthSum += num
      }
    }

    return {
      label: labels[idx],
      ganzhi: gz,
      stemNum,
      branchNums,
    }
  })

  // 天数以 25 为基，地数以 30 为基
  let heavenRemainder = heavenSum
  while (heavenRemainder > 25) heavenRemainder -= 25
  let earthRemainder = earthSum
  while (earthRemainder > 30) earthRemainder -= 30

  const yearStem = pillars[0].slice(0, 1)
  const isYangYear = YANG_STEMS.has(yearStem)
  const isYangMaleOrYinFemale = (isYangYear && sex === '男') || (!isYangYear && sex === '女')

  const heavenGuaNum = reduceToBaguaDigit(heavenRemainder, isYangMaleOrYinFemale, true)
  const earthGuaNum = reduceToBaguaDigit(earthRemainder, isYangMaleOrYinFemale, false)

  // 阳男阴女天数在上、地数在下；阴男阳女地数在上、天数在下
  const preUpperNum = isYangMaleOrYinFemale ? heavenGuaNum : earthGuaNum
  const preLowerNum = isYangMaleOrYinFemale ? earthGuaNum : heavenGuaNum

  const preUpper = TRIGRAMS[preUpperNum]
  const preLower = TRIGRAMS[preLowerNum]
  const preName = HEXAGRAM_NAMES[`${preUpper.num}${preLower.num}`] ?? `${preUpper.name}${preLower.name}`

  // 元堂动爻（1..6）
  const yuanTangYao = ((heavenSum + earthSum + parts.hour) % 6) + 1

  // 后天命卦：元堂动爻阴阳互变 + 上下卦互易
  const allBits: number[] = [...preLower.bits, ...preUpper.bits]
  allBits[yuanTangYao - 1] = allBits[yuanTangYao - 1] === 1 ? 0 : 1
  const postUpper = findTrigramByBits([allBits[0], allBits[1], allBits[2]])
  const postLower = findTrigramByBits([allBits[3], allBits[4], allBits[5]])
  const postName = HEXAGRAM_NAMES[`${postUpper.num}${postLower.num}`] ?? `${postUpper.name}${postLower.name}`

  // 四位八进制条文密码（每位 1..8，不含 0 与 9）
  const d1 = toOctalDigit(preUpper.num + (isYangMaleOrYinFemale ? 0 : 1))
  const d2 = toOctalDigit(preLower.num)
  const d3 = toOctalDigit(heavenRemainder + yuanTangYao)
  const d4 = toOctalDigit(earthRemainder + pillarBreakdown[3].stemNum)
  const primaryCode = `${d1}${d2}${d3}${d4}`

  const f1 = toOctalDigit(postUpper.num)
  const f2 = toOctalDigit(postLower.num)
  const f3 = toOctalDigit(heavenSum + pillarBreakdown[2].stemNum)
  const f4 = toOctalDigit(earthSum + yuanTangYao)
  const fortuneCode = `${f1}${f2}${f3}${f4}`

  return {
    pillars,
    lunarText: lunar.toFullString(),
    zodiac: lunar.getYearShengXiao(),
    sex,
    isYangYear,
    heavenSum,
    earthSum,
    heavenRemainder,
    earthRemainder,
    preHeaven: { upper: preUpper, lower: preLower, name: preName },
    postHeaven: { upper: postUpper, lower: postLower, name: postName },
    yuanTangYao,
    primaryCode,
    fortuneCode,
    pillarBreakdown,
  }
}

export function formatShaoziSummary(calc: ShaoziCalculation, birthdayFormatted: string): string {
  const breakdownText = calc.pillarBreakdown
    .map((p) => `${p.label}${p.ganzhi}（天干${p.stemNum}，地支${p.branchNums[0]}/${p.branchNums[1]}）`)
    .join('；')

  return [
    `性别：${calc.sex}（${calc.isYangYear ? '阳年' : '阴年'}）`,
    `公历出生时间：${birthdayFormatted}`,
    `四柱八字：${calc.pillars.join(' ')}（生肖：${calc.zodiac}）`,
    `河洛配数明细：${breakdownText}`,
    `天地数演算：天数总和 ${calc.heavenSum}（去25余 ${calc.heavenRemainder}）；地数总和 ${calc.earthSum}（去30余 ${calc.earthRemainder}）`,
    `先天命卦：${calc.preHeaven.name}（上${calc.preHeaven.upper.name}${calc.preHeaven.upper.symbol} 下${calc.preHeaven.lower.name}${calc.preHeaven.lower.symbol}），元堂在第 ${calc.yuanTangYao} 爻`,
    `后天命卦：${calc.postHeaven.name}（上${calc.postHeaven.upper.name}${calc.postHeaven.upper.symbol} 下${calc.postHeaven.lower.name}${calc.postHeaven.lower.symbol}）`,
    `四位八进制条文密码：本命密码 ${calc.primaryCode}｜运限密码 ${calc.fortuneCode}`,
  ].join('\n')
}
