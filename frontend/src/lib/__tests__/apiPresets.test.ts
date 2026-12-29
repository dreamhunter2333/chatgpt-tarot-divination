import { describe, expect, it } from 'vitest'
import {
  CUSTOM_PRESET_ID,
  resolveAvailableModels,
  resolveEffectivePresets,
  resolvePurchaseLinks,
  resolveSelectedPresetId,
} from '../apiPresets'
import type { Settings } from '@/store'

describe('API Presets Resolver', () => {
  it('falls back to default + OpenAI presets when backend omits api_presets', () => {
    const settings: Settings = {
      fetched: true,
      error: null,
      default_api_base: 'https://proxy.example.com/v1',
      default_model: 'gpt-5.6-terra',
      purchase_url: 'https://shop.example.com',
    }

    const presets = resolveEffectivePresets(settings)
    expect(presets).toHaveLength(2)
    expect(presets[0].id).toBe('default')
    expect(presets[0].api_base).toBe('https://proxy.example.com/v1')
    expect(presets[0].models).toContain('gpt-5.6-terra')
    expect(presets[0].purchase_urls).toEqual([
      { label: '获取 API KEY', url: 'https://shop.example.com' },
    ])
    expect(presets[1].id).toBe('openai')
    expect(presets[1].api_base).toBe('https://api.openai.com/v1')
  })

  it('disambiguates presets sharing the same api_base via presetId and falls back to custom', () => {
    const settings: Settings = {
      fetched: true,
      error: null,
      default_api_base: 'https://api.openai.com/v1',
      default_model: 'gpt-5.6-terra',
    }
    const presets = resolveEffectivePresets(settings)

    expect(
      resolveSelectedPresetId(presets, {
        presetId: 'openai',
        baseUrl: 'https://api.openai.com/v1',
      }),
    ).toBe('openai')

    expect(
      resolveSelectedPresetId(presets, {
        presetId: '',
        baseUrl: '',
      }),
    ).toBe('default')

    expect(
      resolveSelectedPresetId(presets, {
        presetId: '',
        baseUrl: 'https://custom-gateway.example.com/v1',
      }),
    ).toBe(CUSTOM_PRESET_ID)

    expect(
      resolveSelectedPresetId(presets, {
        presetId: CUSTOM_PRESET_ID,
        baseUrl: 'https://api.openai.com/v1',
      }),
    ).toBe(CUSTOM_PRESET_ID)
  })

  it('resolves models and filters unsafe purchase URLs', () => {
    const settings: Settings = {
      fetched: true,
      error: null,
      api_presets: [
        {
          id: 'default',
          name: '默认服务',
          api_base: 'https://relay.example.com/v1',
          default_model: 'claude-4',
          models: ['claude-4', 'gpt-5.6-terra'],
          purchase_urls: [
            { label: '官方通道', url: 'https://buy.example.com' },
            { label: 'XSS', url: 'javascript:alert(1)' },
            { label: '重复链接', url: 'https://buy.example.com' },
          ],
          api_style: 'messages',
        },
      ],
      model_list: ['extra-model'],
      purchase_urls: [{ label: '全局购买', url: 'https://global.example.com' }],
    }

    const presets = resolveEffectivePresets(settings)
    expect(resolveAvailableModels(presets[0], presets, settings)).toEqual([
      'claude-4',
      'gpt-5.6-terra',
    ])
    expect(resolveAvailableModels(undefined, presets, settings)).toEqual([
      'extra-model',
      'claude-4',
      'gpt-5.6-terra',
    ])

    expect(resolvePurchaseLinks(presets[0], settings)).toEqual([
      { label: '官方通道', url: 'https://buy.example.com' },
    ])
    expect(
      resolvePurchaseLinks(
        { id: 'empty', name: '无链接服务', api_base: 'https://empty.example.com/v1' },
        settings,
      ),
    ).toEqual([])
    expect(resolvePurchaseLinks(undefined, settings)).toEqual([
      { label: '全局购买', url: 'https://global.example.com' },
    ])
  })
})
