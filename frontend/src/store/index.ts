import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ApiStyle = 'chat' | 'responses' | 'messages'
export type ThemePreset = 'paper' | 'celadon' | 'starlight' | 'amethyst'
export type ReadingStyle = 'classic' | 'healing' | 'direct'
export type AppLocale = 'zh-CN' | 'zh-TW' | 'en'

export function isDarkThemePreset(preset: ThemePreset): boolean {
  return preset === 'starlight' || preset === 'amethyst'
}

export interface PurchaseLink {
  label: string
  url: string
}

export interface ApiPreset {
  id: string
  name: string
  api_base: string
  default_model?: string
  models?: string[]
  purchase_url?: string
  purchase_urls?: PurchaseLink[]
  api_style?: ApiStyle
}

interface CustomOpenAISettings {
  enable: boolean
  presetId?: string
  baseUrl: string
  apiKey: string
  model: string
  apiStyle: ApiStyle
  temperature: number
  reasoningEffort: string
}

export interface Settings {
  fetched: boolean
  error: string | null
  user_name?: string
  login_type?: string
  enable_login?: boolean
  enable_rate_limit?: boolean
  rate_limit?: string
  user_rate_limit?: string
  ad_client?: string
  ad_slot?: string
  default_api_base?: string
  default_model?: string
  purchase_url?: string
  api_presets?: ApiPreset[]
  model_list?: string[]
  purchase_urls?: PurchaseLink[]
}

interface GlobalState {
  isDark: boolean
  themePreset: ThemePreset
  readingStyle: ReadingStyle
  locale: AppLocale
  jwt: string
  settings: Settings
  customOpenAISettings: CustomOpenAISettings
  toggleDark: () => void
  setThemePreset: (preset: ThemePreset) => void
  setReadingStyle: (style: ReadingStyle) => void
  setLocale: (locale: AppLocale) => void
  setJwt: (jwt: string) => void
  setSettings: (settings: Partial<Settings>) => void
  setCustomOpenAISettings: (settings: Partial<CustomOpenAISettings>) => void
}

export const useGlobalState = create<GlobalState>()(
  persist(
    (set) => ({
      isDark: false,
      themePreset: 'paper',
      readingStyle: 'classic',
      locale: 'zh-CN',
      jwt: '',
      settings: { fetched: false, error: null },
      customOpenAISettings: {
        enable: false,
        presetId: '',
        baseUrl: '',
        apiKey: '',
        model: '',
        apiStyle: 'chat',
        temperature: 0.9,
        reasoningEffort: '',
      },
      toggleDark: () =>
        set((state) => {
          const nextDark = !state.isDark
          const nextPreset: ThemePreset = nextDark
            ? state.themePreset === 'celadon'
              ? 'amethyst'
              : 'starlight'
            : state.themePreset === 'amethyst'
              ? 'celadon'
              : 'paper'
          return { isDark: nextDark, themePreset: nextPreset }
        }),
      setThemePreset: (preset) =>
        set({
          themePreset: preset,
          isDark: isDarkThemePreset(preset),
        }),
      setReadingStyle: (readingStyle) => set({ readingStyle }),
      setLocale: (locale) => set({ locale }),
      setJwt: (jwt) => set({ jwt }),
      setSettings: (settings) =>
        set((state) => ({ settings: { ...state.settings, ...settings } })),
      setCustomOpenAISettings: (settings) =>
        set((state) => ({
          customOpenAISettings: { ...state.customOpenAISettings, ...settings },
        })),
    }),
    {
      name: 'global-state',
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<GlobalState>
        const hasThemePreset =
          persisted.themePreset === 'paper' ||
          persisted.themePreset === 'celadon' ||
          persisted.themePreset === 'starlight' ||
          persisted.themePreset === 'amethyst'
        const resolvedPreset: ThemePreset = hasThemePreset
          ? persisted.themePreset!
          : persisted.isDark
            ? 'starlight'
            : 'paper'
        const resolvedReadingStyle: ReadingStyle =
          persisted.readingStyle === 'classic' ||
          persisted.readingStyle === 'healing' ||
          persisted.readingStyle === 'direct'
            ? persisted.readingStyle
            : 'classic'
        const resolvedLocale: AppLocale =
          persisted.locale === 'zh-CN' ||
          persisted.locale === 'zh-TW' ||
          persisted.locale === 'en'
            ? persisted.locale
            : 'zh-CN'
        return {
          ...currentState,
          ...persisted,
          themePreset: resolvedPreset,
          isDark: isDarkThemePreset(resolvedPreset),
          readingStyle: resolvedReadingStyle,
          locale: resolvedLocale,
        }
      },
    }
  )
)
