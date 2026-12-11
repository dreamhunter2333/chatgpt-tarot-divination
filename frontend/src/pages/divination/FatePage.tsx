import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import { ArrowLeftRight } from 'lucide-react'
import { toast } from 'sonner'

const CONFIG = getDivinationOption('fate')!

export default function FatePage() {
  const [fate, setFate] = useLocalStorage('fate_body', {
    name1: '',
    name2: '',
  })
  const divination = useDivination('fate')

  const handleSubmit = () => {
    const n1 = fate.name1.trim()
    const n2 = fate.name2.trim()
    if (!n1 || !n2) {
      toast.error('请填写双方的姓名')
      return
    }
    divination.onSubmit({
      prompt: `${n1} ${n2}`,
      fate: { name1: n1, name2: n2 },
    })
  }

  const swapNames = () => {
    setFate({ name1: fate.name2, name2: fate.name1 })
  }

  return (
    <DivinationWorkspace
      divinationType="fate"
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
      submitLabel="测算姻缘"
      promptSummary={fate.name1 && fate.name2 ? `${fate.name1} × ${fate.name2}` : undefined}
    >
      <p className="text-sm text-muted-foreground leading-relaxed">
        缘分是天定的，幸福是自己的。输入双方姓名，查看彼此的契合度与相处启示。
      </p>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="fate-name1">甲方姓名</Label>
          <Input
            id="fate-name1"
            value={fate.name1}
            onChange={(e) => setFate({ ...fate, name1: e.target.value })}
            placeholder="例如：郭靖"
            maxLength={40}
            className="h-11"
          />
        </div>

        <div className="flex justify-center">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={swapNames}
            className="h-7 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            互换双方
          </Button>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="fate-name2">乙方姓名</Label>
          <Input
            id="fate-name2"
            value={fate.name2}
            onChange={(e) => setFate({ ...fate, name2: e.target.value })}
            placeholder="例如：黄蓉"
            maxLength={40}
            className="h-11"
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
        <button
          type="button"
          onClick={() => setFate({ name1: '郭靖', name2: '黄蓉' })}
          className="text-primary hover:underline underline-offset-4"
        >
          填入示例：郭靖 × 黄蓉
        </button>
        <a
          href="https://github.com/alongLFB/alonglfb.github.io/blob/master/images/wechatpay.png"
          className="hover:text-foreground transition-colors"
          target="_blank"
          rel="noopener noreferrer"
        >
          致谢 Along Li
        </a>
      </div>
    </DivinationWorkspace>
  )
}
