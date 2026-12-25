export interface AstroDiceFace {
  id: string
  name: string
  englishName: string
  symbol: string
  element?: string
  keywords: string
}

export const ASTRO_DICE_PLANETS: AstroDiceFace[] = [
  { id: 'sun', name: '太阳', englishName: 'Sun', symbol: '☉', keywords: '核心意志、自我发光、显性焦点' },
  { id: 'moon', name: '月亮', englishName: 'Moon', symbol: '☽', keywords: '内在情绪、安全感、潜意识需求' },
  { id: 'mercury', name: '水星', englishName: 'Mercury', symbol: '☿', keywords: '沟通信息、思维决策、合约往来' },
  { id: 'venus', name: '金星', englishName: 'Venus', symbol: '♀', keywords: '爱与美、人际吸引、金钱价值' },
  { id: 'mars', name: '火星', englishName: 'Mars', symbol: '♂', keywords: '行动力、冲动欲望、冲突突破' },
  { id: 'jupiter', name: '木星', englishName: 'Jupiter', symbol: '♃', keywords: '扩张机遇、贵人好运、乐观信念' },
  { id: 'saturn', name: '土星', englishName: 'Saturn', symbol: '♄', keywords: '现实考验、责任边界、延迟沉淀' },
  { id: 'uranus', name: '天王星', englishName: 'Uranus', symbol: '♅', keywords: '突发变动、打破常规、独立觉醒' },
  { id: 'neptune', name: '海王星', englishName: 'Neptune', symbol: '♆', keywords: '浪漫幻想、迷雾消融、直觉灵感' },
  { id: 'pluto', name: '冥王星', englishName: 'Pluto', symbol: '♇', keywords: '深层蜕变、权力掌控、破后而立' },
  { id: 'north_node', name: '北交点', englishName: 'North Node', symbol: '☊', keywords: '进化方向、未来契机、陌生但有益' },
  { id: 'south_node', name: '南交点', englishName: 'South Node', symbol: '☋', keywords: '过往惯性、旧缘回潮、需要断舍离' },
]

export const ASTRO_DICE_SIGNS: AstroDiceFace[] = [
  { id: 'aries', name: '白羊座', englishName: 'Aries', symbol: '♈', element: '火', keywords: '果断直接、抢占先机、略显急躁' },
  { id: 'taurus', name: '金牛座', englishName: 'Taurus', symbol: '♉', element: '土', keywords: '稳健务实、重视物质、慢热固执' },
  { id: 'gemini', name: '双子座', englishName: 'Gemini', symbol: '♊', element: '风', keywords: '灵动多变、消息往来、分心两难' },
  { id: 'cancer', name: '巨蟹座', englishName: 'Cancer', symbol: '♋', element: '水', keywords: '温柔防卫、家庭情感、怀旧敏感' },
  { id: 'leo', name: '狮子座', englishName: 'Leo', symbol: '♌', element: '火', keywords: '自信张扬、面子荣誉、热情主导' },
  { id: 'virgo', name: '处女座', englishName: 'Virgo', symbol: '♍', element: '土', keywords: '细致挑剔、分析修正、务实服务' },
  { id: 'libra', name: '天秤座', englishName: 'Libra', symbol: '♎', element: '风', keywords: '权衡合作、体面优雅、犹豫摇摆' },
  { id: 'scorpio', name: '天蝎座', englishName: 'Scorpio', symbol: '♏', element: '水', keywords: '深刻洞察、隐秘执念、爱恨分明' },
  { id: 'sagittarius', name: '射手座', englishName: 'Sagittarius', symbol: '♐', element: '火', keywords: '自由远方、宏大视野、直率乐观' },
  { id: 'capricorn', name: '摩羯座', englishName: 'Capricorn', symbol: '♑', element: '土', keywords: '目标导向、克制自律、长远筹谋' },
  { id: 'aquarius', name: '水瓶座', englishName: 'Aquarius', symbol: '♒', element: '风', keywords: '抽离理性、另辟蹊径、社群独立' },
  { id: 'pisces', name: '双鱼座', englishName: 'Pisces', symbol: '♓', element: '水', keywords: '共情包容、随顺流动、界限模糊' },
]

export const ASTRO_DICE_HOUSES: AstroDiceFace[] = [
  { id: '1', name: '第一宫', englishName: '1st House', symbol: 'Ⅰ', keywords: '自我状态、个人形象、事情开端' },
  { id: '2', name: '第二宫', englishName: '2nd House', symbol: 'Ⅱ', keywords: '正财收入、资源积累、自我价值' },
  { id: '3', name: '第三宫', englishName: '3rd House', symbol: 'Ⅲ', keywords: '日常沟通、短途出行、学习文书' },
  { id: '4', name: '第四宫', englishName: '4th House', symbol: 'Ⅳ', keywords: '家庭根基、房产居所、内心底色' },
  { id: '5', name: '第五宫', englishName: '5th House', symbol: 'Ⅴ', keywords: '恋爱桃花、创意娱乐、偏财子女' },
  { id: '6', name: '第六宫', englishName: '6th House', symbol: 'Ⅵ', keywords: '日常工作、职场细节、身体健康' },
  { id: '7', name: '第七宫', englishName: '7th House', symbol: 'Ⅶ', keywords: '伴侣关系、商业合作、一对一对手' },
  { id: '8', name: '第八宫', englishName: '8th House', symbol: 'Ⅷ', keywords: '共享资源、深层羁绊、危机转化' },
  { id: '9', name: '第九宫', englishName: '9th House', symbol: 'Ⅸ', keywords: '高等教育、远行出差、信念法律' },
  { id: '10', name: '第十宫', englishName: '10th House', symbol: 'Ⅹ', keywords: '事业巅峰、社会地位、上司权威' },
  { id: '11', name: '第十一宫', englishName: '11th House', symbol: 'Ⅺ', keywords: '朋友人脉、团队社群、长远愿景' },
  { id: '12', name: '第十二宫', englishName: '12th House', symbol: 'Ⅻ', keywords: '幕后隐情、潜意识、休养沉淀' },
]

export interface AstroDiceRoll {
  planet: AstroDiceFace
  sign: AstroDiceFace
  house: AstroDiceFace
}

function secureRandomIndex(max: number): number {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1)
    const limit = Math.floor(0xffffffff / max) * max
    let val = 0
    do {
      crypto.getRandomValues(buf)
      val = buf[0]
    } while (val >= limit)
    return val % max
  }
  return Math.floor(Math.random() * max)
}

export function rollAstroDice(): AstroDiceRoll {
  return {
    planet: ASTRO_DICE_PLANETS[secureRandomIndex(ASTRO_DICE_PLANETS.length)],
    sign: ASTRO_DICE_SIGNS[secureRandomIndex(ASTRO_DICE_SIGNS.length)],
    house: ASTRO_DICE_HOUSES[secureRandomIndex(ASTRO_DICE_HOUSES.length)],
  }
}

export function formatAstroDiceSummary(roll: AstroDiceRoll): string {
  return [
    `行星骰：${roll.planet.symbol} ${roll.planet.name}（${roll.planet.englishName}）— ${roll.planet.keywords}`,
    `星座骰：${roll.sign.symbol} ${roll.sign.name}（${roll.sign.englishName} · ${roll.sign.element}象）— ${roll.sign.keywords}`,
    `宫位骰：${roll.house.symbol} ${roll.house.name}（${roll.house.englishName}）— ${roll.house.keywords}`,
  ].join('\n')
}
