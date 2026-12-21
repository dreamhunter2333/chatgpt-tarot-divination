export type CoinFace = 'yang' | 'yin' // yang=字(3), yin=背(2)
export type YaoValue = 6 | 7 | 8 | 9 // 6老阴(动) 7少阳(静) 8少阴(静) 9老阳(动)

export interface YaoToss {
  yaoIndex: number // 0=初爻 ... 5=上爻
  coins: [CoinFace, CoinFace, CoinFace]
  value: YaoValue
  isYang: boolean
  isMoving: boolean
  changedIsYang: boolean
}

export interface TrigramInfo {
  bits: string // 自下而上 3 位，1=阳 0=阴
  name: string
  symbol: string
  element: '金' | '木' | '水' | '火' | '土'
  innerBranches: [string, string, string]
  outerBranches: [string, string, string]
}

export interface HexagramMeta {
  bits: string // 自下而上 6 位
  name: string
  palace: string // 所属八宫名，如 "乾宫"
  palaceElement: '金' | '木' | '水' | '火' | '土'
  shiIndex: number // 0..5
  yingIndex: number // 0..5
}

export interface YaoLineDetail {
  positionLabel: string // 初爻..上爻
  yaoIndex: number
  value: YaoValue
  isYang: boolean
  isMoving: boolean
  changedIsYang: boolean
  branch: string // 纳甲地支
  branchElement: '金' | '木' | '水' | '火' | '土'
  relative: string // 六亲
  changedBranch?: string
  changedRelative?: string
  god: string // 六神
  isShi: boolean
  isYing: boolean
}

export interface LiuyaoChart {
  solarText: string
  lunarText: string
  yearGanZhi: string
  monthGanZhi: string
  dayGanZhi: string
  timeGanZhi: string
  xunKong: string
  baseHexagram: HexagramMeta
  changedHexagram: HexagramMeta | null
  lines: YaoLineDetail[] // 自下而上 0..5
  movingIndices: number[]
}

const TRIGRAMS: Record<string, TrigramInfo> = {
  '111': { bits: '111', name: '乾', symbol: '☰', element: '金', innerBranches: ['子', '寅', '辰'], outerBranches: ['午', '申', '戌'] },
  '000': { bits: '000', name: '坤', symbol: '☷', element: '土', innerBranches: ['未', '巳', '卯'], outerBranches: ['丑', '亥', '酉'] },
  '100': { bits: '100', name: '震', symbol: '☳', element: '木', innerBranches: ['子', '寅', '辰'], outerBranches: ['午', '申', '戌'] },
  '011': { bits: '011', name: '巽', symbol: '☴', element: '木', innerBranches: ['丑', '亥', '酉'], outerBranches: ['未', '巳', '卯'] },
  '010': { bits: '010', name: '坎', symbol: '☵', element: '水', innerBranches: ['寅', '辰', '午'], outerBranches: ['申', '戌', '子'] },
  '101': { bits: '101', name: '离', symbol: '☲', element: '火', innerBranches: ['卯', '丑', '亥'], outerBranches: ['酉', '未', '巳'] },
  '001': { bits: '001', name: '艮', symbol: '☶', element: '土', innerBranches: ['辰', '午', '申'], outerBranches: ['戌', '子', '寅'] },
  '110': { bits: '110', name: '兑', symbol: '☱', element: '金', innerBranches: ['巳', '卯', '丑'], outerBranches: ['亥', '酉', '未'] },
}

