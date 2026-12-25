export type MayaColorKey = 'red' | 'white' | 'blue' | 'yellow'

export interface MayaSeal {
  index: number // 0..19 (0=红龙 .. 19=黄太阳)
  code: number // 1..20
  name: string
  englishName: string
  color: MayaColorKey
  colorLabel: string
  direction: string
  action: string
  power: string
  essence: string
  glyph: string
}

export interface MayaTone {
  number: number // 1..13
  name: string
  englishName: string
  power: string
  action: string
  essence: string
}

export const MAYA_SEALS: MayaSeal[] = [
  { index: 0, code: 1, name: '红龙', englishName: 'Red Dragon', color: 'red', colorLabel: '红', direction: '东方 · 启动', action: '滋养', power: '诞生', essence: '存在', glyph: '🐉' },
  { index: 1, code: 2, name: '白风', englishName: 'White Wind', color: 'white', colorLabel: '白', direction: '北方 · 净化', action: '沟通', power: '灵性', essence: '呼吸', glyph: '🌬️' },
  { index: 2, code: 3, name: '蓝夜', englishName: 'Blue Night', color: 'blue', colorLabel: '蓝', direction: '西方 · 蜕变', action: '梦想', power: '丰盛', essence: '直觉', glyph: '🌙' },
  { index: 3, code: 4, name: '黄种子', englishName: 'Yellow Seed', color: 'yellow', colorLabel: '黄', direction: '南方 · 成熟', action: '瞄准', power: '开花', essence: '觉察', glyph: '🌱' },
  { index: 4, code: 5, name: '红蛇', englishName: 'Red Serpent', color: 'red', colorLabel: '红', direction: '东方 · 启动', action: '生存', power: '生命力', essence: '本能', glyph: '🐍' },
  { index: 5, code: 6, name: '白世界桥', englishName: 'White Worldbridger', color: 'white', colorLabel: '白', direction: '北方 · 净化', action: '均衡', power: '连接与断舍离', essence: '机会', glyph: '🌉' },
  { index: 6, code: 7, name: '蓝手', englishName: 'Blue Hand', color: 'blue', colorLabel: '蓝', direction: '西方 · 蜕变', action: '知晓', power: '实现', essence: '疗愈', glyph: '✋' },
  { index: 7, code: 8, name: '黄星星', englishName: 'Yellow Star', color: 'yellow', colorLabel: '黄', direction: '南方 · 成熟', action: '美化', power: '优雅', essence: '艺术', glyph: '⭐' },
  { index: 8, code: 9, name: '红月', englishName: 'Red Moon', color: 'red', colorLabel: '红', direction: '东方 · 启动', action: '净化', power: '宇宙之水', essence: '流动', glyph: '🌊' },
  { index: 9, code: 10, name: '白狗', englishName: 'White Dog', color: 'white', colorLabel: '白', direction: '北方 · 净化', action: '去爱', power: '心', essence: '忠诚', glyph: '🤍' },
  { index: 10, code: 11, name: '蓝猴', englishName: 'Blue Monkey', color: 'blue', colorLabel: '蓝', direction: '西方 · 蜕变', action: '玩耍', power: '魔力', essence: '幽默', glyph: '🎭' },
  { index: 11, code: 12, name: '黄人', englishName: 'Yellow Human', color: 'yellow', colorLabel: '黄', direction: '南方 · 成熟', action: '影响', power: '自由意志', essence: '智慧', glyph: '🧭' },
  { index: 12, code: 13, name: '红天行者', englishName: 'Red Skywalker', color: 'red', colorLabel: '红', direction: '东方 · 启动', action: '探索', power: '空间', essence: '觉醒', glyph: '🪜' },
  { index: 13, code: 14, name: '白巫师', englishName: 'White Wizard', color: 'white', colorLabel: '白', direction: '北方 · 净化', action: '施魔法', power: '永恒', essence: '接受', glyph: '✨' },
  { index: 14, code: 15, name: '蓝鹰', englishName: 'Blue Eagle', color: 'blue', colorLabel: '蓝', direction: '西方 · 蜕变', action: '创造', power: '视野', essence: '心智', glyph: '🦅' },
  { index: 15, code: 16, name: '黄战士', englishName: 'Yellow Warrior', color: 'yellow', colorLabel: '黄', direction: '南方 · 成熟', action: '提问', power: '智能', essence: '无畏', glyph: '🛡️' },
  { index: 16, code: 17, name: '红地球', englishName: 'Red Earth', color: 'red', colorLabel: '红', direction: '东方 · 启动', action: '进化', power: '导航', essence: '共时性', glyph: '🌍' },
  { index: 17, code: 18, name: '白镜', englishName: 'White Mirror', color: 'white', colorLabel: '白', direction: '北方 · 净化', action: '映照', power: '无尽秩序', essence: '真相', glyph: '🪞' },
  { index: 18, code: 19, name: '蓝风暴', englishName: 'Blue Storm', color: 'blue', colorLabel: '蓝', direction: '西方 · 蜕变', action: '催化', power: '自我运生', essence: '能量', glyph: '⚡' },
  { index: 19, code: 20, name: '黄太阳', englishName: 'Yellow Sun', color: 'yellow', colorLabel: '黄', direction: '南方 · 成熟', action: '启迪', power: '宇宙之火', essence: '生命', glyph: '☀️' },
]

