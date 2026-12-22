export type ZodiacElement = '火' | '土' | '风' | '水'
export type ZodiacModality = '开创' | '固定' | '变动'

export interface ZodiacSign {
  index: number // 0..11
  name: string
  englishName: string
  symbol: string
  element: ZodiacElement
  modality: ZodiacModality
}

export interface CityLocation {
  id: string
  name: string
  lat: number // 北纬正、南纬负
  lon: number // 东经正、西经负
  tzOffset: number // 标准时区偏移（兜底），如北京 +8
  timeZone: string // IANA 时区，用于按出生日期精确解析夏令时
}

export interface PlanetPosition {
  id: string
  name: string
  symbol: string
  longitude: number // 0..360 黄经
  sign: ZodiacSign
  degreeInSign: number // 0..30
  degreeText: string // e.g. "24°18'"
  house: number // 1..12
  retrograde: boolean
}

export interface AspectInfo {
  planet1: string
  planet2: string
  symbol1: string
  symbol2: string
  lon1: number
  lon2: number
  type: '合相' | '六分' | '四分' | '三分' | '对分'
  symbol: '☌' | '⚹' | '□' | '△' | '☍'
  angle: number
  orb: number
  nature: 'harmonious' | 'challenging' | 'neutral'
}

export interface NatalChart {
  dateTimeText: string
  locationName: string
  lat: number
  lon: number
  tzOffset: number
  ascendant: {
    longitude: number
    sign: ZodiacSign
    degreeText: string
  }
  midheaven: {
    longitude: number
    sign: ZodiacSign
    degreeText: string
  }
  houseCusps: number[] // 12 个宫头黄经（等宫制：以 ASC 起步每 30°）
  planets: PlanetPosition[]
  aspects: AspectInfo[]
  elements: Record<ZodiacElement, number>
  modalities: Record<ZodiacModality, number>
}

export const ZODIAC_SIGNS: ZodiacSign[] = [
  { index: 0, name: '白羊座', englishName: 'Aries', symbol: '♈\uFE0E', element: '火', modality: '开创' },
  { index: 1, name: '金牛座', englishName: 'Taurus', symbol: '♉\uFE0E', element: '土', modality: '固定' },
  { index: 2, name: '双子座', englishName: 'Gemini', symbol: '♊\uFE0E', element: '风', modality: '变动' },
  { index: 3, name: '巨蟹座', englishName: 'Cancer', symbol: '♋\uFE0E', element: '水', modality: '开创' },
  { index: 4, name: '狮子座', englishName: 'Leo', symbol: '♌\uFE0E', element: '火', modality: '固定' },
  { index: 5, name: '处女座', englishName: 'Virgo', symbol: '♍\uFE0E', element: '土', modality: '变动' },
  { index: 6, name: '天秤座', englishName: 'Libra', symbol: '♎\uFE0E', element: '风', modality: '开创' },
  { index: 7, name: '天蝎座', englishName: 'Scorpio', symbol: '♏\uFE0E', element: '水', modality: '固定' },
  { index: 8, name: '射手座', englishName: 'Sagittarius', symbol: '♐\uFE0E', element: '火', modality: '变动' },
  { index: 9, name: '摩羯座', englishName: 'Capricorn', symbol: '♑\uFE0E', element: '土', modality: '开创' },
  { index: 10, name: '水瓶座', englishName: 'Aquarius', symbol: '♒\uFE0E', element: '风', modality: '固定' },
  { index: 11, name: '双鱼座', englishName: 'Pisces', symbol: '♓\uFE0E', element: '水', modality: '变动' },
]

