import type FunctionalAstrolabe from 'iztro/lib/astro/FunctionalAstrolabe'

export function formatPalaceName(name: string): string {
  return name.endsWith('宫') ? name : `${name}宫`
}

/**
 * 将 iztro 星盘对象序列化为发给大模型的精准命盘摘要
 */
export function formatAstrolabeSummary(astrolabe: FunctionalAstrolabe, sex: string): string {
  const header = [
    `性别：${sex}`,
    `公历：${astrolabe.solarDate}（${astrolabe.time} ${astrolabe.timeRange}）`,
    `农历：${astrolabe.lunarDate}（生肖：${astrolabe.zodiac}，星座：${astrolabe.sign}）`,
    `四柱：${astrolabe.chineseDate}`,
    `五行局：${astrolabe.fiveElementsClass}｜命主：${astrolabe.soul}｜身主：${astrolabe.body}`,
  ].join('\n')

  const palaceLines = astrolabe.palaces.map((p) => {
    const major =
      p.majorStars.length > 0
        ? p.majorStars
            .map(
              (s) =>
                `${s.name}${s.brightness ? `(${s.brightness})` : ''}${s.mutagen ? `[化${s.mutagen}]` : ''}`
            )
            .join('、')
        : '无主星（空宫）'
    const minor =
      p.minorStars.length > 0
        ? p.minorStars
            .map((s) => `${s.name}${s.mutagen ? `[化${s.mutagen}]` : ''}`)
            .join('、')
        : '无'
    const bodyTag = p.isBodyPalace ? '【身宫】' : ''
    const decadal = p.decadal?.range ? `${p.decadal.range[0]}-${p.decadal.range[1]}岁` : ''
    return `- ${formatPalaceName(p.name)}${bodyTag}（${p.heavenlyStem}${p.earthlyBranch}，大限${decadal}）：主星[${major}]；辅星[${minor}]`
  })

  return `${header}\n\n十二宫星盘：\n${palaceLines.join('\n')}`
}