export const MAYA_TONES: MayaTone[] = [
  { number: 1, name: '磁性', englishName: 'Magnetic', power: '统一', action: '吸引', essence: '目的' },
  { number: 2, name: '月亮', englishName: 'Lunar', power: '极化', action: '稳定', essence: '挑战' },
  { number: 3, name: '电力', englishName: 'Electric', power: '激活', action: '连接', essence: '服务' },
  { number: 4, name: '自我存在', englishName: 'Self-Existing', power: '定义', action: '衡量', essence: '形式' },
  { number: 5, name: '超频', englishName: 'Overtone', power: '赋予力量', action: '指挥', essence: '放射' },
  { number: 6, name: '韵律', englishName: 'Rhythmic', power: '组织', action: '平衡', essence: '平等' },
  { number: 7, name: '共鸣', englishName: 'Resonant', power: '通道', action: '启发', essence: '调频' },
  { number: 8, name: '银河', englishName: 'Galactic', power: '和谐', action: '塑造', essence: '完整' },
  { number: 9, name: '太阳', englishName: 'Solar', power: '脉冲', action: '实现', essence: '意图' },
  { number: 10, name: '行星', englishName: 'Planetary', power: '完美', action: '显化', essence: '产出' },
  { number: 11, name: '光谱', englishName: 'Spectral', power: '消融', action: '释放', essence: '解放' },
  { number: 12, name: '水晶', englishName: 'Crystal', power: '奉献', action: '普及', essence: '合作' },
  { number: 13, name: '宇宙', englishName: 'Cosmic', power: '安忍', action: '超越', essence: '当下' },
]

export interface MayaKinProfile {
  date: string
  kin: number
  seal: MayaSeal
  tone: MayaTone
  wavespellSeal: MayaSeal
  guideSeal: MayaSeal
  analogSeal: MayaSeal
  antipodeSeal: MayaSeal
  occultSeal: MayaSeal
  occultTone: MayaTone
  fullTitle: string
  summary: string
}

/**
 * 计算 Dreamspell（13月亮历 / 现代玛雅卓尔金历）Kin 编号（1..260）
 * 规则：2 月 29 日不计入 260 日循环（Hunab Ku 闰日，按 2 月 28 日计），每年固定 365 日推进 105 Kin。
 * 锚点：2012-12-21 为 Kin 207（水晶蓝手）；1987-07-26 为 Kin 34（银河白巫师）。
 */
function dayOfNoLeapYear(month: number, day: number): number {
  const monthOffsets = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]
  const clampedDay = month === 2 && day === 29 ? 28 : day
  return monthOffsets[month - 1] + (clampedDay - 1)
}