const HEXAGRAM_NAMES: Record<string, string> = {
  '111111': '乾为天', '000000': '坤为地', '100010': '水雷屯', '010001': '山水蒙',
  '111010': '水天需', '010111': '天水讼', '010000': '地水师', '000010': '水地比',
  '111011': '风天小畜', '110111': '天泽履', '111000': '地天泰', '000111': '天地否',
  '101111': '天火同人', '111101': '火天大有', '001000': '地山谦', '000100': '雷地豫',
  '100110': '泽雷随', '011001': '山风蛊', '110000': '地泽临', '000011': '风地观',
  '100101': '火雷噬嗑', '101001': '山火贲', '000001': '山地剥', '100000': '地雷复',
  '100111': '天雷无妄', '111001': '山天大畜', '100001': '山雷颐', '011110': '泽风大过',
  '010010': '坎为水', '101101': '离为火', '001110': '泽山咸', '011100': '雷风恒',
  '001111': '天山遁', '111100': '雷天大壮', '000101': '火地晋', '101000': '地火明夷',
  '101011': '风火家人', '110101': '火泽睽', '001010': '水山蹇', '010100': '雷水解',
  '110001': '山泽损', '100011': '风雷益', '111110': '泽天夬', '011111': '天风姤',
  '000110': '泽地萃', '011000': '地风升', '010110': '泽水困', '011010': '水风井',
  '101110': '泽火革', '011101': '火风鼎', '100100': '震为雷', '001001': '艮为山',
  '001011': '风山渐', '110100': '雷泽归妹', '101100': '雷火丰', '001101': '火山旅',
  '011011': '巽为风', '110110': '兑为泽', '010011': '风水涣', '110010': '水泽节',
  '110011': '风泽中孚', '001100': '雷山小过', '101010': '水火既济', '010101': '火水未济',
}

// 京房八宫推演：每个八宫由本宫卦依次变初、二、三、四、五爻，再变四爻(游魂)，再变下三爻(归魂)
const PALACE_ROOTS = ['111', '010', '001', '100', '011', '101', '000', '110'] as const
const PALACE_SHI_POS = [5, 0, 1, 2, 3, 4, 3, 2] as const // 0-indexed (0=初爻, 5=上爻)

function flipBit(bits: string, idx: number): string {
  return bits.slice(0, idx) + (bits[idx] === '1' ? '0' : '1') + bits.slice(idx + 1)
}

const HEXAGRAM_META_MAP: Record<string, HexagramMeta> = (() => {
  const map: Record<string, HexagramMeta> = {}
  for (const root of PALACE_ROOTS) {
    const trigram = TRIGRAMS[root]
    const seq: string[] = []
    let cur = root + root // 0: 本宫
    seq.push(cur)
    cur = flipBit(cur, 0) // 1: 一世
    seq.push(cur)
    cur = flipBit(cur, 1) // 2: 二世
    seq.push(cur)
    cur = flipBit(cur, 2) // 3: 三世
    seq.push(cur)
    cur = flipBit(cur, 3) // 4: 四世
    seq.push(cur)
    cur = flipBit(cur, 4) // 5: 五世
    seq.push(cur)
    cur = flipBit(cur, 3) // 6: 游魂（变回四爻）
    seq.push(cur)
    cur = flipBit(flipBit(flipBit(cur, 0), 1), 2) // 7: 归魂（变下三爻）
    seq.push(cur)

    seq.forEach((bits, step) => {
      const shiIndex = PALACE_SHI_POS[step]
      const yingIndex = (shiIndex + 3) % 6
      map[bits] = {
        bits,
        name: HEXAGRAM_NAMES[bits] ?? bits,
        palace: `${trigram.name}宫`,
        palaceElement: trigram.element,
        shiIndex,
        yingIndex,
      }
    })
  }
  return map
})()

const BRANCH_ELEMENT: Record<string, '金' | '木' | '水' | '火' | '土'> = {
  子: '水', 亥: '水',
  寅: '木', 卯: '木',
  巳: '火', 午: '火',
  申: '金', 酉: '金',
  辰: '土', 戌: '土', 丑: '土', 未: '土',
}

const GENERATES: Record<string, string> = {
  木: '火', 火: '土', 土: '金', 金: '水', 水: '木',
}

const OVERCOMES: Record<string, string> = {
  木: '土', 土: '水', 水: '火', 火: '金', 金: '木',
}

