import { KeyboardEvent, useMemo, useState } from 'react'
import { Solar } from 'lunar-javascript'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { DateTimeFields } from '@/components/DateTimeFields'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { parseLocalDateTimeParts } from '@/lib/shaozi'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import { toast } from 'sonner'

const CONFIG = getDivinationOption('name')!

export default function NamePage() {
  const [prompt, setPrompt] = useLocalStorage('name_prompt', '')
  const [withBirthday, setWithBirthday] = useState(false)
  const [birthday, setBirthday] = useLocalStorage('birthday', '2000-08-17T00:00')
  const [submittedSummary, setSubmittedSummary] = useState('')
  const divination = useDivination('name')

  const pillarsText = useMemo(() => {
    if (!withBirthday) return ''
    try {
      const parts = parseLocalDateTimeParts(birthday)
      if (!parts) return ''
      const solar = Solar.fromYmdHms(
        parts.year,
        parts.month,
        parts.day,
        parts.hour,
        parts.minute,
        parts.second
      )
      const ec = solar.getLunar().getEightChar()
      return `${ec.getYear()} ${ec.getMonth()} ${ec.getDay()} ${ec.getTime()}`
    } catch {
      return ''
    }
  }, [withBirthday, birthday])

  const liveSummary =
    withBirthday && pillarsText
      ? `${prompt.trim()} · 八字 ${pillarsText}`
      : prompt.trim()

  const handleSubmit = () => {
    const trimmed = prompt.trim()
    if (!trimmed) {
      toast.error('请输入要测算评分的完整姓名')
      return
    }

    if (withBirthday) {
      const parts = parseLocalDateTimeParts(birthday)
      if (!parts) {
        toast.error('请选择有效的出生日期与时间')
        return
      }
      const pad = (n: number) => String(n).padStart(2, '0')
      const formattedBirthday =
        `${parts.year}-${pad(parts.month)}-${pad(parts.day)} ` +
        `${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}`

      setSubmittedSummary(pillarsText ? `${trimmed} · 八字 ${pillarsText}` : trimmed)
      divination.onSubmit({
        prompt: trimmed,
        birthday: formattedBirthday,
      })
      return
    }

    setSubmittedSummary(trimmed)
    divination.onSubmit({
      prompt: trimmed,
    })
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !divination.loading && !divination.streaming) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <DivinationWorkspace
      divinationType="name"
      title={CONFIG.title}
      description={CONFIG.description}
      icon={CONFIG.icon}
      result={divination.result}
      error={divination.error}
      loading={divination.loading}
      resultLoading={divination.resultLoading}
      streaming={divination.streaming}
      elapsedMs={divination.elapsedMs}
      showDrawer={divination.showDrawer}
      setShowDrawer={divination.setShowDrawer}
      onSubmit={handleSubmit}
      onFollowUp={divination.askFollowUp}
      onStop={divination.stop}
      onRetry={divination.retry}
      canRetry={divination.canRetry}
      submitLabel="测算并评分"
      promptSummary={submittedSummary || liveSummary}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="name-input" className="text-sm font-medium">
            完整姓名
          </Label>
          <span className="text-xs text-muted-foreground font-mono-data">
            {prompt.length} / 10
          </span>
        </div>
        <Input
          id="name-input"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="请输入中文姓名，如：林清玄"
          maxLength={10}
          className="h-11"
        />
        <p className="text-xs text-muted-foreground leading-relaxed">
          将从五格数理、三才配置、字义音律、字形结构与八字契合五个维度给出 0–100 综合评分。
        </p>
      </div>

      {/* 可选：结合生辰八字进行五行契合度评分 */}
      <div className="rounded-xl border border-border/75 bg-muted/30 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <Label htmlFor="name-with-birthday" className="text-sm font-medium cursor-pointer">
              结合生辰八字评分
            </Label>
            <p className="text-xs text-muted-foreground">
              开启后将按四柱五行喜忌评判姓名契合度
            </p>
          </div>
          <Switch
            id="name-with-birthday"
            checked={withBirthday}
            onCheckedChange={setWithBirthday}
          />
        </div>

        {withBirthday && (
          <div className="space-y-2 pt-2 border-t border-border/50">
            <DateTimeFields
              mode="datetime"
              value={birthday}
              onChange={setBirthday}
              idPrefix="name-bazi"
            />
            {pillarsText && (
              <p className="text-xs text-muted-foreground font-mono-data">
                四柱：{pillarsText}
              </p>
            )}
          </div>
        )}
      </div>
    </DivinationWorkspace>
  )
}
