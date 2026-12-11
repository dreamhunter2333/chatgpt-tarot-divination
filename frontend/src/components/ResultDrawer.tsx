import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { StreamingMarkdown } from '@/components/StreamingMarkdown'
import { ShareImageDialog } from '@/components/ShareImageDialog'
import { useSmartAutoScroll } from '@/hooks/useSmartAutoScroll'
import {
  AlertCircle,
  ArrowUp,
  RefreshCw,
  Share2,
  Sparkles,
  Square,
  X,
} from 'lucide-react'

interface ResultDrawerProps {
  show: boolean
  onClose: () => void
  /** 原始 Markdown 文本 */
  result: string
  loading: boolean
  streaming: boolean
  title?: string
  subtitle?: string
  error?: string | null
  elapsedMs?: number | null
  onStop?: () => void
  onRetry?: () => void
}

export function ResultDrawer({
  show,
  onClose,
  result,
  loading,
  streaming,
  title = '占卜解读',
  subtitle,
  error,
  elapsedMs,
  onStop,
  onRetry,
}: ResultDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [shareOpen, setShareOpen] = useState(false)

  const { containerRef, handleScroll, scrollToTop, showScrollToTop } =
    useSmartAutoScroll(result, streaming)

  // 同步原生 <dialog> 的 showModal / close 状态
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (show && !dialog.open) {
      dialog.showModal()
    } else if (!show && dialog.open) {
      dialog.close()
    }
  }, [show])

  // 监听原生 close（包含 Esc / 移动端返回手势 / closedby="any"）
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleNativeClose = () => {
      dialog.returnValue = ''
      if (show) {
        onClose()
      }
    }

    dialog.addEventListener('close', handleNativeClose)
    return () => dialog.removeEventListener('close', handleNativeClose)
  }, [show, onClose])

  // 为不支持 closedby="any" 的浏览器（如 Safari）提供轻触外部关闭回退，
  // 通过按下与抬起都在 dialog 边界外判断，避免划词拖拽误触关闭
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return

    let pressedOutside = false
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect()
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      )
    }

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e)
    }
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close()
      }
      pressedOutside = false
    }

    dialog.addEventListener('pointerdown', onPointerDown)
    dialog.addEventListener('pointerup', onPointerUp)
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown)
      dialog.removeEventListener('pointerup', onPointerUp)
    }
  }, [])

  const charCount = result.trim().length

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, unknown>)}
      className="divination-dialog fixed inset-0 m-0 w-screen h-[100dvh] rounded-none overflow-hidden"
    >
      <div className="flex flex-col h-full w-full bg-background text-foreground">
        {/* 头部工具栏 */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 md:px-8 md:py-4 border-b border-border/70 bg-card shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <h1 id={titleId} className="text-base md:text-lg font-semibold truncate">
                {title}
              </h1>
              {streaming && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-2 py-0.5 text-xs font-medium shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  生成中
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {showScrollToTop && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => scrollToTop('smooth')}
                aria-label="回到顶部"
                title="回到顶部"
                className="h-8 gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                顶部
              </Button>
            )}
            {streaming && onStop && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onStop}
                className="h-8 gap-1.5 text-xs"
              >
                <Square className="h-3 w-3 fill-current" />
                停止
              </Button>
            )}
            {!streaming && result && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShareOpen(true)}
                className="h-8 gap-1.5 text-xs"
              >
                <Share2 className="h-3.5 w-3.5" />
                分享
              </Button>
            )}
            {!streaming && onRetry && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onRetry}
                className="h-8 gap-1.5 text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                重测
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="关闭解读"
              className="h-8 w-8 rounded-full"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* 正文滚动区域 */}
        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="relative flex-1 overflow-y-auto custom-scrollbar px-5 py-5 md:px-8 md:py-7"
        >
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[260px] gap-4 text-center">
              <div className="relative flex items-center justify-center h-14 w-14 rounded-full border border-primary/25 bg-primary/5">
                <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary animate-spin" />
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">正在起卦推演</p>
                <p className="text-xs text-muted-foreground">凝神静候，解析即将呈现</p>
              </div>
            </div>
          ) : error && !result ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[240px] gap-4 text-center max-w-md mx-auto">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-medium text-foreground">本次占卜未能完成</p>
                <p className="text-xs text-muted-foreground leading-relaxed break-words">
                  {error}
                </p>
              </div>
              {onRetry && (
                <Button type="button" size="sm" variant="outline" onClick={onRetry} className="gap-1.5">
                  <RefreshCw className="h-3.5 w-3.5" />
                  重新占卜
                </Button>
              )}
            </div>
          ) : result ? (
            <div className="max-w-3xl mx-auto space-y-4">
              <StreamingMarkdown content={result} streaming={streaming} />
              {error && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-xs text-destructive flex items-center justify-between gap-3">
                  <span>生成中断：{error}</span>
                  {onRetry && (
                    <Button type="button" size="sm" variant="ghost" onClick={onRetry} className="h-7 px-2 text-xs">
                      重试
                    </Button>
                  )}
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* 底部元信息 */}
        {(charCount > 0 || elapsedMs !== null) && !loading && (
          <div className="flex items-center justify-between px-4 py-2.5 md:px-6 border-t border-border/60 text-xs text-muted-foreground bg-muted/25 shrink-0">
            <span>内容由 AI 生成，仅供娱乐与启发思考</span>
            <span className="font-mono-data">
              {charCount} 字{elapsedMs ? ` · ${(elapsedMs / 1000).toFixed(1)}s` : ''}
            </span>
          </div>
        )}
      </div>
      <ShareImageDialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title={title}
        subtitle={subtitle}
        markdown={result}
      />
    </dialog>
  )
}
