export type TarotArcana = 'major' | 'minor'
export type TarotSuit = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles'

export interface TarotCardDef {
  id: string
  name: string
  englishName: string
  arcana: TarotArcana
  suit: TarotSuit
  numeral: string
  element: '风' | '火' | '水' | '土' | '灵'
  uprightKeywords: string
  reversedKeywords: string
}

export interface DrawnTarotCard {
  position: string
  positionHint: string
  card: TarotCardDef
  reversed: boolean
}

export interface TarotSpread {
  id: string
  name: string
  description: string
  positions: Array<{ name: string; hint: string }>
}

export const TAROT_SPREADS: TarotSpread[] = [
  {
    id: 'three_time',
    name: '圣三角 · 时间之流',
    description: '经典三张牌阵，洞悉事情的来龙去脉与发展趋势',
    positions: [
      { name: '过去', hint: '事件的根源与前期积累' },
      { name: '现在', hint: '当下的核心状态与课题' },
      { name: '未来', hint: '顺势发展的可能走向' },
    ],
  },
  {
    id: 'single',
    name: '单张每日指引',
    description: '聚焦当下最核心的能量与一语点破的启示',
    positions: [
      { name: '核心指引', hint: '此刻最需要看见的关键讯息' },
    ],
  },
  {
    id: 'love',
    name: '情感关系三牌阵',
    description: '剖析双方心境与感情联结的下一步走向',
    positions: [
      { name: '你的状态', hint: '你在这段关系中的真实感受与期待' },
      { name: '对方状态', hint: '对方的立场、顾虑与潜意识态度' },
      { name: '关系走向', hint: '两人互动的核心课题与发展趋势' },
    ],
  },
  {
    id: 'choice',
    name: '二选一抉择阵',
    description: '面临两个方向犹豫不决时，对比各自的发展与结果',
    positions: [
      { name: '当前处境', hint: '你做出选择前的内在状态' },
      { name: '选择 A · 过程', hint: '走方向 A 将经历的挑战与体验' },
      { name: '选择 A · 结果', hint: '走方向 A 的阶段性落点' },
      { name: '选择 B · 过程', hint: '走方向 B 将经历的挑战与体验' },
      { name: '选择 B · 结果', hint: '走方向 B 的阶段性落点' },
    ],
  },
]

