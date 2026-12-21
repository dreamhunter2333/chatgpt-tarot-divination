export type LenormandPolarity = '吉' | '平' | '慎'

export interface LenormandCardDef {
  number: number
  name: string
  englishName: string
  symbol: string
  playingCard: string
  polarity: LenormandPolarity
  keywords: string
}

export interface DrawnLenormandCard {
  position: string
  positionHint: string
  card: LenormandCardDef
}

export interface LenormandSpread {
  id: string
  name: string
  description: string
  layout: 'row' | 'cross' | 'grid3x3'
  positions: Array<{ name: string; hint: string }>
}

export const LENORMAND_SPREADS: LenormandSpread[] = [
  {
    id: 'three_line',
    name: '三张直断链',
    description: '雷诺曼最经典三牌连读，直白揭示事件的起因、核心与结果',
    layout: 'row',
    positions: [
      { name: '起始 / 起因', hint: '事情的来由与触发点' },
      { name: '核心 / 现状', hint: '整件事的焦点人物或关键事件' },
      { name: '走向 / 结果', hint: '短期内最可能落地的发展结果' },
    ],
  },
  {
    id: 'five_cross',
    name: '五张十字发展阵',
    description: '围绕中心主题展开上下左右联动，清晰看透阻力与助力',
    layout: 'cross',
    positions: [
      { name: '中心主题', hint: '当前事件的核心本质' },
      { name: '过往影响', hint: '推动现状形成的前因' },
      { name: '未来趋势', hint: '接下来将要发生的变化' },
      { name: '外在环境 / 助力', hint: '显性条件或可借助的力量' },
      { name: '潜在根基 / 提醒', hint: '不易察觉的底层因素或隐患' },
    ],
  },
  {
    id: 'nine_box',
    name: '九宫格全景阵',
    description: '3×3 九张牌立体连读，横看时间、竖看层次、中心定调',
    layout: 'grid3x3',
    positions: [
      { name: '过去 · 想法', hint: '前期念头与动机' },
      { name: '现在 · 显象', hint: '当下表面可见的局势' },
      { name: '未来 · 趋势', hint: '即将浮现的明面动向' },
      { name: '过去 · 经历', hint: '已经发生的关键事件' },
      { name: '核心焦点', hint: '九宫中心，统领全局的主题' },
      { name: '未来 · 落地', hint: '事情收敛后的现实结果' },
      { name: '过去 · 根源', hint: '深层背景与未解基础' },
      { name: '现在 · 潜在', hint: '台面下的真实心态或暗流' },
      { name: '未来 · 暗线', hint: '后续长尾影响与隐藏提示' },
    ],
  },
]