export function calculateMayaKin(dateStr: string): MayaKinProfile | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim())
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12) return null
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  if (day < 1 || day > daysInMonth) return null

  // 基准：2012-12-21 = Kin 207
  const anchorDays = 2012 * 365 + dayOfNoLeapYear(12, 21)
  const targetDays = year * 365 + dayOfNoLeapYear(month, day)
  const diff = targetDays - anchorDays
  const kin = (((207 - 1 + diff) % 260) + 260) % 260 + 1

  const sealIndex = (kin - 1) % 20
  const toneIndex = (kin - 1) % 13

  const seal = MAYA_SEALS[sealIndex]
  const tone = MAYA_TONES[toneIndex]

  // 波符（Wavespell）：本 13 天周期的第 1 天对应的图腾
  const wavespellStartKin = kin - toneIndex
  const wavespellSeal = MAYA_SEALS[((wavespellStartKin - 1) % 20 + 20) % 20]

  // 指引位（Guide）：同色系，按调性模 5 偏移（0, 12, 4, 16, 8）
  const guideOffsets = [0, 12, 4, 16, 8]
  const guideSeal = MAYA_SEALS[(sealIndex + guideOffsets[toneIndex % 5]) % 20]

  // 支持位（Analog）：两图腾序号和为 19（1-based 和为 19，即 0-based: (17 - idx) mod 20）
  const analogSeal = MAYA_SEALS[((17 - sealIndex) % 20 + 20) % 20]

  // 挑战/拓展位（Antipode）：对宫 +10
  const antipodeSeal = MAYA_SEALS[(sealIndex + 10) % 20]

  // 隐藏推动位（Occult）：Kin 之和为 261
  const occultKin = 261 - kin
  const occultSeal = MAYA_SEALS[(occultKin - 1) % 20]
  const occultTone = MAYA_TONES[(occultKin - 1) % 13]

  const fullTitle = `Kin ${kin} · ${tone.name}的${seal.name}`
  const summary = [
    `出生公历：${dateStr}`,
    `主印记：${fullTitle}（${tone.englishName} ${seal.englishName}）`,
    `色彩家族：${seal.colorLabel}色（${seal.direction}）｜图腾关键词：${seal.action} / ${seal.power} / ${seal.essence}`,
    `银河调性：第 ${tone.number} 调性「${tone.name}」— ${tone.power} / ${tone.action} / ${tone.essence}`,
    `所在波符：${wavespellSeal.name}波符（内在潜意识与人生主课题）`,
    `指引位（上）：${guideSeal.name}（高我与方向指引）`,
    `支持位（右）：${analogSeal.name}（天然盟友与滋养能量）`,
    `挑战位（左）：${antipodeSeal.name}（成长功课与平衡力量）`,
    `隐藏推动位（下）：${occultTone.name}的${occultSeal.name}（意想不到的潜能天赋）`,
  ].join('\n')

  return {
    date: dateStr,
    kin,
    seal,
    tone,
    wavespellSeal,
    guideSeal,
    analogSeal,
    antipodeSeal,
    occultSeal,
    occultTone,
    fullTitle,
    summary,
  }
}

export const MAYA_COLOR_STYLES: Record<
  MayaColorKey,
  { badge: string; ring: string; accent: string }
> = {
  red: {
    badge: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/30',
    ring: '#dc2626',
    accent: 'text-rose-600 dark:text-rose-400',
  },
  white: {
    badge: 'bg-slate-500/12 text-slate-700 dark:text-slate-200 border-slate-400/35',
    ring: '#94a3b8',
    accent: 'text-slate-600 dark:text-slate-300',
  },
  blue: {
    badge: 'bg-blue-500/12 text-blue-700 dark:text-blue-300 border-blue-500/30',
    ring: '#2563eb',
    accent: 'text-blue-600 dark:text-blue-400',
  },
  yellow: {
    badge: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35',
    ring: '#d97706',
    accent: 'text-amber-600 dark:text-amber-400',
  },
}
