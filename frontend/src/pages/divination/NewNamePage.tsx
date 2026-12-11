import { useMemo, useState } from 'react'
import { Solar } from 'lunar-javascript'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DateTimeFields } from '@/components/DateTimeFields'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import { toast } from 'sonner'

const CONFIG = getDivinationOption('new_name')!

export default function NewNamePage() {
  const [birthday, setBirthday] = useLocalStorage('birthday', '2000-08-17T00:00')
  const [sex, setSex] = useState('')
  const [surname, setSurname] = useState('')
  const [newNamePrompt, setNewNamePrompt] = useState('')
  const divination = useDivination('new_name')

  const lunarSummary = useMemo(() => {
    try {
      const date = new Date(birthday)
      if (Number.isNaN(date.getTime())) return '日期格式无效'
      const solar = Solar.fromYmdHms(
        date.getFullYear(),
        date.getMonth() + 1,
        date.getDate(),
        date.getHours(),
        date.getMinutes(),
        date.getSeconds()
      )
      const lunar = solar.getLunar()
      const eightChar = lunar.getEightChar()
      return `${lunar.toFullString()}（${eightChar.getYear()} ${eightChar.getMonth()} ${eightChar.getDay()} ${eightChar.getTime()}）`
    } catch {
      return '转换失败'
    }
  }, [birthday])

  const handleSubmit = () => {
    const cleanSurname = surname.trim()
    if (!cleanSurname || !sex) {
      toast.error('请填写姓氏并选择性别')
      return
    }

    const date = new Date(birthday)
    const pad = (n: number) => String(n).padStart(2, '0')
    const formattedBirthday =
      `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
      `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`

    divination.onSubmit({
      prompt: `${cleanSurname} ${sex} ${formattedBirthday}`,
      birthday: formattedBirthday,
      new_name: {
        surname: cleanSurname,
        sex,
        birthday: formattedBirthday,
        new_name_prompt: newNamePrompt.trim(),
      },
    })
  }

  return (
    <DivinationWorkspace
      divinationType="new_name"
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
      submitLabel="生成好名字"
      promptSummary={surname ? `${surname}姓 · ${sex || '未选性别'}` : undefined}
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="newname-surname">姓氏</Label>
          <Input
            id="newname-surname"
            value={surname}
            onChange={(e) => setSurname(e.target.value)}
            placeholder="例如：林"
            maxLength={2}
            className="h-11"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="newname-sex">性别</Label>
          <Select value={sex} onValueChange={setSex}>
            <SelectTrigger id="newname-sex" className="h-11">
              <SelectValue placeholder="请选择" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="男">男</SelectItem>
              <SelectItem value="女">女</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="newname-year">出生日期与时间</Label>
        <DateTimeFields
          mode="datetime"
          value={birthday}
          onChange={setBirthday}
          idPrefix="newname"
        />
        <p className="text-xs text-muted-foreground leading-relaxed">
          农历：{lunarSummary}
        </p>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="newname-extra">附加偏好（可选）</Label>
          <span className="text-xs text-muted-foreground font-mono-data">
            {newNamePrompt.length} / 20
          </span>
        </div>
        <Input
          id="newname-extra"
          value={newNamePrompt}
          onChange={(e) => setNewNamePrompt(e.target.value)}
          maxLength={20}
          placeholder="例如：希望名字带水、典雅诗意"
          className="h-11"
        />
      </div>
    </DivinationWorkspace>
  )
}
