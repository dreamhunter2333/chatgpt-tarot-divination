const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const
type Stem = (typeof STEMS)[number]

const STEM_ELEMENT: Record<Stem, '木' | '火' | '土' | '金' | '水'> = {
  甲: '木',
  乙: '木',
  丙: '火',
  丁: '火',
  戊: '土',
  己: '土',
  庚: '金',
  辛: '金',
  壬: '水',
  癸: '水',
}

const STEM_YANG: Record<Stem, boolean> = {
  甲: true,
  乙: false,
  丙: true,
  丁: false,
  戊: true,
  己: false,
  庚: true,
  辛: false,
  壬: true,
  癸: false,
}

const GENERATES: Record<'木' | '火' | '土' | '金' | '水', '木' | '火' | '土' | '金' | '水'> = {
  木: '火',
  火: '土',
  土: '金',
  金: '水',
  水: '木',
}

const CONTROLS: Record<'木' | '火' | '土' | '金' | '水', '木' | '火' | '土' | '金' | '水'> = {
  木: '土',
  土: '水',
  水: '火',
  火: '金',
  金: '木',
}

const TEN_GOD_HINT: Record<string, string> = {
  比肩: '同频稳进，宜独立推进核心事项，合作宜明晰边界',
  劫财: '人气活跃，防冲动消费或盲目跟风，宜主动破冰',
  食神: '灵感与口福俱佳，宜创作表达、放松身心与温和沟通',
  伤官: '思维敏锐敢突破，注意措辞柔和，适合解决棘手难题',
  正财: '务实生财，宜梳理账目、脚踏实地交付成果',
  偏财: '机会灵动，宜拓展人脉、捕捉跨界信息与副业灵感',
  正官: '秩序感强，宜对接上级、履约签约与推进正轨计划',
  七杀: '魄力与压力并存，宜迎难而上，以果断行动化解焦虑',
  正印: '贵人助力与学习运佳，宜复盘沉淀、请教前辈与休整',
  偏印: '直觉与洞察力敏锐，宜深度独处、研究新领域与另辟蹊径',
}

/**
 * 零依赖纯公式计算公历日期的日干（锚点：1900-01-01 为甲戌日，干支索引 10，天干索引 0）
 */
export function getDayStemFromDate(dateStr: string): Stem | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim())
  if (!m) return null
  const y = Number(m[1])
  const mo = Number(m[2])
  const d = Number(m[3])
  if (mo < 1 || mo > 12) return null
  const daysInMonth = new Date(Date.UTC(y, mo, 0)).getUTCDate()
  if (d < 1 || d > daysInMonth) return null
  const anchorUtc = Date.UTC(1900, 0, 1)
  const targetUtc = Date.UTC(y, mo - 1, d)
  const diffDays = Math.round((targetUtc - anchorUtc) / 86400000)
  const stemIdx = ((diffDays % 10) + 10) % 10
  return STEMS[stemIdx]
}

export interface DailyPersonalInsight {
  natalStem: Stem
  natalElement: string
  todayStem: Stem
  todayElement: string
  tenGod: string
  hint: string
}

export function getDailyPersonalInsight(
  birthDateStr: string,
  todayPillars: string
): DailyPersonalInsight | null {
  const natalStem = getDayStemFromDate(birthDateStr)
  // todayPillars 形如 "丙午年 · 庚子月 · 癸酉日"
  const dayMatch = /([甲乙丙丁戊己庚辛壬癸])[子丑寅卯辰巳午未申酉戌亥]日/.exec(todayPillars)
  if (!natalStem || !dayMatch) return null
  const todayStem = dayMatch[1] as Stem

  const meEl = STEM_ELEMENT[natalStem]
  const dayEl = STEM_ELEMENT[todayStem]
  const samePolarity = STEM_YANG[natalStem] === STEM_YANG[todayStem]

  let tenGod = '比肩'
  if (meEl === dayEl) {
    tenGod = samePolarity ? '比肩' : '劫财'
  } else if (GENERATES[meEl] === dayEl) {
    tenGod = samePolarity ? '食神' : '伤官'
  } else if (CONTROLS[meEl] === dayEl) {
    tenGod = samePolarity ? '偏财' : '正财'
  } else if (CONTROLS[dayEl] === meEl) {
    tenGod = samePolarity ? '七杀' : '正官'
  } else if (GENERATES[dayEl] === meEl) {
    tenGod = samePolarity ? '偏印' : '正印'
  }

  return {
    natalStem,
    natalElement: meEl,
    todayStem,
    todayElement: dayEl,
    tenGod,
    hint: TEN_GOD_HINT[tenGod] || '',
  }
}