const MAJOR_ARCANA: TarotCardDef[] = [
  { id: 'm00', name: '愚者', englishName: 'The Fool', arcana: 'major', suit: 'major', numeral: '0', element: '风', uprightKeywords: '新起点、自由、纯真、无畏冒险', reversedKeywords: '鲁莽、犹豫不决、忽视风险' },
  { id: 'm01', name: '魔术师', englishName: 'The Magician', arcana: 'major', suit: 'major', numeral: 'I', element: '风', uprightKeywords: '创造力、行动力、资源整合、显化', reversedKeywords: '能力未发挥、分散精力、表里不一' },
  { id: 'm02', name: '女祭司', englishName: 'The High Priestess', arcana: 'major', suit: 'major', numeral: 'II', element: '水', uprightKeywords: '直觉、潜意识、静观其变、内在智慧', reversedKeywords: '忽略直觉、信息不明、情绪压抑' },
  { id: 'm03', name: '皇后', englishName: 'The Empress', arcana: 'major', suit: 'major', numeral: 'III', element: '土', uprightKeywords: '丰盛、滋养、创造、审美与爱', reversedKeywords: '过度付出、创作瓶颈、依赖感' },
  { id: 'm04', name: '皇帝', englishName: 'The Emperor', arcana: 'major', suit: 'major', numeral: 'IV', element: '火', uprightKeywords: '秩序、权威、稳定结构、决断力', reversedKeywords: '固执僵化、控制欲过强、缺乏章法' },
  { id: 'm05', name: '教皇', englishName: 'The Hierophant', arcana: 'major', suit: 'major', numeral: 'V', element: '土', uprightKeywords: '传统、导师指引、契约、精神归属', reversedKeywords: '打破常规、质疑权威、另辟蹊径' },
  { id: 'm06', name: '恋人', englishName: 'The Lovers', arcana: 'major', suit: 'major', numeral: 'VI', element: '风', uprightKeywords: '灵魂共鸣、真诚选择、和谐结合', reversedKeywords: '价值观冲突、摇摆不定、沟通失衡' },
  { id: 'm07', name: '战车', englishName: 'The Chariot', arcana: 'major', suit: 'major', numeral: 'VII', element: '水', uprightKeywords: '意志力、突破推进、掌控方向、胜利', reversedKeywords: '方向迷失、操之过急、内在拉扯' },
  { id: 'm08', name: '力量', englishName: 'Strength', arcana: 'major', suit: 'major', numeral: 'VIII', element: '火', uprightKeywords: '柔克刚、内在勇气、耐心与包容', reversedKeywords: '自我怀疑、情绪失控、能量透支' },
  { id: 'm09', name: '隐者', englishName: 'The Hermit', arcana: 'major', suit: 'major', numeral: 'IX', element: '土', uprightKeywords: '独处沉淀、内省求真、独立思考', reversedKeywords: '过度封闭、逃避现实、孤独焦虑' },
  { id: 'm10', name: '命运之轮', englishName: 'Wheel of Fortune', arcana: 'major', suit: 'major', numeral: 'X', element: '火', uprightKeywords: '转机、周期流转、顺势而为、机遇', reversedKeywords: '抗拒变化、暂时卡顿、意外延迟' },
  { id: 'm11', name: '正义', englishName: 'Justice', arcana: 'major', suit: 'major', numeral: 'XI', element: '风', uprightKeywords: '公平客观、因果清晰、理性裁决', reversedKeywords: '失衡偏颇、逃避责任、权衡失误' },
  { id: 'm12', name: '倒吊人', englishName: 'The Hanged Man', arcana: 'major', suit: 'major', numeral: 'XII', element: '水', uprightKeywords: '换位视角、主动暂停、沉淀觉悟', reversedKeywords: '无谓消耗、执念不放、停滞拖延' },
  { id: 'm13', name: '死神', englishName: 'Death', arcana: 'major', suit: 'major', numeral: 'XIII', element: '水', uprightKeywords: '自然终结、彻底蜕变、辞旧迎新', reversedKeywords: '抗拒告别、迟迟不放手、转型缓慢' },
  { id: 'm14', name: '节制', englishName: 'Temperance', arcana: 'major', suit: 'major', numeral: 'XIV', element: '火', uprightKeywords: '平衡调和、循序渐进、疗愈融合', reversedKeywords: '失衡极端、急躁失度、节奏紊乱' },
  { id: 'm15', name: '恶魔', englishName: 'The Devil', arcana: 'major', suit: 'major', numeral: 'XV', element: '土', uprightKeywords: '欲望执念、物质诱惑、深层束缚', reversedKeywords: '觉察松绑、挣脱执念、重获自主' },
  { id: 'm16', name: '高塔', englishName: 'The Tower', arcana: 'major', suit: 'major', numeral: 'XVI', element: '火', uprightKeywords: '突发变革、打破假象、震撼觉醒', reversedKeywords: '缓释危机、推迟改变、内在重构' },
  { id: 'm17', name: '星星', englishName: 'The Star', arcana: 'major', suit: 'major', numeral: 'XVII', element: '风', uprightKeywords: '希望疗愈、灵感澄明、长远愿景', reversedKeywords: '信心动摇、期望落差、需要休养' },
  { id: 'm18', name: '月亮', englishName: 'The Moon', arcana: 'major', suit: 'major', numeral: 'XVIII', element: '水', uprightKeywords: '潜意识波动、迷雾重重、梦境启示', reversedKeywords: '迷雾渐散、看清真相、走出不安' },
  { id: 'm19', name: '太阳', englishName: 'The Sun', arcana: 'major', suit: 'major', numeral: 'XIX', element: '火', uprightKeywords: '明朗喜悦、活力成功、坦诚温暖', reversedKeywords: '短暂遮蔽、过度乐观、延迟显现' },
  { id: 'm20', name: '审判', englishName: 'Judgement', arcana: 'major', suit: 'major', numeral: 'XX', element: '火', uprightKeywords: '觉醒召唤、复盘新生、关键决定', reversedKeywords: '自我苛责、错失信号、犹豫不前' },
  { id: 'm21', name: '世界', englishName: 'The World', arcana: 'major', suit: 'major', numeral: 'XXI', element: '土', uprightKeywords: '圆满收官、整合达成、迈向新阶', reversedKeywords: '尚差一步、收尾未尽、渴望突破' },
]

interface MinorRankDef {
  numeral: string
  cn: string
  en: string
}

const MINOR_RANKS: MinorRankDef[] = [
  { numeral: 'A', cn: '王牌', en: 'Ace' },
  { numeral: '2', cn: '二', en: 'Two' },
  { numeral: '3', cn: '三', en: 'Three' },
  { numeral: '4', cn: '四', en: 'Four' },
  { numeral: '5', cn: '五', en: 'Five' },
  { numeral: '6', cn: '六', en: 'Six' },
  { numeral: '7', cn: '七', en: 'Seven' },
  { numeral: '8', cn: '八', en: 'Eight' },
  { numeral: '9', cn: '九', en: 'Nine' },
  { numeral: '10', cn: '十', en: 'Ten' },
  { numeral: 'P', cn: '侍从', en: 'Page' },
  { numeral: 'Kn', cn: '骑士', en: 'Knight' },
  { numeral: 'Q', cn: '王后', en: 'Queen' },
  { numeral: 'K', cn: '国王', en: 'King' },
]

