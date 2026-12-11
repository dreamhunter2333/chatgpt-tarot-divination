import { useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DivinationWorkspace } from '@/components/DivinationWorkspace'
import { useDivination } from '@/hooks/useDivination'
import { useLocalStorage } from '@/hooks'
import { getDivinationOption } from '@/config/constants'
import { Dices } from 'lucide-react'

const CONFIG = getDivinationOption('plum_flower')!

const BAGUA = ['坤 ☷', '乾 ☰', '兑 ☱', '离 ☲', '震 ☳', '巽 ☴', '坎 ☵', '艮 ☶']

export default function PlumFlowerPage() {
  const [plumFlower, setPlumFlower] = useLocalStorage('plum_flower', {
    num1: 128,
    num2: 516,
  })
  const divination = useDivination('plum_flower')

  const hexagramPreview = useMemo(() => {
    const n1 = Math.max(0, Math.min(1000, Number(plumFlower.num1) || 0))
    const n2 = Math.max(0, Math.min(1000, Number(plumFlower.num2) || 0))
    const upper = BAGUA[n1 % 8]
    const lower = BAGUA[n2 % 8]
    const movingYao = ((n1 + n2) % 6) || 6
    return { upper, lower, movingYao }
  }, [plumFlower.num1, plumFlower.num2])

  const randomizeNumbers = () => {
    const num1 = Math.floor(Math.random() * 1000) + 1
    const num2 = Math.floor(Math.random() * 1000) + 1
    setPlumFlower({ num1, num2 })
  }

  const handleSubmit = () => {
    divination.onSubmit({
      prompt: `${plumFlower.num1} ${plumFlower.num2}`,
      plum_flower: plumFlower,
    })
  }

  return (
    <DivinationWorkspace
      divinationType="plum_flower"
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
      submitLabel="数字起卦"
      promptSummary={`起卦数：${plumFlower.num1}、${plumFlower.num2}`}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          凭直觉输入两个 0–1000 的数字
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={randomizeNumbers}
          className="h-8 gap-1.5 text-xs"
        >
          <Dices className="h-3.5 w-3.5" />
          随机起数
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="plum-num1" className="text-sm">数字一（上卦）</Label>
          <Input
            id="plum-num1"
            type="number"
            min={0}
            max={1000}
            value={plumFlower.num1}
            onChange={(e) =>
              setPlumFlower({
                ...plumFlower,
                num1: Math.max(0, Math.min(1000, parseInt(e.target.value, 10) || 0)),
              })
            }
            className="font-mono-data h-11"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="plum-num2" className="text-sm">数字二（下卦）</Label>
          <Input
            id="plum-num2"
            type="number"
            min={0}
            max={1000}
            value={plumFlower.num2}
            onChange={(e) =>
              setPlumFlower({
                ...plumFlower,
                num2: Math.max(0, Math.min(1000, parseInt(e.target.value, 10) || 0)),
              })
            }
            className="font-mono-data h-11"
          />
        </div>
      </div>

      {/* 卦象实时预览 */}
      <div className="rounded-xl border border-border/70 bg-muted/35 p-3.5 grid grid-cols-3 gap-2 text-center">
        <div>
          <div className="text-[11px] text-muted-foreground">上卦</div>
          <div className="text-sm font-serif-display font-semibold mt-0.5">
            {hexagramPreview.upper}
          </div>
        </div>
        <div className="border-x border-border/60">
          <div className="text-[11px] text-muted-foreground">下卦</div>
          <div className="text-sm font-serif-display font-semibold mt-0.5">
            {hexagramPreview.lower}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-muted-foreground">动爻</div>
          <div className="text-sm font-serif-display font-semibold mt-0.5 text-primary">
            第 {hexagramPreview.movingYao} 爻
          </div>
        </div>
      </div>
    </DivinationWorkspace>
  )
}