export const PRESET_CITIES: CityLocation[] = [
  { id: 'beijing', name: '北京', lat: 39.9042, lon: 116.4074, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'shanghai', name: '上海', lat: 31.2304, lon: 121.4737, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'guangzhou', name: '广州', lat: 23.1291, lon: 113.2644, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'shenzhen', name: '深圳', lat: 22.5431, lon: 114.0579, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'chengdu', name: '成都', lat: 30.5728, lon: 104.0668, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'hangzhou', name: '杭州', lat: 30.2741, lon: 120.1551, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'wuhan', name: '武汉', lat: 30.5928, lon: 114.3055, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'nanjing', name: '南京', lat: 32.0603, lon: 118.7969, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'xian', name: '西安', lat: 34.3416, lon: 108.9398, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'chongqing', name: '重庆', lat: 29.563, lon: 106.5516, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'tianjin', name: '天津', lat: 39.0842, lon: 117.2009, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'suzhou', name: '苏州', lat: 31.2989, lon: 120.5853, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'changsha', name: '长沙', lat: 28.2282, lon: 112.9388, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'zhengzhou', name: '郑州', lat: 34.7466, lon: 113.6254, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'shenyang', name: '沈阳', lat: 41.8057, lon: 123.4315, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'harbin', name: '哈尔滨', lat: 45.8038, lon: 126.535, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'kunming', name: '昆明', lat: 24.8801, lon: 102.8329, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'fuzhou', name: '福州', lat: 26.0745, lon: 119.2965, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'xiamen', name: '厦门', lat: 24.4798, lon: 118.0894, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'urumqi', name: '乌鲁木齐', lat: 43.8256, lon: 87.6168, tzOffset: 8, timeZone: 'Asia/Shanghai' },
  { id: 'hongkong', name: '香港', lat: 22.3193, lon: 114.1694, tzOffset: 8, timeZone: 'Asia/Hong_Kong' },
  { id: 'taipei', name: '台北', lat: 25.033, lon: 121.5654, tzOffset: 8, timeZone: 'Asia/Taipei' },
  { id: 'singapore', name: '新加坡', lat: 1.3521, lon: 103.8198, tzOffset: 8, timeZone: 'Asia/Singapore' },
  { id: 'tokyo', name: '东京', lat: 35.6762, lon: 139.6503, tzOffset: 9, timeZone: 'Asia/Tokyo' },
  { id: 'seoul', name: '首尔', lat: 37.5665, lon: 126.978, tzOffset: 9, timeZone: 'Asia/Seoul' },
  { id: 'london', name: '伦敦', lat: 51.5072, lon: -0.1276, tzOffset: 0, timeZone: 'Europe/London' },
  { id: 'paris', name: '巴黎', lat: 48.8566, lon: 2.3522, tzOffset: 1, timeZone: 'Europe/Paris' },
  { id: 'newyork', name: '纽约', lat: 40.7128, lon: -74.006, tzOffset: -5, timeZone: 'America/New_York' },
  { id: 'losangeles', name: '洛杉矶', lat: 34.0522, lon: -118.2437, tzOffset: -8, timeZone: 'America/Los_Angeles' },
  { id: 'sydney', name: '悉尼', lat: -33.8688, lon: 151.2093, tzOffset: 10, timeZone: 'Australia/Sydney' },
]

/**
 * 按出生日期与 IANA 时区精确解析当日 UTC 偏移（小时），自动兼容历史夏令时。
 */
export function resolveCityTzOffset(
  city: CityLocation,
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number
): number {
  try {
    const approxUtcMs = Date.UTC(year, month - 1, day, hour - city.tzOffset, minute)
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: city.timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
    const getOffsetAt = (utcMs: number) => {
      const parts = fmt.formatToParts(new Date(utcMs))
      const map: Record<string, number> = {}
      for (const p of parts) {
        if (p.type !== 'literal') map[p.type] = Number(p.value)
      }
      const zonedAsUtc = Date.UTC(map.year, map.month - 1, map.day, map.hour, map.minute)
      return (zonedAsUtc - utcMs) / 3600000
    }
    const firstOffset = getOffsetAt(approxUtcMs)
    const refinedUtcMs = Date.UTC(year, month - 1, day, hour, minute) - firstOffset * 3600000
    return getOffsetAt(refinedUtcMs)
  } catch {
    return city.tzOffset
  }
}