const SUIT_META: Array<{
  suit: Exclude<TarotSuit, 'major'>
  cn: string
  en: string
  element: '火' | '水' | '风' | '土'
  uprights: string[]
  reverseds: string[]
}> = [
  {
    suit: 'wands',
    cn: '权杖',
    en: 'Wands',
    element: '火',
    uprights: [
      '灵感迸发、行动火花、新计划启动',
      '远见规划、权衡布局、蓄势待发',
      '格局拓展、初步成效、远方机遇',
      '欢庆稳固、阶段归属、和谐共鸣',
      '观点碰撞、良性竞争、精力分散',
      '凯旋认可、自信推进、众望所归',
      '坚守立场、迎难而上、守卫成果',
      '迅速推进、消息频传、顺畅加速',
      '咬牙坚持、经验防备、临近终点',
      '重任在肩、全力承担、需要减负',
      '热情探索、好消息、跃跃欲试',
      '冲劲十足、果敢奔赴、冒险精神',
      '魅力自信、独立果断、鼓舞人心',
      '领袖格局、远见卓识、强势推动',
    ],
    reverseds: [
      '动力不足、计划延期、灵感受阻',
      '畏惧未知、规划停滞、眼界受限',
      '进展放缓、预期偏差、合作阻滞',
      '内在不安、过渡摇摆、仪式感缺失',
      '回避冲突、内耗平息、达成妥协',
      '期待落差、虚荣焦虑、低调蓄力',
      '防线松动、感到疲惫、考虑退让',
      '节奏受阻、沟通延误、急于求成',
      '精力透支、过度戒备、学会放下',
      '卸下重担、学会委托、避免过劳',
      '三分钟热度、方向未定、冲动行事',
      '鲁莽急躁、半途而废、情绪浮躁',
      '情绪化、控制欲、信心短暂受挫',
      '急功近利、刚愎自用、需要冷静',
    ],
  },
  {
    suit: 'cups',
    cn: '圣杯',
    en: 'Cups',
    element: '水',
    uprights: [
      '情感萌芽、内心丰盈、善意流动',
      '彼此契合、平等合作、双向奔赴',
      '欢聚分享、友情支持、团队喜悦',
      '倦怠观望、忽略身边机遇、需要唤醒',
      '失落遗憾、沉浸过去、转身仍有希望',
      '怀旧温情、初心回归、纯粹善意',
      '选择繁多、幻想迷离、需辨清重点',
      '主动抽离、告别旧境、追寻更高意义',
      '心愿满足、怡然自得、享受当下',
      '家庭圆满、情感归宿、长久和谐',
      '细腻敏感、温柔讯息、直觉萌发',
      '浪漫邀约、理想主义、真诚表达',
      '共情温柔、情绪稳定、善解人意',
      '成熟宽厚、情绪掌控、沉稳关怀',
    ],
    reverseds: [
      '情感压抑、自我保护、迟疑敞开',
      '沟通隔阂、关系失衡、需要磨合',
      '社交疲惫、小圈子分歧、回归独处',
      '重新打开心扉、接纳新机会、走出闷局',
      '逐渐释怀、接纳遗憾、面向未来',
      '沉溺回忆、现实落差、该向前看',
      '回归务实、看清幻象、做出取舍',
      '犹豫不舍、害怕改变、暂留原地',
      '过度满足、表面风光、寻求深层意义',
      '琐碎摩擦、期待落差、需重塑默契',
      '情绪敏感、逃避现实、表达含蓄',
      '情绪起伏、承诺摇摆、不切实际',
      '过度共情、自我消耗、设立边界',
      '情绪冷漠、压抑感受、需要倾诉',
    ],
  },
  {
    suit: 'swords',
    cn: '宝剑',
    en: 'Swords',
    element: '风',
    uprights: [
      '思维清明、果断破局、洞察真相',
      '理性权衡、暂时僵持、静心抉择',
      '直面痛点、情绪释放、清醒成长',
      '休养生息、暂离纷扰、整理思绪',
      '胜负执念、言语交锋、及时止损',
      '渡过低谷、平稳过渡、迈向新境',
      '策略迂回、谨慎布局、保留底牌',
      '自我设限、思维困局、其实有路可走',
      '深夜焦虑、过度思虑、压力放大',
      '彻底翻篇、触底反弹、黎明将至',
      '敏锐观察、求知好奇、直率沟通',
      '雷厉风行、直言突破、快速行动',
      '独立清醒、逻辑严明、边界清晰',
      '理性权威、专业判断、冷静决断',
    ],
    reverseds: [
      '思绪混乱、决断犹豫、信息未明',
      '打破僵局、信息浮现、做出选择',
      '伤痛渐愈、学会宽容、走出阴霾',
      '休整结束、重返行动、莫忘放松',
      '化解争执、放弃内耗、寻求和解',
      '过渡遇阻、旧事牵绊、耐心前行',
      '坦诚面对、隐情曝光、回归正道',
      '挣脱束缚、视角打开、重获自由',
      '焦虑缓解、寻求倾诉、直面担忧',
      '拒绝沉沦、缓慢复苏、吸取教训',
      '言辞急躁、信息片面、多做核实',
      '冲动鲁莽、缺乏周全、放慢脚步',
      '过于苛刻、情绪疏离、多些温和',
      '过度理性、冷酷固执、兼顾人情',
    ],
  },
  {
    suit: 'pentacles',
    cn: '星币',
    en: 'Pentacles',
    element: '土',
    uprights: [
      '务实机遇、财富种子、稳健起步',
      '灵活平衡、多线统筹、适应节奏',
      '精进技艺、团队协作、专业认可',
      '守成稳健、注重安全感、谨慎理财',
      '暂时拮据、压力考验、寻求支持',
      '互助回馈、资源流动、公平分配',
      '耐心耕耘、阶段复盘、静待花开',
      '专注打磨、工匠精神、持续精进',
      '独立富足、自我成就、从容优雅',
      '长远稳固、基业积累、家族传承',
      '踏实学习、务实规划、脚踏实地',
      '稳步推进、可靠执着、注重细节',
      '丰盛务实、细心照料、生活质感',
      '稳重成功、财富格局、值得信赖',
    ],
    reverseds: [
      '错失良机、规划欠妥、起步延迟',
      '顾此失彼、节奏失衡、需定优先级',
      '协作不畅、标准不一、需打磨细节',
      '过度保守、放开执念、适度流动',
      '走出低谷、转机显现、重拾信心',
      '付出失衡、留意财务边界、量力而行',
      '急于求成、回报延迟、调整策略',
      '倦怠敷衍、方向迷茫、重找热情',
      '过度依赖、财务松懈、守住独立',
      '短期波动、理念分歧、夯实根基',
      '缺乏耐心、计划落空、专注当下',
      '墨守成规、进展过慢、适度变通',
      '忽视自我、工作生活失衡、善待自己',
      '过于看重物质、固执保守、放宽视野',
    ],
  },
]

