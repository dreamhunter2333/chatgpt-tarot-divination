import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ApiStyle = 'chat' | 'responses' | 'messages'
export type ThemePreset = 'paper' | 'celadon' | 'starlight' | 'amethyst'
export type ReadingStyle = 'classic' | 'healing' | 'direct'

export function isDarkThemePreset(preset: ThemePreset): boolean {
  return preset === 'starlight' || preset === 'amethyst'
}

interface CustomOpenAISettings {
  enable: boolean
  baseUrl: string
  apiKey: string
  model: string
  apiStyle: ApiStyle
  temperature: number
  reasoningEffort: string
}

interface Settings {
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
}

interface GlobalState {
  isDark: boolean
  themePreset: ThemePreset
  readingStyle: ReadingStyle
  jwt: string
  settings: Settings
  customOpenAISettings: CustomOpenAISettings
  toggleDark: () => void
  setThemePreset: (preset: ThemePreset) => void
  setReadingStyle: (style: ReadingStyle) => void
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
      jwt: '',
      settings: { fetched: false, error: null },
      customOpenAISettings: {
        enable: false,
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
        return {
          ...currentState,
          ...persisted,
          themePreset: resolvedPreset,
          isDark: isDarkThemePreset(resolvedPreset),
          readingStyle: resolvedReadingStyle,
        }
      },
    }
  )
)
