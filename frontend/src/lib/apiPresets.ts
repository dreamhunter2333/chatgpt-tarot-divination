import type { ApiPreset, ApiStyle, ModelOption, Settings } from '@/store'

export const CUSTOM_PRESET_ID = '__custom__'
export const CUSTOM_MODEL_VALUE = '__custom__'

const DEFAULT_OPENAI_BASE = 'https://api.openai.com/v1'
const DEFAULT_OPENAI_MODEL_OPTIONS: ModelOption[] = [
  { model: 'gpt-4o-mini', api_style: 'chat' },
  { model: 'gpt-4o', api_style: 'chat' },
  { model: 'gpt-4.1', api_style: 'chat' },
  { model: 'gpt-4.1-mini', api_style: 'chat' },
  { model: 'o4-mini', api_style: 'responses' },
]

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

export function resolveValidApiStyle(style?: string): ApiStyle {
  if (style === 'responses' || style === 'messages') return style
  return 'chat'
}

export function inferApiStyleForModel(model: string): ApiStyle {
  const lower = model.trim().toLowerCase()
  const base = lower.split('/').pop() || lower
  if (base.startsWith('claude') || lower.includes('claude-')) {
    return 'messages'
  }
  if (
    base.startsWith('o1') ||
    base.startsWith('o3') ||
    base.startsWith('o4') ||
    base.includes('codex')
  ) {
    return 'responses'
  }
  return 'chat'
}

function dedupeModelOptions(items: readonly ModelOption[]): ModelOption[] {
  const result: ModelOption[] = []
  const seen = new Set<string>()
  for (const item of items) {
    const model = (item.model ?? '').trim()
    if (!model || seen.has(model)) continue
    seen.add(model)
    result.push({
      model,
      api_style: resolveValidApiStyle(item.api_style),
    })
  }
  return result
}

function stringsToModelOptions(models: readonly (string | undefined)[]): ModelOption[] {
  const opts: ModelOption[] = []
  for (const raw of models) {
    const model = (raw ?? '').trim()
    if (!model) continue
    opts.push({
      model,
      api_style: inferApiStyleForModel(model),
    })
  }
  return dedupeModelOptions(opts)
}

export function resolveEffectivePresets(settings: Settings): ApiPreset[] {
  if (settings.api_presets && settings.api_presets.length > 0) {
    return settings.api_presets
  }

  const defaultBase = (settings.default_api_base || DEFAULT_OPENAI_BASE).trim()
  const defaultModel = (settings.default_model || 'gpt-5.6-terra').trim()
  const defaultOptions = dedupeModelOptions([
    ...(defaultModel
      ? [{ model: defaultModel, api_style: inferApiStyleForModel(defaultModel) }]
      : []),
    ...(settings.model_options ?? []),
    ...stringsToModelOptions(settings.model_list ?? []),
  ])
  const defaultPurchaseUrl =
    settings.purchase_url && isSafeHttpUrl(settings.purchase_url)
      ? settings.purchase_url.trim()
      : ''

  if (normalizeUrl(defaultBase) === normalizeUrl(DEFAULT_OPENAI_BASE)) {
    const mergedOptions = dedupeModelOptions([
      ...defaultOptions,
      ...DEFAULT_OPENAI_MODEL_OPTIONS,
    ])
    return [
      {
        id: 'default',
        api_base: defaultBase,
        default_model: mergedOptions[0]?.model || defaultModel,
        models: mergedOptions.map((o) => o.model),
        model_options: mergedOptions,
        purchase_url: defaultPurchaseUrl || 'https://platform.openai.com/api-keys',
      },
    ]
  }

  return [
    {
      id: 'default',
      api_base: defaultBase,
      default_model: defaultOptions[0]?.model || defaultModel,
      models: defaultOptions.map((o) => o.model),
      model_options: defaultOptions,
      purchase_url: defaultPurchaseUrl,
    },
    {
      id: 'openai',
      api_base: DEFAULT_OPENAI_BASE,
      default_model: DEFAULT_OPENAI_MODEL_OPTIONS[0].model,
      models: DEFAULT_OPENAI_MODEL_OPTIONS.map((o) => o.model),
      model_options: DEFAULT_OPENAI_MODEL_OPTIONS,
      purchase_url: 'https://platform.openai.com/api-keys',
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

export function resolveAvailableModelOptions(
  selectedPreset: ApiPreset | undefined,
  presets: readonly ApiPreset[],
  settings: Settings,
): ModelOption[] {
  if (selectedPreset) {
    if (selectedPreset.model_options && selectedPreset.model_options.length > 0) {
      return dedupeModelOptions(selectedPreset.model_options)
    }
    return stringsToModelOptions([
      selectedPreset.default_model,
      ...(selectedPreset.models ?? []),
    ])
  }

  return dedupeModelOptions([
    ...(settings.model_options ?? []),
    ...stringsToModelOptions([settings.default_model, ...(settings.model_list ?? [])]),
    ...presets.flatMap((p) =>
      p.model_options && p.model_options.length > 0
        ? p.model_options
        : stringsToModelOptions([p.default_model, ...(p.models ?? [])]),
    ),
  ])
}

export function resolveApiStyleForModel(
  model: string,
  modelOptions: readonly ModelOption[],
): ApiStyle {
  const matched = modelOptions.find((opt) => opt.model === model)
  return matched ? resolveValidApiStyle(matched.api_style) : inferApiStyleForModel(model)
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
