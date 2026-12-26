import ts from 'typescript'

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

function unwrapExpression(node: ts.Expression): ts.Expression {
  let current = node
  while (
    ts.isAsExpression(current) ||
    ts.isSatisfiesExpression(current) ||
    ts.isParenthesizedExpression(current) ||
    ts.isNonNullExpression(current)
  ) {
    current = current.expression
  }
  return current
}

function getPropertyNameText(name: ts.PropertyName): string | null {
  if (
    ts.isIdentifier(name) ||
    ts.isStringLiteral(name) ||
    ts.isNoSubstitutionTemplateLiteral(name)
  ) {
    return name.text
  }
  return null
}

/**
 * Parse `DIVINATION_OPTIONS` from `src/config/constants.ts` using the TypeScript AST
 * so `vite.config.ts` can generate `sitemap.xml` at build time without importing React/icon modules.
 */
export function extractDivinationKeys(constantsSource: string): string[] {
  const sourceFile = ts.createSourceFile(
    'constants.ts',
    constantsSource,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  )

  let optionsArray: ts.ArrayLiteralExpression | null = null

  for (const stmt of sourceFile.statements) {
    if (!ts.isVariableStatement(stmt)) continue
    const isExported = stmt.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    if (!isExported) continue

    for (const decl of stmt.declarationList.declarations) {
      if (ts.isIdentifier(decl.name) && decl.name.text === 'DIVINATION_OPTIONS') {
        if (!decl.initializer) {
          throw new Error('DIVINATION_OPTIONS has no initializer')
        }
        const unwrapped = unwrapExpression(decl.initializer)
        if (!ts.isArrayLiteralExpression(unwrapped)) {
          throw new Error('DIVINATION_OPTIONS must be initialized with an array literal')
        }
        optionsArray = unwrapped
        break
      }
    }
    if (optionsArray) break
  }

  if (!optionsArray) {
    throw new Error('Failed to locate exported DIVINATION_OPTIONS in src/config/constants.ts')
  }

  const keys: string[] = []
  const seen = new Set<string>()

  for (let idx = 0; idx < optionsArray.elements.length; idx++) {
    const rawElem = optionsArray.elements[idx]
    if (ts.isSpreadElement(rawElem)) {
      throw new Error(`DIVINATION_OPTIONS[${idx}] cannot use spread syntax`)
    }
    const elem = unwrapExpression(rawElem)
    if (!ts.isObjectLiteralExpression(elem)) {
      throw new Error(`DIVINATION_OPTIONS[${idx}] must be an object literal`)
    }

    let keyProp: ts.PropertyAssignment | null = null
    for (const prop of elem.properties) {
      if (ts.isSpreadAssignment(prop)) {
        throw new Error(`DIVINATION_OPTIONS[${idx}] cannot use object spread`)
      }
      if ('name' in prop && prop.name !== undefined && ts.isComputedPropertyName(prop.name)) {
        throw new Error(`DIVINATION_OPTIONS[${idx}] cannot use computed property names`)
      }
      if (ts.isShorthandPropertyAssignment(prop) && prop.name.text === 'key') {
        throw new Error(`DIVINATION_OPTIONS[${idx}].key must be a static string literal`)
      }
      if (ts.isPropertyAssignment(prop) && getPropertyNameText(prop.name) === 'key') {
        if (keyProp) {
          throw new Error(`DIVINATION_OPTIONS[${idx}] has duplicate "key" properties`)
        }
        keyProp = prop
      }
    }

    if (!keyProp) {
      throw new Error(`DIVINATION_OPTIONS[${idx}] is missing a string literal "key" property`)
    }

    const valueNode = unwrapExpression(keyProp.initializer)
    if (!ts.isStringLiteral(valueNode) && !ts.isNoSubstitutionTemplateLiteral(valueNode)) {
      throw new Error(
        `DIVINATION_OPTIONS[${idx}].key must be a static string literal (non-literal expression is unsupported)`,
      )
    }

    const keyVal = valueNode.text
    if (!/^[a-z0-9_-]+$/.test(keyVal)) {
      throw new Error(`Invalid divination route key "${keyVal}" at DIVINATION_OPTIONS[${idx}]`)
    }

    if (!seen.has(keyVal)) {
      seen.add(keyVal)
      keys.push(keyVal)
    }
  }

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
  const baseUrl = normalizeSiteUrl(options.siteUrl ?? '') || DEFAULT_SITE_URL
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