const MINOR_ARCANA: TarotCardDef[] = SUIT_META.flatMap((meta) =>
  MINOR_RANKS.map((rank, index) => ({
    id: `${meta.suit}_${index + 1}`,
    name: `${meta.cn}${rank.cn}`,
    englishName: `${rank.en} of ${meta.en}`,
    arcana: 'minor' as const,
    suit: meta.suit,
    numeral: rank.numeral,
    element: meta.element,
    uprightKeywords: meta.uprights[index],
    reversedKeywords: meta.reverseds[index],
  }))
)

export const TAROT_DECK: TarotCardDef[] = [...MAJOR_ARCANA, ...MINOR_ARCANA]

function randomUint32(): number {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint32Array(1)
    crypto.getRandomValues(arr)
    return arr[0]
  }
  return Math.floor(Math.random() * 0xffffffff)
}

function randomInt(max: number): number {
  return randomUint32() % max
}

export function drawTarotSpread(
  spreadId: string,
  allowReversed = true,
  majorOnly = false
): { spread: TarotSpread; cards: DrawnTarotCard[] } {
  const spread = TAROT_SPREADS.find((s) => s.id === spreadId) ?? TAROT_SPREADS[0]
  const pool = [...(majorOnly ? MAJOR_ARCANA : TAROT_DECK)]

  // Fisher-Yates 真随机洗牌
  for (let i = pool.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }

  const cards: DrawnTarotCard[] = spread.positions.map((pos, idx) => {
    const card = pool[idx]
    const reversed = allowReversed ? randomInt(100) < 35 : false
    return {
      position: pos.name,
      positionHint: pos.hint,
      card,
      reversed,
    }
  })

  return { spread, cards }
}

export function getSuitLabel(suit: TarotSuit): string {
  switch (suit) {
    case 'major':
      return '大阿卡纳'
    case 'wands':
      return '权杖 · 火'
    case 'cups':
      return '圣杯 · 水'
    case 'swords':
      return '宝剑 · 风'
    case 'pentacles':
      return '星币 · 土'
  }
}
