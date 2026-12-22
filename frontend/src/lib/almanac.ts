export interface AlmanacDayInfo {
  dateStr: string
  solarText: string
  lunarText: string
  pillars: string
  zodiac: string
  yi: string[]
  ji: string[]
  chong: string
  sha: string
  pengzu: string
}

export interface AuspiciousCandidate {
  dateStr: string
  lunarShort: string
  matchedTags: string[]
}

export const ALMANAC_SCENES = [
  { id: 'all', label: '综合日常', keywords: [] as string[], coreKeywords: [] as string[] },
  { id: 'marry', label: '嫁娶领证', keywords: ['嫁娶', '订盟', '纳采'], coreKeywords: ['嫁娶'] },
  { id: 'move', label: '搬家入宅', keywords: ['移徙', '入宅', '安床'], coreKeywords: ['移徙', '入宅'] },
  { id: 'business', label: '开业签约', keywords: ['开市', '交易', '立券', '签约'], coreKeywords: ['开市', '交易', '立券'] },
  { id: 'travel', label: '出行远行', keywords: ['出行', '赴任'], coreKeywords: ['出行'] },
  { id: 'renovate', label: '动土装修', keywords: ['动土', '修造', '安门'], coreKeywords: ['动土', '修造'] },
] as const

export async function getAlmanacDay(dateStr: string): Promise<AlmanacDayInfo | null> {
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  const { Solar } = await import('lunar-javascript')
  const solar = Solar.fromYmdHms(year, month, day, 12, 0, 0)
  const lunar = solar.getLunar()
  const eightChar = lunar.getEightChar()

  return {
    dateStr: `${match[1]}-${match[2]}-${match[3]}`,
    solarText: `${year}年${month}月${day}日`,
    lunarText: `${lunar.getYearInGanZhi()}年${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
    pillars: `${eightChar.getYear()}年 ${eightChar.getMonth()}月 ${eightChar.getDay()}日`,
    zodiac: lunar.getYearShengXiao(),
    yi: lunar.getDayYi(),
    ji: lunar.getDayJi(),
    chong: lunar.getDayChongDesc(),
    sha: lunar.getDaySha(),
    pengzu: `${lunar.getPengZuGan()} · ${lunar.getPengZuZhi()}`,
  }
}

export async function scanAuspiciousDays(
  sceneKeywords: readonly string[],
  coreKeywords: readonly string[] = [],
  daysAhead = 30
): Promise<AuspiciousCandidate[]> {
  if (sceneKeywords.length === 0) return []
  const { Solar } = await import('lunar-javascript')
  const results: AuspiciousCandidate[] = []
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')

  for (let offset = 0; offset < daysAhead; offset++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
    const solar = Solar.fromYmdHms(d.getFullYear(), d.getMonth() + 1, d.getDate(), 12, 0, 0)
    const lunar = solar.getLunar()
    const yi = lunar.getDayYi()
    const ji = lunar.getDayJi()
    // 若场景核心事项明确出现在当日忌项中，则不作为推荐吉日
    if (coreKeywords.some((kw) => ji.includes(kw))) {
      continue
    }
    const matched = sceneKeywords.filter((kw) => yi.includes(kw))
    if (matched.length > 0) {
      results.push({
        dateStr: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
        lunarShort: `${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
        matchedTags: matched,
      })
      if (results.length >= 6) break
    }
  }
  return results
}

export function formatAlmanacSummary(info: AlmanacDayInfo): string {
  return [
    `公历：${info.solarText}`,
    `农历：${info.lunarText}（${info.zodiac}年）`,
    `干支：${info.pillars}`,
    `宜：${info.yi.join('、') || '无'}`,
    `忌：${info.ji.join('、') || '无'}`,
    `冲煞：冲${info.chong} · 煞${info.sha}`,
    `彭祖百忌：${info.pengzu}`,
  ].join('\n')
}
