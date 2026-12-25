export type TrigramKey = 'kan' | 'kun' | 'zhen' | 'xun' | 'qian' | 'dui' | 'gen' | 'li'

export interface TrigramInfo {
  key: TrigramKey
  name: string
  guaNum: number
  direction: string
  element: string
  group: '东四' | '西四'
}

export const TRIGRAMS: Record<TrigramKey, TrigramInfo> = {
  kan: { key: 'kan', name: '坎卦', guaNum: 1, direction: '正北', element: '水', group: '东四' },
  kun: { key: 'kun', name: '坤卦', guaNum: 2, direction: '西南', element: '土', group: '西四' },
  zhen: { key: 'zhen', name: '震卦', guaNum: 3, direction: '正东', element: '木', group: '东四' },
  xun: { key: 'xun', name: '巽卦', guaNum: 4, direction: '东南', element: '木', group: '东四' },
  qian: { key: 'qian', name: '乾卦', guaNum: 6, direction: '西北', element: '金', group: '西四' },
  dui: { key: 'dui', name: '兑卦', guaNum: 7, direction: '正西', element: '金', group: '西四' },
  gen: { key: 'gen', name: '艮卦', guaNum: 8, direction: '东北', element: '土', group: '西四' },
  li: { key: 'li', name: '离卦', guaNum: 9, direction: '正南', element: '火', group: '东四' },
}

export const HOUSE_FACINGS: Array<{
  id: TrigramKey
  label: string
  desc: string
}> = [
  { id: 'kan', label: '坐北朝南（坎宅）', desc: '坐正北 · 向正南 · 东四宅' },
  { id: 'li', label: '坐南朝北（离宅）', desc: '坐正南 · 向正北 · 东四宅' },
  { id: 'zhen', label: '坐东朝西（震宅）', desc: '坐正东 · 向正西 · 东四宅' },
  { id: 'xun', label: '坐东南朝西北（巽宅）', desc: '坐东南 · 向西北 · 东四宅' },
  { id: 'qian', label: '坐西北朝东南（乾宅）', desc: '坐西北 · 向东南 · 西四宅' },
  { id: 'kun', label: '坐西南朝东北（坤宅）', desc: '坐西南 · 向东北 · 西四宅' },
  { id: 'gen', label: '坐东北朝西南（艮宅）', desc: '坐东北 · 向西南 · 西四宅' },
  { id: 'dui', label: '坐西朝东（兑宅）', desc: '坐正西 · 向正东 · 西四宅' },
]

export type EightStarName = '生气' | '天医' | '延年' | '伏位' | '祸害' | '六煞' | '五鬼' | '绝命'

export interface EightStarMeta {
  name: EightStarName
  auspicious: boolean
  tag: string
  meaning: string
  usage: string
}

const STAR_META: Record<EightStarName, EightStarMeta> = {
  生气: { name: '生气', auspicious: true, tag: '第一大吉 · 旺财升迁', meaning: '贪狼木星，生机勃发、贵人事业财气最旺', usage: '宜作主卧、书房、财位或办公主位' },
  天医: { name: '天医', auspicious: true, tag: '健康贵人 · 旺财', meaning: '巨门土星，利身心康泰、化解病气与得贵人助', usage: '宜作卧室、餐厨或养息之处' },
  延年: { name: '延年', auspicious: true, tag: '感情和合 · 桃花人缘', meaning: '武曲金星，主婚姻稳定、人际和谐与长久福气', usage: '宜作主卧、客厅或会客谈单区' },
  伏位: { name: '伏位', auspicious: true, tag: '平稳文昌 · 静心思考', meaning: '左辅木星，气场平和沉稳，利于专注学习与沉淀', usage: '宜作书桌、文昌位或静修区' },
  祸害: { name: '祸害', auspicious: false, tag: '小凶 · 口舌琐事', meaning: '禄存土星，易生小是非与情绪烦躁', usage: '宜作储物间或保持整洁少堆杂物' },
  六煞: { name: '六煞', auspicious: false, tag: '次凶 · 桃花纷扰', meaning: '文曲水星，易招烂桃花或财务小耗', usage: '宜作卫浴、过道，忌杂乱潮湿' },
  五鬼: { name: '五鬼', auspicious: false, tag: '大凶 · 突发口角', meaning: '廉贞火星，主情绪急躁、反复波折', usage: '宜压以厨房/储物，忌置重要床位与财物' },
  绝命: { name: '绝命', auspicious: false, tag: '至凶 · 耗损阻滞', meaning: '破军金星，气场冲突较重', usage: '宜作卫生间、储藏或闲置，忌作主卧与大门' },
}