function getRelative(palaceElement: string, branchElement: string): string {
  if (palaceElement === branchElement) return '兄弟'
  if (GENERATES[palaceElement] === branchElement) return '子孙'
  if (OVERCOMES[palaceElement] === branchElement) return '妻财'
  if (OVERCOMES[branchElement] === palaceElement) return '官鬼'
  return '父母'
}

const SIX_GODS = ['青龙', '朱雀', '勾陈', '螣蛇', '白虎', '玄武'] as const

function getSixGodsByDayStem(dayStem: string): string[] {
  let start = 0
  if (dayStem === '甲' || dayStem === '乙') start = 0
  else if (dayStem === '丙' || dayStem === '丁') start = 1
  else if (dayStem === '戊') start = 2
  else if (dayStem === '己') start = 3
  else if (dayStem === '庚' || dayStem === '辛') start = 4
  else if (dayStem === '壬' || dayStem === '癸') start = 5

  return Array.from({ length: 6 }, (_, i) => SIX_GODS[(start + i) % 6])
}

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

function getXunKong(dayGanZhi: string): string {
  const stemIdx = STEMS.indexOf(dayGanZhi[0])
  const branchIdx = BRANCHES.indexOf(dayGanZhi[1])
  if (stemIdx < 0 || branchIdx < 0) return ''
  // 旬首地支 = (branchIdx - stemIdx + 12) % 12，旬空为旬首前两个地支
  const xunStartBranch = (branchIdx - stemIdx + 12) % 12
  const kong1 = BRANCHES[(xunStartBranch + 10) % 12]
  const kong2 = BRANCHES[(xunStartBranch + 11) % 12]
  return `${kong1}${kong2}`
}

function randomBit(): 0 | 1 {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint8Array(1)
    crypto.getRandomValues(arr)
    return (arr[0] & 1) as 0 | 1
  }
  return Math.random() < 0.5 ? 0 : 1
}

export function tossThreeCoins(yaoIndex: number): YaoToss {
  const coins: [CoinFace, CoinFace, CoinFace] = [
    randomBit() ? 'yang' : 'yin',
    randomBit() ? 'yang' : 'yin',
    randomBit() ? 'yang' : 'yin',
  ]
  const sum = coins.reduce<number>((acc, c) => acc + (c === 'yang' ? 3 : 2), 0) as YaoValue
  const isYang = sum === 7 || sum === 9
  const isMoving = sum === 6 || sum === 9
  const changedIsYang = isMoving ? !isYang : isYang
  return { yaoIndex, coins, value: sum, isYang, isMoving, changedIsYang }
}

export function tossFullHexagram(): YaoToss[] {
  return Array.from({ length: 6 }, (_, i) => tossThreeCoins(i))
}

const YAO_POS_LABELS = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'] as const