const DEG2RAD = Math.PI / 180
const RAD2DEG = 180 / Math.PI

function norm360(deg: number): number {
  const m = deg % 360
  return m < 0 ? m + 360 : m
}

function formatDegreeInSign(degInSign: number): string {
  const whole = Math.floor(degInSign)
  const mins = Math.floor((degInSign - whole) * 60)
  return `${whole}°${String(mins).padStart(2, '0')}'`
}

function toJulianDay(
  year: number,
  month: number,
  day: number,
  hourUtc: number
): number {
  let y = year
  let m = month
  if (m <= 2) {
    y -= 1
    m += 12
  }
  const a = Math.floor(y / 100)
  const b = 2 - a + Math.floor(a / 4)
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    hourUtc / 24 +
    b -
    1524.5
  )
}

// 解开普勒方程 M = E - e*sin(E)
function solveKepler(meanAnomalyRad: number, e: number): number {
  let E = meanAnomalyRad + e * Math.sin(meanAnomalyRad)
  for (let i = 0; i < 6; i++) {
    const dE = (E - e * Math.sin(E) - meanAnomalyRad) / (1 - e * Math.cos(E))
    E -= dE
    if (Math.abs(dE) < 1e-8) break
  }
  return E
}

interface OrbitalElements {
  id: string
  name: string
  symbol: string
  a: number // 半长轴 (AU)
  e: number // 离心率
  i: number // 轨道倾角 (deg)
  L0: number // J2000 平黄经 (deg)
  LRate: number // deg / Julian century
  wBar: number // 近日点黄经 (deg)
  wBarRate: number
  node: number // 升交点黄经 (deg)
  nodeRate: number
  eRate: number
}

// J2000.0 行星轨道根数（JPL / Meeus 标准低阶根数）
const PLANET_ELEMENTS: OrbitalElements[] = [
  { id: 'mercury', name: '水星', symbol: '☿', a: 0.38709927, e: 0.20563593, eRate: 0.00001906, i: 7.004979, L0: 252.2503235, LRate: 149472.67411175, wBar: 77.45779628, wBarRate: 0.16047689, node: 48.33076593, nodeRate: -0.12534081 },
  { id: 'venus', name: '金星', symbol: '♀', a: 0.72333566, e: 0.00677672, eRate: -0.00004107, i: 3.394676, L0: 181.9790995, LRate: 58517.81538729, wBar: 131.60246718, wBarRate: 0.00268329, node: 76.67984255, nodeRate: -0.27769418 },
  { id: 'mars', name: '火星', symbol: '♂', a: 1.52371034, e: 0.0933941, eRate: 0.00007882, i: 1.849691, L0: -4.55343205, LRate: 19140.30268499, wBar: -23.94362959, wBarRate: 0.44441088, node: 49.55953891, nodeRate: -0.29257343 },
  { id: 'jupiter', name: '木星', symbol: '♃', a: 5.202887, e: 0.04838624, eRate: -0.00013253, i: 1.304397, L0: 34.39644051, LRate: 3034.74612775, wBar: 14.72847983, wBarRate: 0.21252668, node: 100.47390909, nodeRate: 0.20469106 },
  { id: 'saturn', name: '土星', symbol: '♄', a: 9.53667594, e: 0.05386179, eRate: -0.00050991, i: 2.485992, L0: 49.95424423, LRate: 1222.49362201, wBar: 92.59887831, wBarRate: -0.41897216, node: 113.66242448, nodeRate: -0.28867794 },
  { id: 'uranus', name: '天王星', symbol: '♅', a: 19.18916464, e: 0.04725744, eRate: -0.00004397, i: 0.772638, L0: 313.23810451, LRate: 428.48202785, wBar: 170.9542763, wBarRate: 0.40805281, node: 74.01692503, nodeRate: 0.04240589 },
  { id: 'neptune', name: '海王星', symbol: '♆', a: 30.06992276, e: 0.00859048, eRate: 0.00005105, i: 1.770043, L0: -55.12002969, LRate: 218.45945325, wBar: 44.96476227, wBarRate: -0.32241464, node: 131.78422574, nodeRate: -0.00508664 },
  { id: 'pluto', name: '冥王星', symbol: '♇', a: 39.48211675, e: 0.2488273, eRate: 0.0000517, i: 17.140012, L0: 238.92903833, LRate: 145.20780515, wBar: 224.06891629, wBarRate: -0.04062942, node: 110.30393684, nodeRate: -0.01183482 },
]

