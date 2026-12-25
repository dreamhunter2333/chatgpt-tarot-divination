import { type CityLocation, calculateNatalChart } from './astrology'

/**
 * 标准 Rave Mandala（人类图黄道 64 卦闸门顺序）
 * 起点：第 41 闸门始于水瓶座 2°00'（黄经 302.0°），每闸门占 5.625°（360 / 64），每爻占 0.9375°。
 */
const MANDALA_GATES: readonly number[] = [
  41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3,
  27, 24, 2, 23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56,
  31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50,
  28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10, 58, 38, 54, 61, 60,
]

export type CenterId =
  | 'head'
  | 'ajna'
  | 'throat'
  | 'g'
  | 'heart'
  | 'sacral'
  | 'spleen'
  | 'solar'
  | 'root'

export interface CenterMeta {
  id: CenterId
  name: string
  englishName: string
  theme: string
  isMotor: boolean
}

export const HD_CENTERS: Record<CenterId, CenterMeta> = {
  head: { id: 'head', name: '头脑中心', englishName: 'Head', theme: '灵感与疑问压力', isMotor: false },
  ajna: { id: 'ajna', name: '逻辑中心', englishName: 'Ajna', theme: '思维分析与概念化', isMotor: false },
  throat: { id: 'throat', name: '喉咙中心', englishName: 'Throat', theme: '表达、沟通与显化', isMotor: false },
  g: { id: 'g', name: 'G 中心', englishName: 'G Center', theme: '自我认同、方向与爱', isMotor: false },
  heart: { id: 'heart', name: '意志力中心', englishName: 'Heart / Ego', theme: '承诺、价值感与竞争动力', isMotor: true },
  sacral: { id: 'sacral', name: '荐骨中心', englishName: 'Sacral', theme: '生命力、持续工作与回应', isMotor: true },
  spleen: { id: 'spleen', name: '直觉中心', englishName: 'Spleen', theme: '当下直觉、安全感与健康', isMotor: false },
  solar: { id: 'solar', name: '情绪中心', englishName: 'Solar Plexus', theme: '情绪波浪、感受与共情', isMotor: true },
  root: { id: 'root', name: '根部中心', englishName: 'Root', theme: '肾上腺素压力与驱动节奏', isMotor: true },
}

export interface ChannelDef {
  id: string
  gates: [number, number]
  centers: [CenterId, CenterId]
  name: string
}

