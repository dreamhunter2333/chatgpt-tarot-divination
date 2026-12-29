import { describe, expect, it } from 'vitest'
import {
  CUSTOM_PRESET_ID,
  resolveAvailableModels,
  resolveEffectivePresets,
  resolvePresetPurchaseUrl,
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
    expect(presets[0].purchase_url).toBe('https://shop.example.com')
    expect(presets[1].id).toBe('openai')
    expect(presets[1].api_base).toBe('https://api.openai.com/v1')
    expect(presets[1].purchase_url).toBe('https://platform.openai.com/api-keys')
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

  it('links purchase_url 1:1 to selected preset and filters unsafe URLs', () => {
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
          purchase_url: 'https://buy.example.com',
          api_style: 'messages',
        },
        {
          id: 'unsafe',
          name: 'Unsafe',
          api_base: 'https://unsafe.example.com/v1',
          purchase_url: 'javascript:alert(1)',
        },
        {
          id: 'empty',
          name: 'Empty',
          api_base: 'https://empty.example.com/v1',
          purchase_url: '',
        },
      ],
      model_list: ['extra-model'],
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

    expect(resolvePresetPurchaseUrl(presets[0])).toBe('https://buy.example.com')
    expect(resolvePresetPurchaseUrl(presets[1])).toBe('')
    expect(resolvePresetPurchaseUrl(presets[2])).toBe('')
    expect(resolvePresetPurchaseUrl(undefined)).toBe('')
  })
})
