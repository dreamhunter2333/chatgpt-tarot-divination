import fs from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'
import { DIVINATION_OPTIONS } from '../constants'
import {
  DEFAULT_SITE_URL,
  extractDivinationKeys,
  generateSitemapXml,
} from '../sitemap'

describe('Sitemap build-time generator', () => {
  it('extracts the exact same divination keys as runtime DIVINATION_OPTIONS', () => {
    const constantsPath = path.resolve(__dirname, '../constants.ts')
    const source = fs.readFileSync(constantsPath, 'utf-8')
    const extracted = extractDivinationKeys(source)
    const runtimeKeys = DIVINATION_OPTIONS.map((item) => item.key)

    expect(extracted).toEqual(runtimeKeys)
    expect(extracted.length).toBeGreaterThan(0)
  })

  it('ignores comments, handles quoted/escaped keys, and ignores nested objects', () => {
    const sample = `
      // export const DIVINATION_OPTIONS = []
      /* export const DIVINATION_OPTIONS = [{ key: 'commented_decl' }] */
      export const DIVINATION_OPTIONS = [
        // { key: 'commented_single' },
        /* { key: 'commented_block' }, */
        {
          'key': '\\x74arot',
          description: "example key: 'fake_in_string'",
          nested: { key: 'fake_nested' },
        },
        {
          key: 'ziwei',
          title: '紫微斗数',
        },
        {
          "key": "birth-chart",
          title: '星盘',
        },
      ] as const
    `
    expect(extractDivinationKeys(sample)).toEqual(['tarot', 'ziwei', 'birth-chart'])
  })

  it('omits <lastmod> when not explicitly supplied and rejects unsupported entries', () => {
    const xmlWithoutLastmod = generateSitemapXml({
      siteUrl: '   ',
      divinationKeys: ['tarot'],
    })
    expect(xmlWithoutLastmod).not.toContain('<lastmod>')
    expect(xmlWithoutLastmod).toContain(`<loc>${DEFAULT_SITE_URL}/divination/tarot</loc>`)

    const concatSample = `
      export const DIVINATION_OPTIONS = [
        { key: 'ta' + 'rot', title: '塔罗牌' },
      ]
    `
    expect(() => extractDivinationKeys(concatSample)).toThrow(/static string literal/i)

    const missingKeySample = `
      export const DIVINATION_OPTIONS = [
        { title: '缺少 key' },
      ]
    `
    expect(() => extractDivinationKeys(missingKeySample)).toThrow(/missing.*key/i)

    const spreadSample = `
      export const DIVINATION_OPTIONS = [
        { key: 'tarot', ...overrides },
      ]
    `
    expect(() => extractDivinationKeys(spreadSample)).toThrow(/object spread/i)

    const computedSample = `
      export const DIVINATION_OPTIONS = [
        { key: 'tarot', [dynamicProp]: 'override' },
      ]
    `
    expect(() => extractDivinationKeys(computedSample)).toThrow(/computed property/i)
  })

  it('generates valid sitemap XML covering all divination routes and static pages', () => {
    const keys = DIVINATION_OPTIONS.map((item) => item.key)
    const xml = generateSitemapXml({
      siteUrl: `${DEFAULT_SITE_URL}/`,
      divinationKeys: keys,
      lastmod: '2026-12-26',
    })

    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>')
    expect(xml).toContain(`<loc>${DEFAULT_SITE_URL}/</loc>`)
    expect(xml).toContain(`<loc>${DEFAULT_SITE_URL}/about</loc>`)
    expect(xml).toContain(`<loc>${DEFAULT_SITE_URL}/settings</loc>`)
    expect(xml).toContain('<lastmod>2026-12-26</lastmod>')

    for (const key of keys) {
      expect(xml).toContain(`<loc>${DEFAULT_SITE_URL}/divination/${key}</loc>`)
    }

    // Almanac updates daily
    expect(xml).toMatch(
      new RegExp(
        `<loc>${DEFAULT_SITE_URL.replace(/\./g, '\\.')}/divination/almanac</loc>\\s*<lastmod>2026-12-26</lastmod>\\s*<changefreq>daily</changefreq>`,
      ),
    )

    // No duplicate <loc> entries
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
    expect(new Set(locs).size).toBe(locs.length)
    expect(locs.length).toBe(keys.length + 3)
  })

  it('throws when DIVINATION_OPTIONS cannot be parsed', () => {
    expect(() => extractDivinationKeys('export const OTHER = []')).toThrow(
      /DIVINATION_OPTIONS/,
    )
    expect(() =>
      extractDivinationKeys('export const DIVINATION_OPTIONS = [\n]\n'),
    ).toThrow(/No divination keys/)
  })
})