export const HD_CHANNELS: ChannelDef[] = [
  // Head - Ajna
  { id: '64-47', gates: [64, 47], centers: ['head', 'ajna'], name: '抽象通道' },
  { id: '61-24', gates: [61, 24], centers: ['head', 'ajna'], name: '察觉通道' },
  { id: '63-4', gates: [63, 4], centers: ['head', 'ajna'], name: '逻辑通道' },
  // Ajna - Throat
  { id: '17-62', gates: [17, 62], centers: ['ajna', 'throat'], name: '组织通道' },
  { id: '43-23', gates: [43, 23], centers: ['ajna', 'throat'], name: '架构通道' },
  { id: '11-56', gates: [11, 56], centers: ['ajna', 'throat'], name: '好奇通道' },
  // Throat - G
  { id: '31-7', gates: [31, 7], centers: ['throat', 'g'], name: '领袖通道' },
  { id: '8-1', gates: [8, 1], centers: ['throat', 'g'], name: '灵感创意通道' },
  { id: '33-13', gates: [33, 13], centers: ['throat', 'g'], name: '浪子回望通道' },
  // Throat - Spleen / Heart / Solar / Sacral
  { id: '16-48', gates: [16, 48], centers: ['throat', 'spleen'], name: '才华波长通道' },
  { id: '20-57', gates: [20, 57], centers: ['throat', 'spleen'], name: '脑波直觉通道' },
  { id: '20-10', gates: [20, 10], centers: ['throat', 'g'], name: '觉醒通道' },
  { id: '20-34', gates: [20, 34], centers: ['throat', 'sacral'], name: '魅力忙碌通道' },
  { id: '45-21', gates: [45, 21], centers: ['throat', 'heart'], name: '金钱掌控通道' },
  { id: '12-22', gates: [12, 22], centers: ['throat', 'solar'], name: '开放情绪通道' },
  { id: '35-36', gates: [35, 36], centers: ['throat', 'solar'], name: '无常体验通道' },
  // G - Heart / Spleen / Sacral
  { id: '25-51', gates: [25, 51], centers: ['g', 'heart'], name: '发起震动通道' },
  { id: '10-57', gates: [10, 57], centers: ['g', 'spleen'], name: '完美形态通道' },
  { id: '10-34', gates: [10, 34], centers: ['g', 'sacral'], name: '探索自我通道' },
  { id: '15-5', gates: [15, 5], centers: ['g', 'sacral'], name: '韵律流通道' },
  { id: '2-14', gates: [2, 14], centers: ['g', 'sacral'], name: '脉动丰盛通道' },
  { id: '46-29', gates: [46, 29], centers: ['g', 'sacral'], name: '发现承诺通道' },
  // Heart - Spleen / Solar
  { id: '26-44', gates: [26, 44], centers: ['heart', 'spleen'], name: '传递营销通道' },
  { id: '40-37', gates: [40, 37], centers: ['heart', 'solar'], name: '家族社群通道' },
  // Spleen - Sacral / Root
  { id: '57-34', gates: [57, 34], centers: ['spleen', 'sacral'], name: '力量原型通道' },
  { id: '50-27', gates: [50, 27], centers: ['spleen', 'sacral'], name: '保存滋养通道' },
  { id: '32-54', gates: [32, 54], centers: ['spleen', 'root'], name: '蜕变野心通道' },
  { id: '28-38', gates: [28, 38], centers: ['spleen', 'root'], name: '挣扎战士通道' },
  { id: '18-58', gates: [18, 58], centers: ['spleen', 'root'], name: '批判活力通道' },
  // Sacral - Solar / Root
  { id: '59-6', gates: [59, 6], centers: ['sacral', 'solar'], name: '亲密破冰通道' },
  { id: '42-53', gates: [42, 53], centers: ['sacral', 'root'], name: '成熟循环通道' },
  { id: '3-60', gates: [3, 60], centers: ['sacral', 'root'], name: '突变节奏通道' },
  { id: '9-52', gates: [9, 52], centers: ['sacral', 'root'], name: '专注定力通道' },
  // Solar - Root
  { id: '49-19', gates: [49, 19], centers: ['solar', 'root'], name: '综合敏感通道' },
  { id: '55-39', gates: [55, 39], centers: ['solar', 'root'], name: '情绪挑动通道' },
  { id: '30-41', gates: [30, 41], centers: ['solar', 'root'], name: '梦想体验通道' },
]

const PROFILE_NAMES: Record<string, string> = {
  '1/3': '探究者 / 烈士（夯实基础，在试错中成长）',
  '1/4': '探究者 / 机会主义者（深耕专业，靠人脉传播）',
  '2/4': '隐士 / 机会主义者（天然天赋，需要独处与社交平衡）',
  '2/5': '隐士 / 异端者（低调蓄力，常被期待解决难题）',
  '3/5': '烈士 / 异端者（实战派先驱，用亲历经验造福众人）',
  '3/6': '烈士 / 人生典范（前半生探索试错，后半生沉淀为榜样）',
  '4/6': '机会主义者 / 人生典范（重情重人脉，步步沉淀格局）',
  '4/1': '机会主义者 / 探究者（固定轨道，稳健且富有影响力）',
  '5/1': '异端者 / 探究者（务实破局者，自带解决方案光环）',
  '5/2': '异端者 / 隐士（被呼唤时惊艳出手，平时喜清静）',
  '6/2': '人生典范 / 隐士（大器晚成，自带客观智慧与天然才华）',
  '6/3': '人生典范 / 烈士（不断突破边界的真实生活家）',
}

export function longitudeToGateLine(longitude: number): { gate: number; line: number } {
  const norm = (((longitude - 302) % 360) + 360) % 360
  const gateIdx = Math.floor(norm / 5.625) % 64
  const inGate = norm - gateIdx * 5.625
  const line = Math.min(6, Math.floor(inGate / 0.9375) + 1)
  return { gate: MANDALA_GATES[gateIdx], line }
}

function parseUtcTimestamp(datetimeStr: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(datetimeStr.trim())
  if (!m) return null
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]))
}

