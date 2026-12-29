import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { DivinationCardHeader } from '@/components/DivinationCardHeader'
import { useGlobalState, type ApiStyle } from '@/store'
import {
  CUSTOM_MODEL_VALUE,
  CUSTOM_PRESET_ID,
  resolveApiStyleForModel,
  resolveAvailableModelOptions,
  resolveEffectivePresets,
  resolvePresetPurchaseUrl,
  resolveSelectedPresetId,
} from '@/lib/apiPresets'
import { Save, Settings as SettingsIcon, ExternalLink, CheckCircle2, BookOpen, ArrowRight } from 'lucide-react'
import { GithubIcon } from '@/components/GithubIcon'

export default function SettingsPage() {
  const { customOpenAISettings, setCustomOpenAISettings, settings } = useGlobalState()

  const presets = useMemo(() => resolveEffectivePresets(settings), [settings])

  const [tempSettings, setTempSettings] = useState({
    enable: false,
    presetId: '',
    baseUrl: '',
    apiKey: '',
    model: '',
    apiStyle: 'chat' as ApiStyle,
    temperature: 0.9,
    reasoningEffort: '',
  })
  const [useCustomModelInput, setUseCustomModelInput] = useState(false)

  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const resolvedPresetId = resolveSelectedPresetId(presets, customOpenAISettings)
    const matchedPreset = presets.find((p) => p.id === resolvedPresetId)
    const resolvedBaseUrl =
      customOpenAISettings.baseUrl ||
      matchedPreset?.api_base ||
      settings.default_api_base ||
      ''
    const resolvedModel =
      customOpenAISettings.model ||
      matchedPreset?.default_model ||
      settings.default_model ||
      ''
    const availableModelOptions = resolveAvailableModelOptions(matchedPreset, presets, settings)
    const availableModelNames = availableModelOptions.map((opt) => opt.model)
    const hasSavedCustomConfig = Boolean(
      customOpenAISettings.presetId ||
      customOpenAISettings.baseUrl ||
      customOpenAISettings.apiKey ||
      customOpenAISettings.model,
    )
    const resolvedApiStyle = hasSavedCustomConfig
      ? customOpenAISettings.apiStyle || 'chat'
      : resolveApiStyleForModel(resolvedModel, availableModelOptions)

    setTempSettings({
      enable: customOpenAISettings.enable,
      presetId: resolvedPresetId,
      baseUrl: resolvedBaseUrl,
      apiKey: customOpenAISettings.apiKey || '',
      model: resolvedModel,
      apiStyle: resolvedApiStyle,
      temperature: customOpenAISettings.temperature ?? 0.9,
      reasoningEffort: customOpenAISettings.reasoningEffort || '',
    })
    setUseCustomModelInput(Boolean(resolvedModel) && !availableModelNames.includes(resolvedModel))
  }, [customOpenAISettings, settings, presets])

  const selectedPreset = useMemo(
    () => presets.find((p) => p.id === tempSettings.presetId),
    [presets, tempSettings.presetId],
  )

  const isCustomPreset = tempSettings.presetId === CUSTOM_PRESET_ID || !selectedPreset

  const availableModelOptions = useMemo(
    () => resolveAvailableModelOptions(selectedPreset, presets, settings),
    [selectedPreset, presets, settings],
  )

  const purchaseUrl = useMemo(
    () => resolvePresetPurchaseUrl(selectedPreset),
    [selectedPreset],
  )

  const modelSelectValue =
    useCustomModelInput || !availableModelOptions.some((opt) => opt.model === tempSettings.model)
      ? CUSTOM_MODEL_VALUE
      : tempSettings.model

  const handlePresetChange = (nextPresetId: string) => {
    if (nextPresetId === CUSTOM_PRESET_ID) {
      setTempSettings((prev) => ({
        ...prev,
        presetId: CUSTOM_PRESET_ID,
        apiKey: prev.presetId === CUSTOM_PRESET_ID ? prev.apiKey : '',
      }))
      return
    }

    const nextPreset = presets.find((p) => p.id === nextPresetId)
    if (!nextPreset) return

    const nextModelOptions = resolveAvailableModelOptions(nextPreset, presets, settings)
    const nextModel = nextPreset.default_model || nextModelOptions[0]?.model || ''
    const nextApiStyle = nextModel
      ? resolveApiStyleForModel(nextModel, nextModelOptions)
      : tempSettings.apiStyle

    setTempSettings((prev) => ({
      ...prev,
      presetId: nextPreset.id,
      baseUrl: nextPreset.api_base,
      apiKey: prev.presetId === nextPreset.id ? prev.apiKey : '',
      model: nextModel,
      apiStyle: nextApiStyle,
    }))
    setUseCustomModelInput(false)
  }

  const handleModelSelectChange = (value: string) => {
    if (value === CUSTOM_MODEL_VALUE) {
      setUseCustomModelInput(true)
      return
    }
    setUseCustomModelInput(false)
    const nextApiStyle = resolveApiStyleForModel(value, availableModelOptions)
    setTempSettings((prev) => ({
      ...prev,
      model: value,
      apiStyle: nextApiStyle,
    }))
  }

  const openPurchaseLink = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const saveSettings = async () => {
    setLoading(true)
    setSaved(false)
    try {
      setCustomOpenAISettings({
        ...tempSettings,
        baseUrl: tempSettings.baseUrl.trim(),
        model: tempSettings.model.trim(),
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <DivinationCardHeader
      title="API 设置"
      description="选择预设服务或自定义您的 API 配置"
      icon={SettingsIcon}
    >
      <div className="w-full max-w-3xl mx-auto">
        <div className="space-y-4 md:space-y-6">
          <div className="flex items-center justify-between p-3 md:p-4 rounded-lg border bg-muted/50">
            <div className="space-y-0.5">
              <Label htmlFor="enable-custom" className="text-sm md:text-base font-medium">启用自定义 API</Label>
              <p className="text-xs md:text-sm text-muted-foreground">使用您自己的 API 配置</p>
            </div>
            <Switch
              id="enable-custom"
              checked={tempSettings.enable}
              onCheckedChange={(checked) =>
                setTempSettings({ ...tempSettings, enable: checked })
              }
            />
          </div>

          <div className="space-y-2 md:space-y-3">
            <Label htmlFor="api-preset" className="text-sm md:text-base">API 地址</Label>
            <Select
              value={isCustomPreset ? CUSTOM_PRESET_ID : tempSettings.presetId}
              onValueChange={handlePresetChange}
            >
              <SelectTrigger id="api-preset" className="h-11 font-mono">
                <SelectValue placeholder="选择 API 地址" />
              </SelectTrigger>
              <SelectContent>
                {presets.map((preset) => (
                  <SelectItem key={preset.id} value={preset.id} className="font-mono">
                    {preset.api_base}
                  </SelectItem>
                ))}
                <SelectItem value={CUSTOM_PRESET_ID}>自定义 API 地址</SelectItem>
              </SelectContent>
            </Select>
            {isCustomPreset && (
              <Input
                id="base-url"
                value={tempSettings.baseUrl}
                onChange={(e) =>
                  setTempSettings((prev) => ({
                    ...prev,
                    baseUrl: e.target.value,
                    apiKey: '',
                  }))
                }
                placeholder="https://api.openai.com/v1"
                className="h-11 font-mono"
              />
            )}
          </div>

          <div className="space-y-2 md:space-y-3">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="api-key" className="text-sm md:text-base">API 密钥</Label>
              {purchaseUrl && (
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  onClick={() => openPurchaseLink(purchaseUrl)}
                  className="h-auto p-0 gap-1"
                >
                  获取 API KEY
                  <ExternalLink className="h-3 w-3" />
                </Button>
              )}
            </div>
            <Input
              id="api-key"
              type="password"
              value={tempSettings.apiKey}
              onChange={(e) =>
                setTempSettings({ ...tempSettings, apiKey: e.target.value })
              }
              placeholder="sk-..."
              className="h-11 font-mono"
            />
          </div>

          <div className="space-y-2 md:space-y-3">
            <Label htmlFor="model-select" className="text-sm md:text-base">模型</Label>
            <Select value={modelSelectValue} onValueChange={handleModelSelectChange}>
              <SelectTrigger id="model-select" className="h-11">
                <SelectValue placeholder="选择模型" />
              </SelectTrigger>
              <SelectContent>
                {availableModelOptions.map((opt) => (
                  <SelectItem key={opt.model} value={opt.model}>
                    {opt.model} ({opt.api_style})
                  </SelectItem>
                ))}
                <SelectItem value={CUSTOM_MODEL_VALUE}>自定义模型</SelectItem>
              </SelectContent>
            </Select>
            {modelSelectValue === CUSTOM_MODEL_VALUE && (
              <Input
                id="model"
                value={tempSettings.model}
                onChange={(e) =>
                  setTempSettings({ ...tempSettings, model: e.target.value })
                }
                placeholder="gpt-5.6-terra"
                className="h-11"
              />
            )}
          </div>

          <div className="space-y-2 md:space-y-3">
            <Label htmlFor="api-style" className="text-sm md:text-base">API 接口风格</Label>
            <Select
              value={tempSettings.apiStyle}
              onValueChange={(value: ApiStyle) =>
                setTempSettings({ ...tempSettings, apiStyle: value })
              }
            >
              <SelectTrigger id="api-style" className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="chat">chat completions（/v1/chat/completions）</SelectItem>
                <SelectItem value="responses">responses（/v1/responses）</SelectItem>
                <SelectItem value="messages">messages（/v1/messages · Anthropic/Claude）</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs md:text-sm text-muted-foreground">
              OpenAI 兼容接口选 chat，推理模型选 responses，Claude / Anthropic 兼容接口选 messages
            </p>
          </div>

          {tempSettings.apiStyle === 'chat' || tempSettings.apiStyle === 'messages' ? (
            <div className="space-y-2 md:space-y-3">
              <Label htmlFor="temperature" className="text-sm md:text-base">Temperature</Label>
              <Input
                id="temperature"
                type="number"
                min={0}
                max={tempSettings.apiStyle === 'messages' ? 1 : 2}
                step={0.1}
                value={tempSettings.temperature}
                onChange={(e) =>
                  setTempSettings({
                    ...tempSettings,
                    temperature: e.target.value === '' ? 0.9 : Number(e.target.value),
                  })
                }
                className="h-11"
              />
              <p className="text-xs md:text-sm text-muted-foreground">
                {tempSettings.apiStyle === 'messages'
                  ? '0 - 1，越高越发散；超过 1 将自动限制为 1'
                  : '0 - 2，越高越发散；不填则默认 0.9'}
              </p>
            </div>
          ) : (
            <div className="space-y-2 md:space-y-3">
              <Label htmlFor="reasoning-effort" className="text-sm md:text-base">推理强度</Label>
              <Select
                value={tempSettings.reasoningEffort || 'default'}
                onValueChange={(value) =>
                  setTempSettings({
                    ...tempSettings,
                    reasoningEffort: value === 'default' ? '' : value,
                  })
                }
              >
                <SelectTrigger id="reasoning-effort" className="h-11">
                  <SelectValue placeholder="跟随模型默认" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">跟随模型默认</SelectItem>
                  <SelectItem value="none">关闭 reasoning（最快）</SelectItem>
                  <SelectItem value="low">低</SelectItem>
                  <SelectItem value="medium">中</SelectItem>
                  <SelectItem value="high">高</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs md:text-sm text-muted-foreground">
                responses 接口不接受 temperature，改用推理强度控制输出
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end mt-6 md:mt-8">
          <Button
            onClick={saveSettings}
            disabled={loading}
            className="gap-2 w-full md:w-auto"
          >
            {saved ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                已保存
              </>
            ) : loading ? (
              '保存中...'
            ) : (
              <>
                <Save className="h-4 w-4" />
                保存设置
              </>
            )}
          </Button>
        </div>

        {saved && (
          <Alert variant="success" className="animate-in fade-in duration-300 mt-4">
            <AlertDescription className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              设置已成功保存
            </AlertDescription>
          </Alert>
        )}

        <div className="mt-8 pt-6 border-t border-border/60 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>想了解各门占卜术的起源与含义？</span>
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4 shrink-0"
            >
              查看典籍
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
              <GithubIcon className="h-4 w-4 shrink-0" />
              <span>本项目已在 GitHub 开源</span>
            </div>
            <a
              href="https://github.com/dreamhunter2333/chatgpt-tarot-divination"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4 shrink-0"
            >
              GitHub 仓库
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </DivinationCardHeader>
  )
}
