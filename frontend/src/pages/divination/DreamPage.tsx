import { KeyboardEvent } from 'react'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import { toast } from 'sonner'

const CONFIG = getDivinationOption('dream')!

const DREAM_SAMPLES = [
  '梦见自己在天空中自由飞翔',
  '梦见清澈的大海和游动的鱼',
  '梦见回到学生时代参加考试',
  '梦见久未联系的老朋友来访',
]

export default function DreamPage() {
  const [prompt, setPrompt] = useLocalStorage('dream_prompt', '')
  const divination = useDivination('dream')

  const handleSubmit = () => {
    const trimmed = prompt.trim()
    if (!trimmed) {
      toast.error('请先描述您梦到的情景')
      return
    }
    divination.onSubmit({
      prompt: trimmed,
    })
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !divination.loading && !divination.streaming) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <DivinationWorkspace
      divinationType="dream"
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
      submitLabel="解析梦境"
      promptSummary={prompt.trim()}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="dream-prompt" className="text-sm font-medium">
            梦境描述
          </Label>
          <span className="text-xs text-muted-foreground font-mono-data">
            {prompt.length} / 40
          </span>
        </div>
        <Textarea
          id="dream-prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="写下梦中最清晰的人物、意象或情节…"
          maxLength={40}
          rows={4}
          className="resize-none leading-relaxed"
        />
        <p className="text-xs text-muted-foreground">
          尽量保留梦中最清晰的核心意象
          <span className="hidden lg:inline">
            ，按 <kbd className="px-1 py-0.5 rounded bg-muted font-mono-data text-[11px]">⌘/Ctrl + Enter</kbd> 快捷解梦
          </span>
        </p>
      </div>

      <div className="space-y-2">
        <span className="text-xs font-medium text-muted-foreground">常见梦境参考</span>
        <div className="flex flex-wrap gap-1.5">
          {DREAM_SAMPLES.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setPrompt(sample)}
              className="text-xs rounded-full border border-border/80 bg-muted/40 hover:bg-accent hover:border-primary/40 text-foreground/85 px-3 py-1.5 transition-colors text-left"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>
    </DivinationWorkspace>
  )
}
