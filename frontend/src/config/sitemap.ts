export const DEFAULT_SITE_URL = 'https://divination.awsl.uk'

export interface SitemapEntry {
  path: string
  changefreq: 'daily' | 'weekly' | 'monthly'
  priority: string
}

export interface GenerateSitemapOptions {
  siteUrl?: string
  divinationKeys: readonly string[]
  lastmod?: string
}

const HIGH_PRIORITY_KEYS = new Set([
  'human_design',
  'tarot',
  'fusion',
  'qimen',
  'astro_dice',
  'maya',
  'fengshui',
  'ziwei',
  'astrology',
  'birthday',
  'liuyao',
  'runes',
  'xiaoliuren',
  'guanyin',
  'numerology',
  'lenormand',
  'synastry',
  'almanac',
])

const DAILY_KEYS = new Set(['almanac'])

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function normalizeSiteUrl(siteUrl: string): string {
  return siteUrl.trim().replace(/\/+$/, '')
}

function sliceArrayLiteral(source: string, openBracketIndex: number): string {
  let depth = 0
  let inSingle = false
  let inDouble = false
  let inTemplate = false
  let escaped = false

  for (let i = openBracketIndex; i < source.length; i++) {
    const ch = source[i]
    const next = source[i + 1]

    if (escaped) {
      escaped = false
      continue
    }

    if (inSingle) {
      if (ch === '\\') escaped = true
      else if (ch === "'") inSingle = false
      continue
    }
    if (inDouble) {
      if (ch === '\\') escaped = true
      else if (ch === '"') inDouble = false
      continue
    }
    if (inTemplate) {
      if (ch === '\\') escaped = true
      else if (ch === '`') inTemplate = false
      continue
    }

    // Skip single-line and block comments
    if (ch === '/' && next === '/') {
      const nl = source.indexOf('\n', i + 2)
      i = nl === -1 ? source.length : nl
      continue
    }
    if (ch === '/' && next === '*') {
      const end = source.indexOf('*/', i + 2)
      i = end === -1 ? source.length : end + 1
      continue
    }

    if (ch === "'") inSingle = true
    else if (ch === '"') inDouble = true
    else if (ch === '`') inTemplate = true
    else if (ch === '[') depth++
    else if (ch === ']') {
      depth--
      if (depth === 0) {
        return source.slice(openBracketIndex + 1, i)
      }
    }
  }

  throw new Error('Unterminated DIVINATION_OPTIONS array literal')
}

/**
 * Extract top-level object `key` string literals from `DIVINATION_OPTIONS` array body,
 * skipping comments, nested structures, and string literal contents so commented-out
 * entries or text containing `key: '...'` are never misidentified as routes.
 */
