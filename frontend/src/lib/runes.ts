export interface RuneDef {
  id: string
  symbol: string
  name: string
  chineseName: string
  aett: '弗雷神族' | '海姆达尔神族' | '提尔神族'
  reversible: boolean
  uprightMeaning: string
  reversedMeaning: string
}

export interface DrawnRune {
  position: string
  positionHint: string
  rune: RuneDef
  reversed: boolean
}

export interface RuneSpread {
  id: string
  name: string
  description: string
  positions: Array<{ name: string; hint: string }>
}

export const RUNE_SPREADS: RuneSpread[] = [
  {
    id: 'norns',
    name: '诺伦三女神阵',
    description: '北欧命运三女神的时间之网，洞察过去、当下与未来',
    positions: [
      { name: '过去 · 乌尔德', hint: '已成定局的因缘与过往基础' },
      { name: '现在 · 薇儿丹蒂', hint: '正在展开的当下局势与关键课题' },
      { name: '未来 · 诗蔻蒂', hint: '顺应此势将要显化的结果' },
    ],
  },
  {
    id: 'single',
    name: '单符神谕',
    description: '抽取一枚符文石，获得简明有力的当下启示',
    positions: [
      { name: '神谕指引', hint: '此刻最核心的符号与提醒' },
    ],
  },
  {
    id: 'cross',
    name: '五符奥丁十字',
    description: '全方位审视现状、阻力、助力与最终走向',
    positions: [
      { name: '核心现状', hint: '问题的本质与当下重心' },
      { name: '阻力与考验', hint: '横亘在前方的障碍或盲区' },
      { name: '助力与资源', hint: '可以依靠的优势或贵人力量' },
      { name: '近期转折', hint: '即将出现的变化契机' },
      { name: '最终落点', hint: '事情收敛后的可能结果' },
    ],
  },
]