export async function buildLiuyaoChart(tosses: YaoToss[], date = new Date()): Promise<LiuyaoChart> {
  const { Solar } = await import('lunar-javascript')
  const solar = Solar.fromYmdHms(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds()
  )
  const lunar = solar.getLunar()
  const eightChar = lunar.getEightChar()
  const yearGanZhi = eightChar.getYear()
  const monthGanZhi = eightChar.getMonth()
  const dayGanZhi = eightChar.getDay()
  const timeGanZhi = eightChar.getTime()
  const xunKong = getXunKong(dayGanZhi)

  const baseBits = tosses.map((t) => (t.isYang ? '1' : '0')).join('')
  const changedBits = tosses.map((t) => (t.changedIsYang ? '1' : '0')).join('')
  const movingIndices = tosses.filter((t) => t.isMoving).map((t) => t.yaoIndex)

  const baseHexagram = HEXAGRAM_META_MAP[baseBits]
  const changedHexagram = movingIndices.length > 0 ? HEXAGRAM_META_MAP[changedBits] : null

  const lowerTri = TRIGRAMS[baseBits.slice(0, 3)]
  const upperTri = TRIGRAMS[baseBits.slice(3, 6)]
  const baseBranches = [...lowerTri.innerBranches, ...upperTri.outerBranches]

  const changedLowerTri = TRIGRAMS[changedBits.slice(0, 3)]
  const changedUpperTri = TRIGRAMS[changedBits.slice(3, 6)]
  const changedBranches = [...changedLowerTri.innerBranches, ...changedUpperTri.outerBranches]

  const gods = getSixGodsByDayStem(dayGanZhi[0])

  const lines: YaoLineDetail[] = tosses.map((t, idx) => {
    const branch = baseBranches[idx]
    const branchElement = BRANCH_ELEMENT[branch]
    const relative = getRelative(baseHexagram.palaceElement, branchElement)
    const changedBranch = t.isMoving ? changedBranches[idx] : undefined
    const changedRelative =
      t.isMoving && changedBranch
        ? getRelative(baseHexagram.palaceElement, BRANCH_ELEMENT[changedBranch])
        : undefined

    return {
      positionLabel: YAO_POS_LABELS[idx],
      yaoIndex: idx,
      value: t.value,
      isYang: t.isYang,
      isMoving: t.isMoving,
      changedIsYang: t.changedIsYang,
      branch,
      branchElement,
      relative,
      changedBranch,
      changedRelative,
      god: gods[idx],
      isShi: baseHexagram.shiIndex === idx,
      isYing: baseHexagram.yingIndex === idx,
    }
  })

  const pad = (n: number) => String(n).padStart(2, '0')
  const solarText = `${date.getFullYear()}年${pad(date.getMonth() + 1)}月${pad(date.getDate())}日 ${pad(date.getHours())}:${pad(date.getMinutes())}`
  const lunarText = `${lunar.getYearInGanZhi()}年${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`

  return {
    solarText,
    lunarText,
    yearGanZhi,
    monthGanZhi,
    dayGanZhi,
    timeGanZhi,
    xunKong,
    baseHexagram,
    changedHexagram,
    lines,
    movingIndices,
  }
}

export function getYaoValueLabel(value: YaoValue): string {
  switch (value) {
    case 6:
      return '老阴（动 ×）'
    case 7:
      return '少阳（静）'
    case 8:
      return '少阴（静）'
    case 9:
      return '老阳（动 ○）'
  }
}

export function formatLiuyaoSummary(chart: LiuyaoChart): string {
  const header = [
    `起卦时间：公历 ${chart.solarText}（农历 ${chart.lunarText}）`,
    `干支历盘：${chart.yearGanZhi}年 ${chart.monthGanZhi}月 ${chart.dayGanZhi}日 ${chart.timeGanZhi}时（日空：${chart.xunKong}）`,
    `本卦：${chart.baseHexagram.name}（${chart.baseHexagram.palace} · 五行属${chart.baseHexagram.palaceElement}）`,
    `变卦：${chart.changedHexagram ? `${chart.changedHexagram.name}（${chart.changedHexagram.palace}）` : '无动爻（静卦）'}`,
    '',
    '六爻排盘（自上爻至初爻）：',
  ]

  const rows = [...chart.lines].reverse().map((line) => {
    const yaoMark = line.isYang ? '▅▅▅▅▅' : '▅▅　▅▅'
    const roleMark = line.isShi ? ' [世]' : line.isYing ? ' [应]' : '     '
    const moveMark = line.isMoving
      ? ` ${line.value === 9 ? '○' : '×'} → 变${line.changedIsYang ? '阳' : '阴'} ${line.changedRelative}${line.changedBranch}${BRANCH_ELEMENT[line.changedBranch!]}`
      : ''
    return `${line.positionLabel} | ${line.god} | ${line.relative}${line.branch}${line.branchElement} ${yaoMark}${roleMark}${moveMark}`
  })

  return [...header, ...rows].join('\n')
}