function extractTopLevelObjectKeys(arrayBody: string): string[] {
  const keys: string[] = []
  const seen = new Set<string>()
  let braceDepth = 0
  let bracketDepth = 0
  let i = 0

  const skipString = (quote: string): string => {
    let value = ''
    i++ // skip opening quote
    while (i < arrayBody.length) {
      const ch = arrayBody[i]
      if (ch === '\\') {
        if (i + 1 < arrayBody.length) {
          value += arrayBody[i + 1]
          i += 2
        } else {
          i++
        }
        continue
      }
      if (ch === quote) {
        i++ // skip closing quote
        break
      }
      value += ch
      i++
    }
    return value
  }

  const skipWhitespaceAndComments = () => {
    while (i < arrayBody.length) {
      const ch = arrayBody[i]
      const next = arrayBody[i + 1]
      if (/\s/.test(ch)) {
        i++
        continue
      }
      if (ch === '/' && next === '/') {
        const nl = arrayBody.indexOf('\n', i + 2)
        i = nl === -1 ? arrayBody.length : nl + 1
        continue
      }
      if (ch === '/' && next === '*') {
        const end = arrayBody.indexOf('*/', i + 2)
        i = end === -1 ? arrayBody.length : end + 2
        continue
      }
      break
    }
  }

  while (i < arrayBody.length) {
    skipWhitespaceAndComments()
    if (i >= arrayBody.length) break

    const ch = arrayBody[i]

    if (ch === "'" || ch === '"' || ch === '`') {
      skipString(ch)
      continue
    }

    if (ch === '{') {
      braceDepth++
      i++
      continue
    }
    if (ch === '}') {
      braceDepth = Math.max(0, braceDepth - 1)
      i++
      continue
    }
    if (ch === '[') {
      bracketDepth++
      i++
      continue
    }
    if (ch === ']') {
      bracketDepth = Math.max(0, bracketDepth - 1)
      i++
      continue
    }

    // Match top-level property `key: '...'` inside each DIVINATION_OPTIONS item object
    if (braceDepth === 1 && bracketDepth === 0 && /[A-Za-z_$]/.test(ch)) {
      const identStart = i
      while (i < arrayBody.length && /[A-Za-z0-9_$]/.test(arrayBody[i])) {
        i++
      }
      const ident = arrayBody.slice(identStart, i)
      if (ident === 'key') {
        skipWhitespaceAndComments()
        if (arrayBody[i] === ':') {
          i++
          skipWhitespaceAndComments()
          const quote = arrayBody[i]
          if (quote !== "'" && quote !== '"') {
            throw new Error(
              'DIVINATION_OPTIONS item `key` must be a single or double quoted string literal',
            )
          }
          const keyVal = skipString(quote)
          skipWhitespaceAndComments()
          const trailing = arrayBody[i]
          if (trailing !== ',' && trailing !== '}') {
            throw new Error(
              `Unsupported non-literal expression for DIVINATION_OPTIONS key starting with "${keyVal}"`,
            )
          }
          if (!/^[a-z0-9_-]+$/.test(keyVal)) {
            throw new Error(`Invalid divination route key "${keyVal}"`)
          }
          if (!seen.has(keyVal)) {
            seen.add(keyVal)
            keys.push(keyVal)
          }
        }
      }
      continue
    }

    i++
  }

  return keys
}

/**
 * Extract all divination keys from `src/config/constants.ts` (`DIVINATION_OPTIONS`)
 * so `vite.config.ts` can generate `sitemap.xml` at build time without importing React/icon modules.
 */
export function extractDivinationKeys(constantsSource: string): string[] {
  const startMatch = /export\s+const\s+DIVINATION_OPTIONS\b[^=]*=\s*\[/.exec(constantsSource)
  if (!startMatch) {
    throw new Error('Failed to locate DIVINATION_OPTIONS in src/config/constants.ts')
  }

  const openBracketIndex = startMatch.index + startMatch[0].length - 1
  const arrayBody = sliceArrayLiteral(constantsSource, openBracketIndex)
  const keys = extractTopLevelObjectKeys(arrayBody)

  if (keys.length === 0) {
    throw new Error('No divination keys extracted from DIVINATION_OPTIONS')
  }

  return keys
}

export function buildSitemapEntries(divinationKeys: readonly string[]): SitemapEntry[] {
  const entries: SitemapEntry[] = [
    { path: '/', changefreq: 'daily', priority: '1.0' },
  ]

  for (const key of divinationKeys) {
    entries.push({
      path: `/divination/${key}`,
      changefreq: DAILY_KEYS.has(key) ? 'daily' : 'weekly',
      priority: HIGH_PRIORITY_KEYS.has(key) ? '0.9' : '0.85',
    })
  }

  entries.push(
    { path: '/about', changefreq: 'monthly', priority: '0.6' },
    { path: '/settings', changefreq: 'monthly', priority: '0.3' },
  )

  return entries
}

export function generateSitemapXml(options: GenerateSitemapOptions): string {
  const baseUrl = normalizeSiteUrl(options.siteUrl || DEFAULT_SITE_URL)
  const entries = buildSitemapEntries(options.divinationKeys)

  const urlNodes = entries
    .map(({ path, changefreq, priority }) => {
      const loc = `${baseUrl}${path === '/' ? '/' : path}`
      return [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        ...(options.lastmod ? [`    <lastmod>${escapeXml(options.lastmod)}</lastmod>`] : []),
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${priority}</priority>`,
        '  </url>',
      ].join('\n')
    })
    .join('\n')

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlNodes,
    '</urlset>',
    '',
  ].join('\n')
}