const EARTH_ELEMENTS: OrbitalElements = {
  id: 'earth', name: '地球', symbol: '⊕', a: 1.00000261, e: 0.01671123, eRate: -0.00004392, i: 0,
  L0: 100.46457166, LRate: 35999.37244981, wBar: 102.93768193, wBarRate: 0.32327364, node: 0, nodeRate: 0,
}

function heliocentricXYZ(el: OrbitalElements, T: number): [number, number, number] {
  const e = el.e + el.eRate * T
  const L = norm360(el.L0 + el.LRate * T)
  const wBar = norm360(el.wBar + el.wBarRate * T)
  const node = norm360(el.node + el.nodeRate * T)
  const M = norm360(L - wBar) * DEG2RAD
  const w = (wBar - node) * DEG2RAD
  const inc = el.i * DEG2RAD
  const nodeRad = node * DEG2RAD

  const E = solveKepler(M, e)
  const xp = el.a * (Math.cos(E) - e)
  const yp = el.a * Math.sqrt(1 - e * e) * Math.sin(E)

  const cosW = Math.cos(w)
  const sinW = Math.sin(w)
  const cosO = Math.cos(nodeRad)
  const sinO = Math.sin(nodeRad)
  const cosI = Math.cos(inc)
  const sinI = Math.sin(inc)

  const x = (cosW * cosO - sinW * sinO * cosI) * xp + (-sinW * cosO - cosW * sinO * cosI) * yp
  const y = (cosW * sinO + sinW * cosO * cosI) * xp + (-sinW * sinO + cosW * cosO * cosI) * yp
  const z = (sinW * sinI) * xp + (cosW * sinI) * yp
  return [x, y, z]
}

function computeSunLongitude(T: number): number {
  const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T)
  const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T) * DEG2RAD
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M)
  return norm360(L0 + C)
}

function computeMoonLongitude(T: number): number {
  const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T)
  const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * DEG2RAD
  const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T) * DEG2RAD
  const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * DEG2RAD
  const F = norm360(93.272095 + 483202.0175233 * T - 0.0036539 * T * T) * DEG2RAD

  const correction =
    6.288774 * Math.sin(Mp) +
    1.274027 * Math.sin(2 * D - Mp) +
    0.658314 * Math.sin(2 * D) +
    0.213618 * Math.sin(2 * Mp) -
    0.185116 * Math.sin(M) -
    0.114332 * Math.sin(2 * F) +
    0.058793 * Math.sin(2 * D - 2 * Mp) +
    0.057066 * Math.sin(2 * D - M - Mp) +
    0.053322 * Math.sin(2 * D + Mp) +
    0.045758 * Math.sin(2 * D - M) -
    0.040923 * Math.sin(M - Mp) -
    0.03472 * Math.sin(D) -
    0.030383 * Math.sin(M + Mp)

  return norm360(Lp + correction)
}

function computePlanetGeocentricLongitude(el: OrbitalElements, T: number): number {
  const [xe, ye] = heliocentricXYZ(EARTH_ELEMENTS, T)
  const [xp, yp] = heliocentricXYZ(el, T)
  return norm360(Math.atan2(yp - ye, xp - xe) * RAD2DEG)
}

