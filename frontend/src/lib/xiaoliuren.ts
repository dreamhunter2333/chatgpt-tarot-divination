export interface XiaoLiuRenPalace {
  index: number // 0..5
  name: '大安' | '留连' | '速喜' | '赤口' | '小吉' | '空亡'
  element: '木' | '土' | '火' | '金' | '水'
  god: string
  direction: string
  fortune: '大吉' | '中吉' | '平缓' | '阻滞' | '谨慎'
  fingerSlot: string // 掌上位置
  shortVerse: string
  keywords: string
}

export interface XiaoLiuRenResult {
  method: '时间起课' | '报数起课'
  inputLabel: string
  numbers: [number, number, number]
  palaces: [XiaoLiuRenPalace, XiaoLiuRenPalace, XiaoLiuRenPalace] // 初传(月) / 中传(日) / 末传(时)
}

export const XIAOLIUREN_PALACES: XiaoLiuRenPalace[] = [
  {
    index: 0,
    name: '大安',
    element: '木',
    god: '青龙',
    direction: '正东',
    fortune: '大吉',
    fingerSlot: '食指下节',
    shortVerse: '身不动时，五行属木，青龙位东，事事安稳顺遂',
    keywords: '安稳、静守、贵人相助、失物在近处',
  },
  {
    index: 1,
    name: '留连',
    element: '土',
    god: '螣蛇',
    direction: '西南',
    fortune: '阻滞',
    fingerSlot: '食指上节',
    shortVerse: '人未归时，拖延纠缠，宜耐心等待不宜急躁',
    keywords: '延迟、反复、暧昧未明、宜缓不宜急',
  },
  {
    index: 2,
    name: '速喜',
    element: '火',
    god: '朱雀',
    direction: '正南',
    fortune: '大吉',
    fingerSlot: '中指上节',
    shortVerse: '人即至时，喜讯速来，把握良机果断行动',
    keywords: '迅速、好消息、灵感机遇、先快后明',
  },
  {
    index: 3,
    name: '赤口',
    element: '金',
    god: '白虎',
    direction: '正西',
    fortune: '谨慎',
    fingerSlot: '无名指上节',
    shortVerse: '官事凶时，防口舌是非与急躁冲突，谨言慎行',
    keywords: '口舌、争执、惊扰、宜退一步海阔天空',
  },
  {
    index: 4,
    name: '小吉',
    element: '水',
    god: '六合',
    direction: '正北',
    fortune: '中吉',
    fingerSlot: '无名指下节',
    shortVerse: '人来喜时，和合吉利，出行合作与人际皆顺',
    keywords: '和合、顺遂、贵人牵线、小有所成',
  },
  {
    index: 5,
    name: '空亡',
    element: '土',
    god: '勾陈',
    direction: '中宫',
    fortune: '平缓',
    fingerSlot: '中指下节',
    shortVerse: '音信稀时，事多落空或尚在酝酿，宜复盘务实',
    keywords: '落空、虚惊、暂缓投入、宜守不宜攻',
  },
]

const SHICHEN_LABELS = [
  '子时 (23:00-01:00)',
  '丑时 (01:00-03:00)',
  '寅时 (03:00-05:00)',
  '卯时 (05:00-07:00)',
  '辰时 (07:00-09:00)',
  '巳时 (09:00-11:00)',
  '午时 (11:00-13:00)',
  '未时 (13:00-15:00)',
  '申时 (15:00-17:00)',
  '酉时 (17:00-19:00)',
  '戌时 (19:00-21:00)',
  '亥时 (21:00-23:00)',
] as const

export function getShichenIndex(hour: number): number {
  // 23:00-00:59 为子时(1)，01:00-02:59 为丑时(2)...
  return Math.floor(((hour + 1) % 24) / 2) + 1
}

export function calculateXiaoLiuRenByNumbers(
  n1: number,
  n2: number,
  n3: number,
  method: '时间起课' | '报数起课' = '报数起课',
  inputLabel?: string
): XiaoLiuRenResult {
  const safe1 = Math.max(1, Math.floor(Math.abs(n1)))
  const safe2 = Math.max(1, Math.floor(Math.abs(n2)))
  const safe3 = Math.max(1, Math.floor(Math.abs(n3)))

  const idx1 = (safe1 - 1) % 6
  const idx2 = (idx1 + safe2 - 1) % 6
  const idx3 = (idx2 + safe3 - 1) % 6

  return {
    method,
    inputLabel: inputLabel ?? `起课三数：${safe1} · ${safe2} · ${safe3}`,
    numbers: [safe1, safe2, safe3],
    palaces: [
      XIAOLIUREN_PALACES[idx1],
      XIAOLIUREN_PALACES[idx2],
      XIAOLIUREN_PALACES[idx3],
    ],
  }
}

export async function calculateXiaoLiuRenByDate(date = new Date()): Promise<XiaoLiuRenResult> {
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
  const lunarMonth = Math.abs(lunar.getMonth())
  const lunarDay = lunar.getDay()
  const shichen = getShichenIndex(date.getHours())
  const label = `农历${lunar.getMonthInChinese()}月${lunar.getDayInChinese()} · ${SHICHEN_LABELS[shichen - 1]}（数：${lunarMonth}/${lunarDay}/${shichen}）`

  return calculateXiaoLiuRenByNumbers(lunarMonth, lunarDay, shichen, '时间起课', label)
}

export function formatXiaoLiuRenSummary(result: XiaoLiuRenResult): string {
  const [p1, p2, p3] = result.palaces
  return [
    `起课依据：${result.inputLabel}`,
    `初传（月宫 · 起因）：${p1.name}（五行属${p1.element} · ${p1.god} · ${p1.direction} · ${p1.fortune}）— ${p1.keywords}`,
    `中传（日宫 · 过程）：${p2.name}（五行属${p2.element} · ${p2.god} · ${p2.direction} · ${p2.fortune}）— ${p2.keywords}`,
    `末传（时宫 · 结果）：${p3.name}（五行属${p3.element} · ${p3.god} · ${p3.direction} · ${p3.fortune}）— ${p3.keywords}`,
    `三宫脉络：${p1.name} → ${p2.name} → ${p3.name}`,
  ].join('\n')
}
