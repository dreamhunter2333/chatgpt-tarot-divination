import { KeyboardEvent } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import { toast } from 'sonner'

const CONFIG = getDivinationOption('name')!

export default function NamePage() {
  const [prompt, setPrompt] = useLocalStorage('name_prompt', '')
  const divination = useDivination('name')

  const handleSubmit = () => {
    const trimmed = prompt.trim()
    if (!trimmed) {
      toast.error('请输入要测算的完整姓名')
      return
    }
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
      onStop={divination.stop}
      onRetry={divination.retry}
      canRetry={divination.canRetry}
      submitLabel="测算姓名"
      promptSummary={prompt.trim()}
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
          将从天格、人格、地格、外格、总格与五行音义综合解读，按 Enter 快捷提交。
        </p>
      </div>
    </DivinationWorkspace>
  )
}
