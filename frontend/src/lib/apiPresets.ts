import type { ApiPreset, ApiStyle, PurchaseLink, Settings } from '@/store'

export const CUSTOM_PRESET_ID = '__custom__'
export const CUSTOM_MODEL_VALUE = '__custom__'

const DEFAULT_OPENAI_BASE = 'https://api.openai.com/v1'
const DEFAULT_OPENAI_MODELS = ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1', 'gpt-4.1-mini', 'o4-mini']

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim())
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function normalizeUrl(url: string): string {
  return url.trim().replace(/\/+$/, '')
}

function dedupeStrings(items: readonly (string | undefined)[]): string[] {
  const result: string[] = []
  const seen = new Set<string>()
  for (const raw of items) {
    const val = (raw ?? '').trim()
    if (val && !seen.has(val)) {
      seen.add(val)
      result.push(val)
    }
  }
  return result
}

function dedupePurchaseLinks(links: readonly PurchaseLink[]): PurchaseLink[] {
  const result: PurchaseLink[] = []
  const seen = new Set<string>()
  for (const link of links) {
    const url = (link.url ?? '').trim()
    if (!isSafeHttpUrl(url) || seen.has(url)) continue
    seen.add(url)
    result.push({
      label: (link.label ?? '').trim() || '获取 API KEY',
      url,
    })
  }
  return result
}

export function resolveValidApiStyle(style?: string): ApiStyle {
  if (style === 'responses' || style === 'messages') return style
  return 'chat'
}

export function resolveEffectivePresets(settings: Settings): ApiPreset[] {
  if (settings.api_presets && settings.api_presets.length > 0) {
    return settings.api_presets
  }

  const defaultBase = (settings.default_api_base || DEFAULT_OPENAI_BASE).trim()
  const defaultModel = (settings.default_model || 'gpt-5.6-terra').trim()
  const defaultModels = dedupeStrings([defaultModel, ...(settings.model_list ?? [])])
  const defaultLinks = dedupePurchaseLinks([
    ...(settings.purchase_url ? [{ label: '获取 API KEY', url: settings.purchase_url }] : []),
    ...(settings.purchase_urls ?? []),
  ])

  return [
    {
      id: 'default',
      name: '默认服务',
      api_base: defaultBase,
      default_model: defaultModels[0] || defaultModel,
      models: defaultModels,
      purchase_url: defaultLinks[0]?.url || '',
      purchase_urls: defaultLinks,
      api_style: 'chat',
    },
    {
      id: 'openai',
      name: 'OpenAI',
      api_base: DEFAULT_OPENAI_BASE,
      default_model: DEFAULT_OPENAI_MODELS[0],
      models: DEFAULT_OPENAI_MODELS,
      purchase_url: 'https://platform.openai.com/api-keys',
      purchase_urls: [{ label: 'OpenAI API Keys', url: 'https://platform.openai.com/api-keys' }],
      api_style: 'chat',
    },
  ]
}

export function resolveSelectedPresetId(
  presets: readonly ApiPreset[],
  saved: { presetId?: string; baseUrl?: string },
): string {
  if (saved.presetId === CUSTOM_PRESET_ID) {
    return CUSTOM_PRESET_ID
  }

  const trimmedBase = normalizeUrl(saved.baseUrl || '')
  if (saved.presetId) {
    const matchedById = presets.find((p) => p.id === saved.presetId)
    if (matchedById && (!trimmedBase || normalizeUrl(matchedById.api_base) === trimmedBase)) {
      return matchedById.id
    }
  }

  if (!trimmedBase) {
    return presets[0]?.id ?? CUSTOM_PRESET_ID
  }

  const matchedByUrl = presets.find((p) => normalizeUrl(p.api_base) === trimmedBase)
  return matchedByUrl ? matchedByUrl.id : CUSTOM_PRESET_ID
}

export function resolveAvailableModels(
  selectedPreset: ApiPreset | undefined,
  presets: readonly ApiPreset[],
  settings: Settings,
): string[] {
  if (selectedPreset) {
    const presetModels = dedupeStrings([
      selectedPreset.default_model,
      ...(selectedPreset.models ?? []),
    ])
    if (presetModels.length > 0) return presetModels
  }

  return dedupeStrings([
    ...(settings.model_list ?? []),
    settings.default_model,
    ...presets.flatMap((p) => [p.default_model, ...(p.models ?? [])]),
  ])
}

export function resolvePurchaseLinks(
  selectedPreset: ApiPreset | undefined,
  settings: Settings,
): PurchaseLink[] {
  if (selectedPreset) {
    const presetLinks = dedupePurchaseLinks([
      ...(selectedPreset.purchase_urls ?? []),
      ...(selectedPreset.purchase_url
        ? [{ label: '获取 API KEY', url: selectedPreset.purchase_url }]
        : []),
    ])
    if (presetLinks.length > 0) return presetLinks
  }

  return dedupePurchaseLinks([
    ...(settings.purchase_urls ?? []),
    ...(settings.purchase_url ? [{ label: '获取 API KEY', url: settings.purchase_url }] : []),
  ])
}