export const ELDER_FUTHARK: RuneDef[] = [
  // 第一神族：弗雷神族 (Freyr's Aett)
  { id: 'fehu', symbol: 'ᚠ', name: 'Fehu', chineseName: '财富 · 费胡', aett: '弗雷神族', reversible: true, uprightMeaning: '丰盛、流动的财富、新机遇与回报', reversedMeaning: '资源流失、财务迟滞、需防范透支' },
  { id: 'uruz', symbol: 'ᚢ', name: 'Uruz', chineseName: '野牛 · 乌鲁兹', aett: '弗雷神族', reversible: true, uprightMeaning: '原始生命力、强健体魄、勇气与突破', reversedMeaning: '精力不足、错失良机、意志动摇' },
  { id: 'thurisaz', symbol: 'ᚦ', name: 'Thurisaz', chineseName: '荆棘 · 苏里萨兹', aett: '弗雷神族', reversible: true, uprightMeaning: '雷神守护、破局之锤、审慎防御', reversedMeaning: '冲动鲁莽、固执抗拒、潜在冲突' },
  { id: 'ansuz', symbol: 'ᚨ', name: 'Ansuz', chineseName: '神谕 · 安苏兹', aett: '弗雷神族', reversible: true, uprightMeaning: '智慧启示、顺畅沟通、贵人建言', reversedMeaning: '误解传言、沟通受阻、忽略忠告' },
  { id: 'raidho', symbol: 'ᚱ', name: 'Raidho', chineseName: '旅途 · 莱多', aett: '弗雷神族', reversible: true, uprightMeaning: '启程前行、节奏顺畅、正确轨道', reversedMeaning: '行程延误、方向偏离、需要调整步调' },
  { id: 'kenaz', symbol: 'ᚲ', name: 'Kenaz', chineseName: '火炬 · 肯纳兹', aett: '弗雷神族', reversible: true, uprightMeaning: '灵感之光、洞察真相、技艺精进', reversedMeaning: '灵感黯淡、视野受限、热情退潮' },
  { id: 'gebo', symbol: 'ᚷ', name: 'Gebo', chineseName: '馈赠 · 盖博', aett: '弗雷神族', reversible: false, uprightMeaning: '平等互惠、契约合作、真挚赠予', reversedMeaning: '（对称无逆位）平等互惠与平衡付出' },
  { id: 'wunjo', symbol: 'ᚹ', name: 'Wunjo', chineseName: '喜悦 · 温乔', aett: '弗雷神族', reversible: true, uprightMeaning: '和谐欢欣、心愿达成、归属感', reversedMeaning: '短暂失落、期待落差、需调整心境' },

  // 第二神族：海姆达尔神族 (Heimdall's Aett)
  { id: 'hagalaz', symbol: 'ᚺ', name: 'Hagalaz', chineseName: '冰雹 · 哈加拉兹', aett: '海姆达尔神族', reversible: false, uprightMeaning: '突发洗礼、打破旧局、化危为机', reversedMeaning: '（对称无逆位）自然剧变后的净化与重构' },
  { id: 'nauthiz', symbol: 'ᚾ', name: 'Nauthiz', chineseName: '匮乏 · 诺西兹', aett: '海姆达尔神族', reversible: false, uprightMeaning: '克制忍耐、直面核心需求、逆境磨砺', reversedMeaning: '（对称无逆位）节制与自我磨砺' },
  { id: 'isa', symbol: 'ᛁ', name: 'Isa', chineseName: '寒冰 · 伊萨', aett: '海姆达尔神族', reversible: false, uprightMeaning: '静默冻结、暂缓行动、冷静沉淀', reversedMeaning: '（对称无逆位）暂停与等待融冰' },
  { id: 'jera', symbol: 'ᛃ', name: 'Jera', chineseName: '丰收 · 耶拉', aett: '海姆达尔神族', reversible: false, uprightMeaning: '顺应时节、耕耘有获、良性循环', reversedMeaning: '（对称无逆位）耐心等待周期成熟' },
  { id: 'eihwaz', symbol: 'ᛇ', name: 'Eihwaz', chineseName: '紫杉 · 艾瓦兹', aett: '海姆达尔神族', reversible: false, uprightMeaning: '坚韧守恒、穿越考验、深层蜕变', reversedMeaning: '（对称无逆位）韧性与稳健防御' },
  { id: 'perthro', symbol: 'ᛈ', name: 'Perthro', chineseName: '命运之杯 · 佩尔索', aett: '海姆达尔神族', reversible: true, uprightMeaning: '未知惊喜、命运机缘、隐藏真相浮现', reversedMeaning: '停滞不前、秘密未明、不宜盲目冒险' },
  { id: 'algiz', symbol: 'ᛉ', name: 'Algiz', chineseName: '守护 · 阿尔吉兹', aett: '海姆达尔神族', reversible: true, uprightMeaning: '强力庇护、敏锐直觉、避开风险', reversedMeaning: '警觉松懈、边界失守、注意自我保护' },
  { id: 'sowilo', symbol: 'ᛊ', name: 'Sowilo', chineseName: '太阳 · 索维罗', aett: '海姆达尔神族', reversible: false, uprightMeaning: '光明胜利、清晰指引、充沛活力', reversedMeaning: '（对称无逆位）太阳能量照耀与成就' },

  // 第三神族：提尔神族 (Tyr's Aett)
  { id: 'tiwaz', symbol: 'ᛏ', name: 'Tiwaz', chineseName: '战神 · 提瓦兹', aett: '提尔神族', reversible: true, uprightMeaning: '正义决断、荣誉担当、坚定目标', reversedMeaning: '犹豫退缩、失去平衡、策略失误' },
  { id: 'berkano', symbol: 'ᛒ', name: 'Berkano', chineseName: '桦树 · 贝尔卡诺', aett: '提尔神族', reversible: true, uprightMeaning: '新生萌芽、温柔滋养、家庭与疗愈', reversedMeaning: '成长放缓、内在消耗、需要耐心照料' },
  { id: 'ehwaz', symbol: 'ᛖ', name: 'Ehwaz', chineseName: '骏马 · 埃瓦兹', aett: '提尔神族', reversible: true, uprightMeaning: '默契协作、稳步推进、信任伙伴', reversedMeaning: '步调不一、焦躁求变、需重建信任' },
  { id: 'mannaz', symbol: 'ᛗ', name: 'Mannaz', chineseName: '自我 · 曼纳兹', aett: '提尔神族', reversible: true, uprightMeaning: '自我觉察、人际支持、理性共鸣', reversedMeaning: '自我封闭、过度在意评价、内耗孤立' },
  { id: 'laguz', symbol: 'ᛚ', name: 'Laguz', chineseName: '水流 · 拉古兹', aett: '提尔神族', reversible: true, uprightMeaning: '顺流而行、灵性直觉、情绪疗愈', reversedMeaning: '逆流抗拒、情绪迷茫、回避直觉' },
  { id: 'ingwaz', symbol: 'ᛜ', name: 'Ingwaz', chineseName: '种子 · 英瓦兹', aett: '提尔神族', reversible: false, uprightMeaning: '内在蓄能、阶段完满、静待破土', reversedMeaning: '（对称无逆位）蓄势与内在酝酿' },
  { id: 'dagaz', symbol: 'ᛞ', name: 'Dagaz', chineseName: '黎明 · 达加兹', aett: '提尔神族', reversible: false, uprightMeaning: '破晓转折、豁然开朗、全新篇章', reversedMeaning: '（对称无逆位）突破与光明转换' },
  { id: 'othala', symbol: 'ᛟ', name: 'Othala', chineseName: '家园 · 奥萨拉', aett: '提尔神族', reversible: true, uprightMeaning: '根基传承、家庭归属、稳固资产', reversedMeaning: '旧念束缚、秩序动摇、需梳理界限' },
]

function randomInt(max: number): number {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint32Array(1)
    crypto.getRandomValues(arr)
    return arr[0] % max
  }
  return Math.floor(Math.random() * max)
}

export function drawRuneSpread(
  spreadId: string,
  allowReversed = true
): { spread: RuneSpread; stones: DrawnRune[] } {
  const spread = RUNE_SPREADS.find((s) => s.id === spreadId) ?? RUNE_SPREADS[0]
  const pool = [...ELDER_FUTHARK]

  for (let i = pool.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }

  const stones: DrawnRune[] = spread.positions.map((pos, idx) => {
    const rune = pool[idx]
    const reversed = allowReversed && rune.reversible ? randomInt(100) < 35 : false
    return {
      position: pos.name,
      positionHint: pos.hint,
      rune,
      reversed,
    }
  })

  return { spread, stones }
}
