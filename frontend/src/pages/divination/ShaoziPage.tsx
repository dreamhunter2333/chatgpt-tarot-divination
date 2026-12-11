import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DateTimeFields } from '@/components/DateTimeFields'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { calculateShaozi, formatShaoziSummary, parseLocalDateTimeParts } from '@/lib/shaozi'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import { Clock } from 'lucide-react'

const CONFIG = getDivinationOption('shaozi')!

function formatLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export default function ShaoziPage() {
  const [birthday, setBirthday] = useLocalStorage('shaozi_birthday', '2000-08-17T00:00')
  const [sex, setSex] = useLocalStorage<'男' | '女'>('shaozi_sex', '男')
  const [submittedSummary, setSubmittedSummary] = useState('')
  const divination = useDivination('shaozi')

  const calc = useMemo(() => calculateShaozi(birthday, sex), [birthday, sex])
  const liveSummary = calc
    ? `本命码 ${calc.primaryCode} · ${calc.preHeaven.name} → ${calc.postHeaven.name}`
    : birthday

  const handleSubmit = () => {
    if (!calc) return
    const parts = parseLocalDateTimeParts(birthday)
    if (!parts) return
    const pad = (n: number) => String(n).padStart(2, '0')
    const formattedBirthday =
      `${parts.year}-${pad(parts.month)}-${pad(parts.day)} ` +
      `${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}`

    const codeSummary = formatShaoziSummary(calc, formattedBirthday)
    setSubmittedSummary(liveSummary)

    divination.onSubmit({
      prompt: `${calc.pillars.join(' ')} · 本命码 ${calc.primaryCode} · ${calc.preHeaven.name}`,
      shaozi: {
        birthday: formattedBirthday,
        sex,
        code_summary: codeSummary,
      },
    })
  }

  return (
    <DivinationWorkspace
      divinationType="shaozi"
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
      submitLabel="解读神数密码"
      promptSummary={submittedSummary || liveSummary}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="shaozi-year" className="text-sm font-medium">
            公历出生日期与时间
          </Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setBirthday(formatLocalDateTimeInput(new Date()))}
            className="h-7 px-2 gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <Clock className="h-3 w-3" />
            此刻
          </Button>
        </div>
        <DateTimeFields
          mode="datetime"
          value={birthday}
          onChange={setBirthday}
          idPrefix="shaozi"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="shaozi-sex" className="text-sm font-medium">性别</Label>
        <Select value={sex} onValueChange={(v) => setSex(v as '男' | '女')}>
          <SelectTrigger id="shaozi-sex" className="h-11 rounded-xl">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="男">男（乾造）</SelectItem>
            <SelectItem value="女">女（坤造）</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 实时邵子神数密码与前后天命卦排盘结果 */}
      {calc ? (
        <div className="rounded-xl border border-border/80 bg-muted/35 p-3.5 space-y-3">
          {/* 核心四位八进制密码 */}
          <div className="grid grid-cols-2 gap-2.5 text-center">
            <div className="rounded-xl bg-card border border-primary/30 py-2.5 px-2">
              <div className="text-[11px] text-muted-foreground">本命卦数密码（八进制）</div>
              <div className="text-xl font-mono-data font-semibold text-primary tracking-[0.2em] mt-1">
                {calc.primaryCode}
              </div>
            </div>
            <div className="rounded-xl bg-card border border-border/70 py-2.5 px-2">
              <div className="text-[11px] text-muted-foreground">运限卦数密码（八进制）</div>
              <div className="text-xl font-mono-data font-semibold text-foreground tracking-[0.2em] mt-1">
                {calc.fortuneCode}
              </div>
            </div>
          </div>

          {/* 先天命卦 & 后天命卦 */}
          <div className="grid grid-cols-2 gap-2.5 text-center">
            <div className="rounded-lg bg-card/85 border border-border/60 py-2 px-2">
              <div className="text-[11px] text-muted-foreground">
                先天命卦 · 元堂第{calc.yuanTangYao}爻
              </div>
              <div className="font-serif-display text-sm font-semibold text-foreground mt-0.5">
                {calc.preHeaven.upper.symbol}{calc.preHeaven.lower.symbol} {calc.preHeaven.name}
              </div>
            </div>
            <div className="rounded-lg bg-card/85 border border-border/60 py-2 px-2">
              <div className="text-[11px] text-muted-foreground">后天命卦（变卦）</div>
              <div className="font-serif-display text-sm font-semibold text-foreground mt-0.5">
                {calc.postHeaven.upper.symbol}{calc.postHeaven.lower.symbol} {calc.postHeaven.name}
              </div>
            </div>
          </div>

          {/* 河洛天地数与四柱配数明细 */}
          <div className="pt-2 border-t border-border/50 space-y-1.5 text-xs text-muted-foreground">
            <div className="flex items-center justify-between font-mono-data">
              <span>天数：{calc.heavenSum}（余 {calc.heavenRemainder}）</span>
              <span>地数：{calc.earthSum}（余 {calc.earthRemainder}）</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center pt-1">
              {calc.pillarBreakdown.map((item) => (
                <div
                  key={item.label}
                  className="rounded-md bg-card/70 border border-border/50 py-1 px-1"
                >
                  <div className="text-[10px] text-muted-foreground">{item.label}</div>
                  <div className="font-serif-display text-xs font-semibold text-foreground">
                    {item.ganzhi}
                  </div>
                  <div className="text-[10px] font-mono-data text-muted-foreground">
                    {item.stemNum}/{item.branchNums[0]}·{item.branchNums[1]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-xs text-destructive">请选择有效的出生日期与时间</p>
      )}
    </DivinationWorkspace>
  )
}
