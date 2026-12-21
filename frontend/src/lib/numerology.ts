export interface NumerologyLine {
  id: string
  digits: number[]
  name: string
  type: 'main' | 'minor'
  meaning: string
}

export interface NumerologyProfile {
  birthday: string
  lifePathNumber: number // 1-9 or 11, 22, 33
  baseLifePath: number // 1-9
  isMasterNumber: boolean
  talentDigits: [number, number] // 天赋数（如 29 -> [2, 9]）
  birthdayNumber: number // 生日数 1-9
  personalYearNumber: number // 当前流年数 1-9
  currentYear: number
  counts: Record<number, number> // 1..9 出现次数（含出生数字+天赋数+主命数）
  birthOnlyCounts: Record<number, number> // 仅出生年月日 8 位数字频次
  missingDigits: number[]
  activeLines: NumerologyLine[]
  archetype: {
    title: string
    keywords: string
    element: string
  }
}

const ARCHETYPES: Record<number, { title: string; keywords: string; element: string }> = {
  1: { title: '开创者 · 独立先锋', keywords: '领导力、独创、行动力、自我突破', element: '火' },
  2: { title: '协调者 · 共情使者', keywords: '合作、直觉、细腻感知、平衡关系', element: '水' },
  3: { title: '表达者 · 创意星火', keywords: '沟通、艺术审美、乐观表达、社交感染力', element: '火' },
  4: { title: '建构者 · 秩序基石', keywords: '稳健务实、系统规划、安全感、执行力', element: '土' },
  5: { title: '探索者 · 自由之风', keywords: '变化、冒险、适应力、多元体验', element: '风' },
  6: { title: '守护者 · 爱与责任', keywords: '关怀、审美疗愈、家庭责任、完美主义', element: '土' },
  7: { title: '真理者 · 深度智者', keywords: '分析洞察、独立思考、哲学精神、直觉求真', element: '水' },
  8: { title: '掌舵者 · 丰盛显化', keywords: '商业格局、资源整合、魄力、物质成就', element: '土' },
  9: { title: '大爱者 · 理想人道', keywords: '包容格局、奉献智慧、艺术灵性、收官圆满', element: '火' },
  11: { title: '大师数 11 · 灵感启蒙者', keywords: '高度直觉、愿景感召、双倍独立与共情张力', element: '光' },
  22: { title: '大师数 22 · 蓝图建筑师', keywords: '宏大落地能力、将理想转化为现实结构', element: '土/光' },
  33: { title: '大师数 33 · 疗愈导师', keywords: '无私大爱、高维表达、以温暖启发众人', element: '火/光' },
}

const ALL_LINES: NumerologyLine[] = [
  // 8 条主连线
  { id: '1-2-3', digits: [1, 2, 3], name: '艺术表达线', type: 'main', meaning: '直觉敏锐、审美出众，擅长创意与独立表达' },
  { id: '4-5-6', digits: [4, 5, 6], name: '组织完美线', type: 'main', meaning: '注重秩序与品质，兼具执行力与责任担当' },
  { id: '7-8-9', digits: [7, 8, 9], name: '权力贵人线', type: 'main', meaning: '自带气场与人脉助力，擅长资源整合与统筹' },
  { id: '1-4-7', digits: [1, 4, 7], name: '物质务实线', type: 'main', meaning: '脚踏实地、重实效与逻辑，理财与抗压能力强' },
  { id: '2-5-8', digits: [2, 5, 8], name: '感情沟通线', type: 'main', meaning: '重情重义、表达真挚，感染力与人际温度强' },
  { id: '3-6-9', digits: [3, 6, 9], name: '智慧创意线', type: 'main', meaning: '思维敏捷、点子丰富，富有理想与人文关怀' },
  { id: '1-5-9', digits: [1, 5, 9], name: '事业成功线', type: 'main', meaning: '目标感强、意志坚定，拼搏精神与开创力突出' },
  { id: '3-5-7', digits: [3, 5, 7], name: '人缘直觉线', type: 'main', meaning: '真挚好相处、第六感敏锐，易获朋友与贵人青睐' },
  // 4 条小连线
  { id: '2-4', digits: [2, 4], name: '灵巧变通线', type: 'minor', meaning: '细腻务实，善于在规则中灵活协调' },
  { id: '2-6', digits: [2, 6], name: '和平互助线', type: 'minor', meaning: '温和体贴，重视家庭与团队和谐' },
  { id: '4-8', digits: [4, 8], name: '稳健财富线', type: 'minor', meaning: '踏实积累，具备稳步壮大事业与资产的潜力' },
  { id: '6-8', digits: [6, 8], name: '诚恳担当线', type: 'minor', meaning: '讲信用、重承诺，容易赢得长期信任' },
]