function computeAscAndMc(jd: number, latDeg: number, lonDeg: number): { asc: number; mc: number } {
  const T = (jd - 2451545.0) / 36525.0
  // 格林尼治恒星时 (deg)
  const gmst = norm360(
    280.46061837 +
      360.98564736629 * (jd - 2451545.0) +
      0.000387933 * T * T -
      (T * T * T) / 38710000
  )
  const lst = norm360(gmst + lonDeg) * DEG2RAD
  const eps = (23.439291 - 0.0130042 * T) * DEG2RAD
  const lat = latDeg * DEG2RAD

  // 天顶 MC
  const mc = norm360(Math.atan2(Math.sin(lst), Math.cos(lst) * Math.cos(eps)) * RAD2DEG)

  // 上升点 ASC（标准黄道东升交点公式）
  const ascY = Math.cos(lst)
  const ascX = -(Math.sin(lst) * Math.cos(eps) + Math.tan(lat) * Math.sin(eps))
  const asc = norm360(Math.atan2(ascY, ascX) * RAD2DEG)

  return { asc, mc }
}

const ASPECT_DEFS: Array<{
  type: AspectInfo['type']
  symbol: AspectInfo['symbol']
  angle: number
  orb: number
  nature: AspectInfo['nature']
}> = [
  { type: '合相', symbol: '☌', angle: 0, orb: 8, nature: 'neutral' },
  { type: '六分', symbol: '⚹', angle: 60, orb: 5, nature: 'harmonious' },
  { type: '四分', symbol: '□', angle: 90, orb: 7, nature: 'challenging' },
  { type: '三分', symbol: '△', angle: 120, orb: 7, nature: 'harmonious' },
  { type: '对分', symbol: '☍', angle: 180, orb: 8, nature: 'challenging' },
]

export function calculateNatalChart(
  dateTimeStr: string,
  city: CityLocation
): NatalChart | null {
  const match = dateTimeStr.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const hour = Number(match[4])
  const minute = Number(match[5])
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null
  }

  const effectiveTzOffset = resolveCityTzOffset(city, year, month, day, hour, minute)
  const localHour = hour + minute / 60
  const utcHour = localHour - effectiveTzOffset
  const jd = toJulianDay(year, month, day, utcHour)
  const T = (jd - 2451545.0) / 36525.0
  const TNext = (jd + 1 - 2451545.0) / 36525.0

  const { asc, mc } = computeAscAndMc(jd, city.lat, city.lon)
  const houseCusps = Array.from({ length: 12 }, (_, idx) => norm360(asc + idx * 30))

  const getHouse = (lon: number) => Math.floor(norm360(lon - asc) / 30) + 1
  const makeSignMeta = (lon: number) => {
    const sign = ZODIAC_SIGNS[Math.floor(lon / 30) % 12]
    const degInSign = lon % 30
    return { sign, degInSign, degreeText: formatDegreeInSign(degInSign) }
  }

  const rawPlanets: Array<{ id: string; name: string; symbol: string; lon: number; nextLon: number }> = [
    { id: 'sun', name: '太阳', symbol: '☉', lon: computeSunLongitude(T), nextLon: computeSunLongitude(TNext) },
    { id: 'moon', name: '月亮', symbol: '☽', lon: computeMoonLongitude(T), nextLon: computeMoonLongitude(TNext) },
    ...PLANET_ELEMENTS.map((el) => ({
      id: el.id,
      name: el.name,
      symbol: el.symbol,
      lon: computePlanetGeocentricLongitude(el, T),
      nextLon: computePlanetGeocentricLongitude(el, TNext),
    })),
  ]

  const planets: PlanetPosition[] = rawPlanets.map((p) => {
    const { sign, degInSign, degreeText } = makeSignMeta(p.lon)
    let diff = p.nextLon - p.lon
    if (diff > 180) diff -= 360
    if (diff < -180) diff += 360
    return {
      id: p.id,
      name: p.name,
      symbol: p.symbol,
      longitude: p.lon,
      sign,
      degreeInSign: degInSign,
      degreeText,
      house: getHouse(p.lon),
      retrograde: p.id !== 'sun' && p.id !== 'moon' && diff < 0,
    }
  })

  const elements: Record<ZodiacElement, number> = { 火: 0, 土: 0, 风: 0, 水: 0 }
  const modalities: Record<ZodiacModality, number> = { 开创: 0, 固定: 0, 变动: 0 }
  for (const p of planets) {
    elements[p.sign.element] += 1
    modalities[p.sign.modality] += 1
  }

  const aspects: AspectInfo[] = []
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const p1 = planets[i]
      const p2 = planets[j]
      let sep = Math.abs(p1.longitude - p2.longitude)
      if (sep > 180) sep = 360 - sep
      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(sep - def.angle)
        if (orb <= def.orb) {
          aspects.push({
            planet1: p1.name,
            planet2: p2.name,
            symbol1: p1.symbol,
            symbol2: p2.symbol,
            lon1: p1.longitude,
            lon2: p2.longitude,
            type: def.type,
            symbol: def.symbol,
            angle: def.angle,
            orb: Number(orb.toFixed(1)),
            nature: def.nature,
          })
          break
        }
      }
    }
  }
  aspects.sort((a, b) => a.orb - b.orb)

  const ascMeta = makeSignMeta(asc)
  const mcMeta = makeSignMeta(mc)

  return {
    dateTimeText: `${match[1]}-${match[2]}-${match[3]} ${match[4]}:${match[5]}`,
    locationName: city.name,
    lat: city.lat,
    lon: city.lon,
    tzOffset: effectiveTzOffset,
    ascendant: { longitude: asc, sign: ascMeta.sign, degreeText: ascMeta.degreeText },
    midheaven: { longitude: mc, sign: mcMeta.sign, degreeText: mcMeta.degreeText },
    houseCusps,
    planets,
    aspects,
    elements,
    modalities,
  }
}