/** 传统八宅大游年歌诀表：每个坐山宅卦对应八方位的游年八星 */
const BAZHAI_TABLE: Record<TrigramKey, Record<TrigramKey, EightStarName>> = {
  kan: { kan: '伏位', xun: '生气', zhen: '天医', li: '延年', dui: '祸害', qian: '六煞', gen: '五鬼', kun: '绝命' },
  li: { li: '伏位', zhen: '生气', xun: '天医', kan: '延年', gen: '祸害', kun: '六煞', dui: '五鬼', qian: '绝命' },
  zhen: { zhen: '伏位', li: '生气', kan: '天医', xun: '延年', kun: '祸害', gen: '六煞', qian: '五鬼', dui: '绝命' },
  xun: { xun: '伏位', kan: '生气', li: '天医', zhen: '延年', qian: '祸害', dui: '六煞', kun: '五鬼', gen: '绝命' },
  qian: { qian: '伏位', dui: '生气', gen: '天医', kun: '延年', xun: '祸害', kan: '六煞', zhen: '五鬼', li: '绝命' },
  kun: { kun: '伏位', gen: '生气', dui: '天医', qian: '延年', zhen: '祸害', li: '六煞', xun: '五鬼', kan: '绝命' },
  gen: { gen: '伏位', kun: '生气', qian: '天医', dui: '延年', li: '祸害', zhen: '六煞', kan: '五鬼', xun: '绝命' },
  dui: { dui: '伏位', qian: '生气', kun: '天医', gen: '延年', kan: '祸害', xun: '六煞', li: '五鬼', zhen: '绝命' },
}

/** 上南下北九宫格顺序：东南(巽) 正南(离) 西南(坤) / 正东(震) 中宫 正西(兑) / 东北(艮) 正北(坎) 西北(乾) */
export const FENGSHUI_GRID_ORDER: Array<TrigramKey | 'center'> = [
  'xun', 'li', 'kun',
  'zhen', 'center', 'dui',
  'gen', 'kan', 'qian',
]

function reduceSingleDigit(n: number): number {
  let cur = Math.abs(n)
  while (cur > 9) {
    cur = String(cur)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0)
  }
  return cur
}

const NUM_TO_TRIGRAM: Record<number, TrigramKey> = {
  1: 'kan',
  2: 'kun',
  3: 'zhen',
  4: 'xun',
  6: 'qian',
  7: 'dui',
  8: 'gen',
  9: 'li',
}

/**
 * 计算传统八宅本命卦（含 2000 年前后标准公式；五入中宫男寄坤二、女寄艮八）
 */
export function calculateLifeGua(birthYear: number, sex: '男' | '女'): TrigramInfo {
  const sum = reduceSingleDigit(birthYear)
  let num: number
  if (sex === '男') {
    num = reduceSingleDigit(11 - sum)
    if (num === 0) num = 9
    if (num === 5) num = 2 // 男命五寄坤
  } else {
    num = reduceSingleDigit(4 + sum)
    if (num === 0) num = 9
    if (num === 5) num = 8 // 女命五寄艮
  }
  return TRIGRAMS[NUM_TO_TRIGRAM[num] ?? 'kan']
}

export interface FengshuiSector {
  key: TrigramKey
  trigram: TrigramInfo
  houseStar: EightStarMeta
  lifeStar: EightStarMeta
}

export interface FengshuiChart {
  birthYear: number
  sex: '男' | '女'
  scene: string
  lifeGua: TrigramInfo
  houseGua: TrigramInfo
  matched: boolean
  sectors: Record<TrigramKey, FengshuiSector>
  summary: string
}

export function calculateFengshuiChart(
  birthYear: number,
  sex: '男' | '女',
  houseKey: TrigramKey,
  scene: string
): FengshuiChart {
  const lifeGua = calculateLifeGua(birthYear, sex)
  const houseGua = TRIGRAMS[houseKey]
  const matched = lifeGua.group === houseGua.group

  const houseMap = BAZHAI_TABLE[houseKey]
  const lifeMap = BAZHAI_TABLE[lifeGua.key]

  const sectors = {} as Record<TrigramKey, FengshuiSector>
  for (const k of Object.keys(TRIGRAMS) as TrigramKey[]) {
    sectors[k] = {
      key: k,
      trigram: TRIGRAMS[k],
      houseStar: STAR_META[houseMap[k]],
      lifeStar: STAR_META[lifeMap[k]],
    }
  }

  const sectorLines = (Object.keys(TRIGRAMS) as TrigramKey[]).map((k) => {
    const s = sectors[k]
    return `- ${s.trigram.direction}（${s.trigram.name}）：宅盘[${s.houseStar.name}·${s.houseStar.auspicious ? '吉' : '凶'}] / 命盘[${s.lifeStar.name}·${s.lifeStar.auspicious ? '吉' : '凶'}]`
  })

  const summary = [
    `场景：${scene}`,
    `命主信息：${birthYear}年生（${sex}）｜本命卦：${lifeGua.name}（${lifeGua.group}命 · 五行属${lifeGua.element}）`,
    `空间坐向：${HOUSE_FACINGS.find((h) => h.id === houseKey)?.label ?? houseGua.name}（${houseGua.group}宅）`,
    `宅命匹配：${matched ? '宅命相配（同属' + lifeGua.group + '，根基和谐）' : '宅命相异（' + lifeGua.group + '命居' + houseGua.group + '宅，宜以命盘吉位调和）'}`,
    `八方位吉凶分布：\n${sectorLines.join('\n')}`,
  ].join('\n')

  return {
    birthYear,
    sex,
    scene,
    lifeGua,
    houseGua,
    matched,
    sectors,
    summary,
  }
}
