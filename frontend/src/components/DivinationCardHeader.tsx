import { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { LucideIcon, History } from 'lucide-react'

interface DivinationCardHeaderProps {
  /** 页面标题 */
  title: string
  /** 页面描述/副标题 */
  description: string
  /** 卡片内容区域 */
  children: ReactNode
  /** 标题图标 */
  icon?: LucideIcon
  /** 占卜类型，用于历史记录导航（可选，如果不提供则不显示历史按钮） */
  divinationType?: string
}

export function DivinationCardHeader({
  title,
  description,
  children,
  icon: Icon,
  divinationType,
}: DivinationCardHeaderProps) {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-border/70">
        <div className="flex items-start gap-3.5">
          {Icon && (
            <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/15">
              <Icon className="h-5 w-5" />
            </div>
          )}
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">
              {title}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">{description}</p>
          </div>
        </div>

        {divinationType && (
          <Button
            type="button"
            onClick={() => navigate(`/history/${divinationType}`)}
            variant="outline"
            size="sm"
            className="self-start sm:self-auto gap-1.5 text-xs h-9"
          >
            <History className="h-3.5 w-3.5" />
            历史记录
          </Button>
        )}
      </div>

      <div className="rounded-2xl border border-border/80 bg-card p-5 md:p-8">
        {children}
      </div>
    </div>
  )
}
