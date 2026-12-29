import type { ApiPreset, ApiStyle, Settings } from '@/store'

export const CUSTOM_PRESET_ID = '__custom__'
export const CUSTOM_MODEL_VALUE = '__custom__'

const DEFAULT_OPENAI_BASE = 'https://api.openai.com/v1'
const DEFAULT_OPENAI_MODELS = ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1', 'gpt-4.1-mini', 'o4-mini']

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim())
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      !parsed.username &&
      !parsed.password
    )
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
  const defaultPurchaseUrl =
    settings.purchase_url && isSafeHttpUrl(settings.purchase_url)
      ? settings.purchase_url.trim()
      : ''

  if (normalizeUrl(defaultBase) === normalizeUrl(DEFAULT_OPENAI_BASE)) {
    const mergedModels = dedupeStrings([...defaultModels, ...DEFAULT_OPENAI_MODELS])
    return [
      {
        id: 'default',
        name: defaultBase,
        api_base: defaultBase,
        default_model: mergedModels[0] || defaultModel,
        models: mergedModels,
        purchase_url: defaultPurchaseUrl || 'https://platform.openai.com/api-keys',
        api_style: 'chat',
      },
    ]
  }

  return [
    {
      id: 'default',
      name: defaultBase,
      api_base: defaultBase,
      default_model: defaultModels[0] || defaultModel,
      models: defaultModels,
      purchase_url: defaultPurchaseUrl,
      api_style: 'chat',
    },
    {
      id: 'openai',
      name: DEFAULT_OPENAI_BASE,
      api_base: DEFAULT_OPENAI_BASE,
      default_model: DEFAULT_OPENAI_MODELS[0],
      models: DEFAULT_OPENAI_MODELS,
      purchase_url: 'https://platform.openai.com/api-keys',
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
    return dedupeStrings([
      selectedPreset.default_model,
      ...(selectedPreset.models ?? []),
    ])
  }

  return dedupeStrings([
    ...(settings.model_list ?? []),
    settings.default_model,
    ...presets.flatMap((p) => [p.default_model, ...(p.models ?? [])]),
  ])
}

/**
 * 1:1 purchase URL linked strictly to the currently selected API preset.
 * Returns empty string when the preset has no purchase URL or when custom API base is selected.
 */
export function resolvePresetPurchaseUrl(selectedPreset: ApiPreset | undefined): string {
  if (!selectedPreset?.purchase_url) return ''
  const trimmed = selectedPreset.purchase_url.trim()
  return isSafeHttpUrl(trimmed) ? trimmed : ''
}