export const LENORMAND_DECK: LenormandCardDef[] = [
  { number: 1, name: '骑士', englishName: 'Rider', symbol: '🏇', playingCard: '♥9', polarity: '吉', keywords: '好消息、访客、快速推进、新动向' },
  { number: 2, name: '四叶草', englishName: 'Clover', symbol: '🍀', playingCard: '♦6', polarity: '吉', keywords: '小幸运、意外转机、轻松把握短机遇' },
  { number: 3, name: '船', englishName: 'Ship', symbol: '⛵', playingCard: '♠10', polarity: '吉', keywords: '出行、远方、贸易合作、离开旧境' },
  { number: 4, name: '房子', englishName: 'House', symbol: '🏠', playingCard: '♥K', polarity: '吉', keywords: '家庭、稳定居所、安全感、内部事务' },
  { number: 5, name: '树', englishName: 'Tree', symbol: '🌳', playingCard: '♥7', polarity: '平', keywords: '健康、长期成长、耐心扎根、家族渊源' },
  { number: 6, name: '云', englishName: 'Clouds', symbol: '☁️', playingCard: '♣K', polarity: '慎', keywords: '迷茫不清、信息混乱、短暂疑虑与误会' },
  { number: 7, name: '蛇', englishName: 'Snake', symbol: '🐍', playingCard: '♣Q', polarity: '慎', keywords: '迂回复杂、竞争对手、诱惑或需防绕弯路' },
  { number: 8, name: '棺材', englishName: 'Coffin', symbol: '⚱️', playingCard: '♦9', polarity: '慎', keywords: '结束、停滞、彻底翻篇、旧阶段收尾' },
  { number: 9, name: '花束', englishName: 'Bouquet', symbol: '💐', playingCard: '♠Q', polarity: '吉', keywords: '礼物、赞赏、社交愉悦、惊喜邀约' },
  { number: 10, name: '镰刀', englishName: 'Scythe', symbol: '🌾', playingCard: '♦J', polarity: '慎', keywords: '果断切割、突发决定、收获或迅速了断' },
  { number: 11, name: '鞭子', englishName: 'Whip', symbol: '⚡', playingCard: '♣J', polarity: '慎', keywords: '反复争执、摩擦内耗、高强度磨合' },
  { number: 12, name: '鸟', englishName: 'Birds', symbol: '🕊️', playingCard: '♦7', polarity: '平', keywords: '沟通交谈、电话消息、轻微焦虑与讨论' },
  { number: 13, name: '小孩', englishName: 'Child', symbol: '🌱', playingCard: '♠J', polarity: '吉', keywords: '新开始、单纯初心、小规模尝试、年轻气息' },
  { number: 14, name: '狐狸', englishName: 'Fox', symbol: '🦊', playingCard: '♣9', polarity: '慎', keywords: '职场策略、谨慎精明、核查真伪、自我保护' },
  { number: 15, name: '熊', englishName: 'Bear', symbol: '🐻', playingCard: '♣10', polarity: '吉', keywords: '实力权威、财务资源、靠山上司、稳重守护' },
  { number: 16, name: '星星', englishName: 'Stars', symbol: '✨', playingCard: '♥6', polarity: '吉', keywords: '清晰愿景、梦想成真、灵感指引、好口碑' },
  { number: 17, name: '鹳', englishName: 'Stork', symbol: '🦩', playingCard: '♥Q', polarity: '吉', keywords: '积极变动、搬迁升级、新阶段过渡' },
  { number: 18, name: '狗', englishName: 'Dog', symbol: '🐕', playingCard: '♥10', polarity: '吉', keywords: '忠诚伙伴、可靠朋友、长期信任与支持' },
  { number: 19, name: '塔', englishName: 'Tower', symbol: '🏰', playingCard: '♠6', polarity: '平', keywords: '机构体制、独立边界、长远视野、官方事务' },
  { number: 20, name: '花园', englishName: 'Garden', symbol: '🌺', playingCard: '♠8', polarity: '吉', keywords: '社交圈、公开场合、活动聚会、人脉拓展' },
  { number: 21, name: '山', englishName: 'Mountain', symbol: '⛰️', playingCard: '♣8', polarity: '慎', keywords: '现实阻碍、延迟卡顿、需要耐心翻越的坎' },
  { number: 22, name: '十字路口', englishName: 'Crossroads', symbol: '🧭', playingCard: '♦Q', polarity: '平', keywords: '重要抉择、多条出路、需要权衡取舍' },
  { number: 23, name: '老鼠', englishName: 'Mice', symbol: '⏳', playingCard: '♣7', polarity: '慎', keywords: '细节消耗、焦虑漏损、需及时止损减负' },
  { number: 24, name: '心', englishName: 'Heart', symbol: '❤️', playingCard: '♥J', polarity: '吉', keywords: '真挚热爱、情感共鸣、善意与投入' },
  { number: 25, name: '戒指', englishName: 'Ring', symbol: '💍', playingCard: '♣A', polarity: '吉', keywords: '契约协议、长期承诺、稳定合作与循环' },
  { number: 26, name: '书', englishName: 'Book', symbol: '📖', playingCard: '♦10', polarity: '平', keywords: '未知信息、学习进修、尚未公开的秘密' },
  { number: 27, name: '信', englishName: 'Letter', symbol: '✉️', playingCard: '♠7', polarity: '平', keywords: '书面文件、合同邮件、正式通知与资讯' },
  { number: 28, name: '绅士', englishName: 'Man', symbol: '♟️', playingCard: '♥A', polarity: '平', keywords: '关键男性人物、理性主导或主动推进的一方' },
  { number: 29, name: '淑女', englishName: 'Woman', symbol: '♕', playingCard: '♠A', polarity: '平', keywords: '关键女性人物、直觉敏锐或细腻协调的一方' },
  { number: 30, name: '百合', englishName: 'Lily', symbol: '⚜️', playingCard: '♠K', polarity: '吉', keywords: '成熟和谐、长辈贵人、长期沉淀后的安宁' },
  { number: 31, name: '太阳', englishName: 'Sun', symbol: '☀️', playingCard: '♦A', polarity: '吉', keywords: '大获成功、豁然开朗、充沛能量与荣耀' },
  { number: 32, name: '月亮', englishName: 'Moon', symbol: '🌙', playingCard: '♥8', polarity: '吉', keywords: '名誉认可、创意灵感、情感深处与吸引力' },
  { number: 33, name: '钥匙', englishName: 'Key', symbol: '🔑', playingCard: '♦8', polarity: '吉', keywords: '关键突破、答案揭晓、必然开启的新门' },
  { number: 34, name: '鱼', englishName: 'Fish', symbol: '🐟', playingCard: '♦K', polarity: '吉', keywords: '现金流、商业机会、自由丰盛与资源流动' },
  { number: 35, name: '锚', englishName: 'Anchor', symbol: '⚓', playingCard: '♠9', polarity: '吉', keywords: '长期稳定、扎根落地、安全可靠的目标达成' },
  { number: 36, name: '十字架', englishName: 'Cross', symbol: '✦', playingCard: '♣6', polarity: '慎', keywords: '重任考验、宿命课题、熬过压力后的升华' },
]

function randomInt(max: number): number {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint32Array(1)
    crypto.getRandomValues(arr)
    return arr[0] % max
  }
  return Math.floor(Math.random() * max)
}

export function drawLenormandSpread(spreadId: string): {
  spread: LenormandSpread
  cards: DrawnLenormandCard[]
} {
  const spread = LENORMAND_SPREADS.find((s) => s.id === spreadId) ?? LENORMAND_SPREADS[0]
  const pool = [...LENORMAND_DECK]

  for (let i = pool.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }

  const cards: DrawnLenormandCard[] = spread.positions.map((pos, idx) => ({
    position: pos.name,
    positionHint: pos.hint,
    card: pool[idx],
  }))

  return { spread, cards }
}

export function getPolarityBadgeClass(polarity: LenormandPolarity): string {
  switch (polarity) {
    case '吉':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
    case '平':
      return 'bg-primary/12 text-primary'
    case '慎':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
  }
}
