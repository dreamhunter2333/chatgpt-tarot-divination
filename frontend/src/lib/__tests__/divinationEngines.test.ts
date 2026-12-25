import { describe, expect, it } from 'vitest'
import { calculateMayaKin } from '../maya'
import { calculateQimenChart } from '../qimen'
import { calculateFengshuiChart, calculateLifeGua } from '../fengshui'
import { formatAstroDiceSummary, rollAstroDice } from '../astroDice'
import { drawOracleAnswer, formatOracleSummary } from '../oracleBook'
import { getDailyPersonalInsight, getDayStemFromDate } from '../dailyFortune'
import { calculateNumerology } from '../numerology'
import { PRESET_CITIES } from '../astrology'
import { calculateHumanDesign, longitudeToGateLine } from '../humanDesign'

describe('Mayan Tzolkin Engine', () => {
  it('computes known anchor 2012-12-21 as Kin 207 (Crystal Blue Hand)', () => {
    const profile = calculateMayaKin('2012-12-21')
    expect(profile).not.toBeNull()
    expect(profile?.kin).toBe(207)
    expect(profile?.seal.name).toBe('蓝手')
    expect(profile?.tone.name).toBe('水晶')
  })

  it('rejects impossible calendar dates like 2024-02-31', () => {
    expect(calculateMayaKin('2024-02-31')).toBeNull()
    expect(calculateMayaKin('2023-02-29')).toBeNull()
    expect(calculateMayaKin('2024-02-29')).not.toBeNull()
  })
})

describe('Qimen Dunjia Engine', () => {
  it('switches solar term strictly at exact JieQi moment instead of midnight', () => {
    // 2025 冬至在 2025-12-21 23:03:05，因此 00:00 仍属大雪阴遁，23:30 进入冬至阳遁
    const before = calculateQimenChart('2025-12-21T00:00')
    const after = calculateQimenChart('2025-12-21T23:30')
    expect(before).not.toBeNull()
    expect(after).not.toBeNull()
    expect(before?.jieQi).toBe('大雪')
    expect(before?.isYang).toBe(false)
    expect(after?.jieQi).toBe('冬至')
    expect(after?.isYang).toBe(true)
  })

  it('populates all 9 palaces with stars, doors, and deities', () => {
    const chart = calculateQimenChart('2026-12-25T18:15')
    expect(chart).not.toBeNull()
    expect(Object.keys(chart!.palaces)).toHaveLength(9)
    expect(chart!.palaces[5].earthStem).toBeTruthy()
    expect(chart!.summary).toContain('九宫排盘')
  })
})

describe('Bazhai Fengshui Engine', () => {
  it('calculates male and female life gua accurately including center-5 mapping', () => {
    // 1996: 1+9+9+6=25->7; male 11-7=4(巽), female 4+7=11->2(坤)
    expect(calculateLifeGua(1996, '男').key).toBe('xun')
    expect(calculateLifeGua(1996, '女').key).toBe('kun')
  })

  it('generates 4 auspicious and 4 inauspicious sectors', () => {
    const chart = calculateFengshuiChart(1996, '男', 'kan', '居家住宅 / 卧室')
    expect(chart.matched).toBe(true) // 巽(东四) × 坎(东四)
    const sectors = Object.values(chart.sectors)
    expect(sectors.filter((s) => s.houseStar.auspicious)).toHaveLength(4)
    expect(sectors.filter((s) => !s.houseStar.auspicious)).toHaveLength(4)
  })
})

describe('Astro Dice, Oracle Book, Daily Fortune & Numerology', () => {
  it('rolls valid astro dice faces', () => {
    const roll = rollAstroDice()
    expect(roll.planet.name).toBeTruthy()
    expect(roll.sign.name).toBeTruthy()
    expect(roll.house.name).toBeTruthy()
    expect(formatAstroDiceSummary(roll)).toContain('行星骰')
  })

  it('draws valid oracle book answers', () => {
    const ans = drawOracleAnswer()
    expect(ans.number).toBeGreaterThanOrEqual(1)
    expect(formatOracleSummary(ans)).toContain(ans.text)
  })

  it('computes daily personal ten-god insight from birth date and today pillars', () => {
    expect(getDayStemFromDate('1900-01-01')).toBe('甲')
    const insight = getDailyPersonalInsight('1900-01-01', '丙午年 · 庚子月 · 癸酉日')
    expect(insight).not.toBeNull()
    expect(insight?.natalStem).toBe('甲')
    expect(insight?.todayStem).toBe('癸')
    expect(insight?.tenGod).toBe('正印')
  })

  it('computes Pythagorean numerology life path', () => {
    const num = calculateNumerology('1996-08-17')
    expect(num).not.toBeNull()
    expect(num?.lifePathNumber).toBe(5)
  })
})

describe('Human Design Engine', () => {
  it('maps Rave Mandala gate 41 starting at 302 degrees Aquarius', () => {
    expect(longitudeToGateLine(302.1)).toEqual({ gate: 41, line: 1 })
    expect(longitudeToGateLine(307.0)).toEqual({ gate: 41, line: 6 })
  })

  it('calculates valid Human Design chart with 9 centers partitioned', () => {
    const chart = calculateHumanDesign('1996-08-17T14:30', PRESET_CITIES[0])
    expect(chart).not.toBeNull()
    expect(chart!.definedCenters.length + chart!.openCenters.length).toBe(9)
    expect(chart!.profile).toMatch(/^[1-6]\/[1-6]$/)
    expect(chart!.summary).toContain('能量类型')
  })

  it('solves exact 88-degree solar arc for Design epoch (2000-09-22T18:00 Beijing -> 2/4)', () => {
    const chart = calculateHumanDesign('2000-09-22T18:00', PRESET_CITIES[0])
    expect(chart).not.toBeNull()
    expect(chart!.profile).toBe('2/4')
    expect(chart!.designSun).toEqual({ gate: 15, line: 4 })
  })
})