function formatUtcTimestamp(ms: number): string {
  const dt = new Date(ms)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}:${pad(dt.getUTCMinutes())}`
}

/**
 * 计算平月球北交点黄经（Meeus 标准公式），用于补齐人类图南北交点闸门激活
 */
function getMeanNorthNodeLongitude(utcMs: number): number {
  const jd = utcMs / 86400000 + 2440587.5
  const T = (jd - 2451545.0) / 36525.0
  const omega = 125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000
  return ((omega % 360) + 360) % 360
}

/**
 * 通过迭代法精确求解太阳位于出生太阳黄经前 88° 的设计历元时刻（误差 < 0.01°）
 */
function solveDesignDateTime(
  birthDateTime: string,
  birthSunLon: number,
  city: CityLocation
): string {
  const birthMs = parseUtcTimestamp(birthDateTime)
  if (birthMs === null) return birthDateTime
  const targetLon = ((birthSunLon - 88) % 360 + 360) % 360
  // 初始估计：按太阳平均日行 0.985647° 约退行 89.28 天
  let guessMs = birthMs - Math.round((88 / 0.985647) * 86400000)

  for (let iter = 0; iter < 6; iter++) {
    const chart = calculateNatalChart(formatUtcTimestamp(guessMs), city)
    if (!chart) break
    const curLon = chart.planets[0].longitude
    // 有符号角差（-180..+180）：正值表示当前太阳仍在目标之后，需要继续往前移
    let diff = ((curLon - targetLon + 540) % 360) - 180
    if (Math.abs(diff) < 0.01) break
    guessMs -= Math.round((diff / 0.985647) * 86400000)
  }
  return formatUtcTimestamp(guessMs)
}

export interface HumanDesignChart {
  birthday: string
  type: '显示者' | '生产者' | '显示生产者' | '投射者' | '反映者'
  strategy: string
  notSelfTheme: string
  authority: string
  profile: string
  profileDesc: string
  definedCenters: CenterId[]
  openCenters: CenterId[]
  activeChannels: ChannelDef[]
  personalitySun: { gate: number; line: number }
  designSun: { gate: number; line: number }
  summary: string
}

export function calculateHumanDesign(
  birthdayDateTime: string,
  city: CityLocation
): HumanDesignChart | null {
  const pChart = calculateNatalChart(birthdayDateTime, city)
  if (!pChart) return null
  // 按精确太阳黄经回溯 88° 求解设计历元（Design）
  const designDateTime = solveDesignDateTime(birthdayDateTime, pChart.planets[0].longitude, city)
  const dChart = calculateNatalChart(designDateTime, city)
  if (!dChart) return null

  const activeGates = new Set<number>()
  const collect = (planets: typeof pChart.planets, dtStr: string, resolvedTzOffset: number) => {
    for (const pl of planets) {
      activeGates.add(longitudeToGateLine(pl.longitude).gate)
    }
    // 加上地球（太阳对宫 +180°）
    const sun = planets[0]
    if (sun) {
      activeGates.add(longitudeToGateLine((sun.longitude + 180) % 360).gate)
    }
    // 补齐南北交点闸门激活（使用各自星盘已解析的实际含夏令时偏移转为 UTC）
    const localMs = parseUtcTimestamp(dtStr)
    if (localMs !== null) {
      const utcMs = localMs - resolvedTzOffset * 3600000
      const northNode = getMeanNorthNodeLongitude(utcMs)
      activeGates.add(longitudeToGateLine(northNode).gate)
      activeGates.add(longitudeToGateLine((northNode + 180) % 360).gate)
    }
  }
  collect(pChart.planets, birthdayDateTime, pChart.tzOffset)
  collect(dChart.planets, designDateTime, dChart.tzOffset)

  const personalitySun = longitudeToGateLine(pChart.planets[0].longitude)
  const designSun = longitudeToGateLine(dChart.planets[0].longitude)
  const profile = `${personalitySun.line}/${designSun.line}`
  const profileDesc = PROFILE_NAMES[profile] || `意识 ${personalitySun.line} 爻 / 潜意识 ${designSun.line} 爻`

  // 计算激活通道与已定义中心
  const activeChannels = HD_CHANNELS.filter(
    (ch) => activeGates.has(ch.gates[0]) && activeGates.has(ch.gates[1])
  )
  const definedSet = new Set<CenterId>()
  const adjacency = new Map<CenterId, Set<CenterId>>()
  for (const ch of activeChannels) {
    const [a, b] = ch.centers
    definedSet.add(a)
    definedSet.add(b)
    if (!adjacency.has(a)) adjacency.set(a, new Set())
    if (!adjacency.has(b)) adjacency.set(b, new Set())
    adjacency.get(a)!.add(b)
    adjacency.get(b)!.add(a)
  }

  // BFS 判断是否有动力中心（sacral/heart/solar/root）连通喉咙中心
  const motorConnectedToThroat = (() => {
    if (!definedSet.has('throat')) return false
    const visited = new Set<CenterId>(['throat'])
    const queue: CenterId[] = ['throat']
    while (queue.length > 0) {
      const cur = queue.shift()!
      if (HD_CENTERS[cur].isMotor) return true
      for (const nxt of adjacency.get(cur) ?? []) {
        if (!visited.has(nxt)) {
          visited.add(nxt)
          queue.push(nxt)
        }
      }
    }
    return false
  })()

  let type: HumanDesignChart['type'] = '投射者'
  let strategy = '等待被邀请，专注深耕洞察力'
  let notSelfTheme = '苦涩'

  if (definedSet.size === 0) {
    type = '反映者'
    strategy = '重大决定等待一个月亮周期（28 天）'
    notSelfTheme = '失望'
  } else if (definedSet.has('sacral')) {
    if (motorConnectedToThroat) {
      type = '显示生产者'
      strategy = '先等待回应，行动前告知相关方'
      notSelfTheme = '挫败与愤怒'
    } else {
      type = '生产者'
      strategy = '等待外界信号，顺从荐骨回应'
      notSelfTheme = '挫败'
    }
  } else if (motorConnectedToThroat) {
    type = '显示者'
    strategy = '自主发起，行动前提前告知以减少阻力'
    notSelfTheme = '愤怒'
  }

  // 内在权威优先级（严格校验中心连通性）：
  // 情绪 > 荐骨 > 直觉(脾) > 意志力(心连喉或心连G) > 自我投射(G连喉) > 环境/月亮周期
  const isDirectlyConnected = (a: CenterId, b: CenterId) =>
    Boolean(adjacency.get(a)?.has(b))

  let authority = definedSet.size === 0 ? '月亮周期权威（重大决定静候 28 天周期）' : '环境权威（在合适环境与信任伙伴对话中理清方向）'
  if (definedSet.has('solar')) {
    authority = '情绪权威（穿越情绪波浪、等清明再决定）'
  } else if (definedSet.has('sacral')) {
    authority = '荐骨权威（听从当下腹部的“嗯哼/不想”直觉回应）'
  } else if (definedSet.has('spleen')) {
    authority = '直觉权威（信任一闪而过的当下直觉与身体预警）'
  } else if (
    definedSet.has('heart') &&
    (isDirectlyConnected('heart', 'throat') || isDirectlyConnected('heart', 'g'))
  ) {
    authority = '意志力权威（问自己内心是否真正想要并愿意承诺）'
  } else if (definedSet.has('g') && isDirectlyConnected('g', 'throat')) {
    authority = '自我投射权威（通过与信任的人倾诉听见真实声音）'
  }

  const allCenters = Object.keys(HD_CENTERS) as CenterId[]
  const definedCenters = allCenters.filter((c) => definedSet.has(c))
  const openCenters = allCenters.filter((c) => !definedSet.has(c))

  const summary = [
    `公历出生：${birthdayDateTime.replace('T', ' ')}（${city.name}）`,
    `能量类型：${type} ｜ 人生策略：${strategy} ｜ 非自己主题：${notSelfTheme}`,
    `内在权威：${authority}`,
    `人生角色：${profile}（${profileDesc}）`,
    `轮回交叉太阳闸门：意识太阳 ${personalitySun.gate}.${personalitySun.line} / 潜意识太阳 ${designSun.gate}.${designSun.line}`,
    `已定义能量中心（${definedCenters.length}）：${definedCenters.map((c) => HD_CENTERS[c].name).join('、') || '无（全开放）'}`,
    `开放能量中心（${openCenters.length}）：${openCenters.map((c) => HD_CENTERS[c].name).join('、') || '无'}`,
    `激活通道（${activeChannels.length}）：${activeChannels.map((ch) => `${ch.id} ${ch.name}`).join('、') || '无完整通道'}`,
  ].join('\n')

  return {
    birthday: birthdayDateTime,
    type,
    strategy,
    notSelfTheme,
    authority,
    profile,
    profileDesc,
    definedCenters,
    openCenters,
    activeChannels,
    personalitySun,
    designSun,
    summary,
  }
}
