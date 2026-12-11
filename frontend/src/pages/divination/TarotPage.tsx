import { KeyboardEvent } from 'react'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'

const CONFIG = getDivinationOption('tarot')!

const QUICK_PROMPTS = [
  '近期事业与工作发展如何？',
  '我的财务状况会有哪些变化？',
  '这段感情接下来该如何走向？',
  '当下最需要留意的人或事是什么？',
]

export default function TarotPage() {
  const [prompt, setPrompt] = useLocalStorage('prompt', '')
  const divination = useDivination('tarot')

  const handleSubmit = () => {
    divination.onSubmit({
      prompt: prompt.trim() || '我的财务状况如何',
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
      divinationType="tarot"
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
      submitLabel="抽取塔罗牌"
      promptSummary={prompt.trim() || '我的财务状况如何'}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="tarot-prompt" className="text-sm font-medium">
            您想占卜的问题
          </Label>
          <span className="text-xs text-muted-foreground font-mono-data">
            {prompt.length} / 40
          </span>
        </div>
        <Textarea
          id="tarot-prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="例如：我的财务状况如何（留空将使用此默认问题）"
          maxLength={40}
          rows={4}
          className="resize-none leading-relaxed"
        />
        <p className="text-xs text-muted-foreground">
          静心默念问题
          <span className="hidden lg:inline">
            ，按 <kbd className="px-1 py-0.5 rounded bg-muted font-mono-data text-[11px]">⌘/Ctrl + Enter</kbd> 快速起牌
          </span>
        </p>
      </div>

      <div className="space-y-2">
        <span className="text-xs font-medium text-muted-foreground">常见提问灵感</span>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setPrompt(item)}
              className="text-xs rounded-full border border-border/80 bg-muted/40 hover:bg-accent hover:border-primary/40 text-foreground/85 px-3 py-1.5 transition-colors text-left"
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </DivinationWorkspace>
  )
}