function sumDigits(n: number): number {
  return String(Math.abs(n))
    .split('')
    .reduce((acc, ch) => acc + Number(ch), 0)
}

function reduceToSingle(n: number): number {
  let cur = n
  while (cur > 9) {
    cur = sumDigits(cur)
  }
  return cur
}

export function calculateNumerology(dateStr: string): NumerologyProfile | null {
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null
  }

  const rawDigits = `${match[1]}${match[2]}${match[3]}`.split('').map(Number)
  const total = rawDigits.reduce((a, b) => a + b, 0)

  // 天赋数为两位总和（若本身 < 10 则十位为 0）
  const talentTens = Math.floor(total / 10)
  const talentOnes = total % 10
  const talentDigits: [number, number] = [talentTens, talentOnes]

  // 主命数：保留大师数 11 / 22 / 33
  let cur = total
  while (cur > 9 && cur !== 11 && cur !== 22 && cur !== 33) {
    cur = sumDigits(cur)
  }
  const lifePathNumber = cur
  const isMasterNumber = cur === 11 || cur === 22 || cur === 33
  const baseLifePath = reduceToSingle(cur)

  const birthdayNumber = reduceToSingle(day)

  const currentYear = new Date().getFullYear()
  const personalYearNumber = reduceToSingle(
    sumDigits(currentYear) + sumDigits(month) + sumDigits(day)
  )

  const birthOnlyCounts: Record<number, number> = {
    1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0,
  }
  for (const d of rawDigits) {
    if (d >= 1 && d <= 9) birthOnlyCounts[d] += 1
  }

  // 综合九宫格频次（出生数字 + 天赋数 + 基础主命数，符合主流中文灵数九宫格标准）
  const counts: Record<number, number> = { ...birthOnlyCounts }
  if (talentTens >= 1 && talentTens <= 9) counts[talentTens] += 1
  if (talentOnes >= 1 && talentOnes <= 9) counts[talentOnes] += 1
  counts[baseLifePath] += 1

  const missingDigits = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => counts[d] === 0)
  const activeLines = ALL_LINES.filter((line) => line.digits.every((d) => counts[d] > 0))

  return {
    birthday: `${match[1]}-${match[2]}-${match[3]}`,
    lifePathNumber,
    baseLifePath,
    isMasterNumber,
    talentDigits,
    birthdayNumber,
    personalYearNumber,
    currentYear,
    counts,
    birthOnlyCounts,
    missingDigits,
    activeLines,
    archetype: ARCHETYPES[lifePathNumber] ?? ARCHETYPES[baseLifePath],
  }
}

export function formatNumerologySummary(profile: NumerologyProfile): string {
  const countsText = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    .map((d) => `${d}(${profile.counts[d]}圈)`)
    .join(' · ')
  const linesText =
    profile.activeLines.length > 0
      ? profile.activeLines.map((l) => `${l.digits.join('-')} ${l.name}（${l.meaning}）`).join('；')
      : '无完整连线（能量分散而灵活）'
  const missingText =
    profile.missingDigits.length > 0 ? profile.missingDigits.join('、') : '无空缺（1–9 全齐）'

  return [
    `公历生日：${profile.birthday}`,
    `主命数：${profile.lifePathNumber}${profile.isMasterNumber ? `（大师数，基础数为 ${profile.baseLifePath}）` : ''} — ${profile.archetype.title}（${profile.archetype.keywords}）`,
    `天赋数：${profile.talentDigits[0]} 与 ${profile.talentDigits[1]}`,
    `生日数：${profile.birthdayNumber}`,
    `${profile.currentYear} 年流年数：${profile.personalYearNumber}`,
    `九宫格数字分布：${countsText}`,
    `已形成连线：${linesText}`,
    `空缺数字：${missingText}`,
  ].join('\n')
}