export function formatNatalChartSummary(chart: NatalChart): string {
  const sun = chart.planets[0]
  const moon = chart.planets[1]
  const planetLines = chart.planets.map(
    (p) =>
      `- ${p.symbol} ${p.name}：${p.sign.name} ${p.degreeText}（第 ${p.house} 宫${p.retrograde ? ' · 逆行 ℞' : ''}）`
  )
  const topAspects = chart.aspects
    .slice(0, 12)
    .map(
      (a) =>
        `- ${a.planet1} ${a.symbol}${a.type} ${a.planet2}（容许度 ${a.orb}°）`
    )

  return [
    `出生时间：${chart.dateTimeText}（UTC${chart.tzOffset >= 0 ? '+' : ''}${chart.tzOffset}）`,
    `出生地点：${chart.locationName}（纬度 ${chart.lat.toFixed(2)}°，经度 ${chart.lon.toFixed(2)}°）`,
    `核心三巨头：太阳 ${sun.sign.name} ${sun.degreeText}（第${sun.house}宫） · 月亮 ${moon.sign.name} ${moon.degreeText}（第${moon.house}宫） · 上升 ${chart.ascendant.sign.name} ${chart.ascendant.degreeText}`,
    `天顶 MC：${chart.midheaven.sign.name} ${chart.midheaven.degreeText}`,
    `四大元素分布：火 ${chart.elements.火} · 土 ${chart.elements.土} · 风 ${chart.elements.风} · 水 ${chart.elements.水}`,
    `三模式分布：开创 ${chart.modalities.开创} · 固定 ${chart.modalities.固定} · 变动 ${chart.modalities.变动}`,
    '',
    '十大行星落座与宫位（等宫制）：',
    ...planetLines,
    '',
    '主要相位（按紧密度排序）：',
    ...(topAspects.length > 0 ? topAspects : ['- 无显著主要相位']),
  ].join('\n')
}
