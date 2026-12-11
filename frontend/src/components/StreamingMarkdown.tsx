import { memo, useEffect, useMemo, useRef } from 'react'
import { applySafeHtml, renderMarkdownBlock, splitMarkdownBlocks } from '@/lib/markdown'
import { cn } from '@/lib/utils'

interface MarkdownBlockProps {
  source: string
  isStreamingTail: boolean
  animate?: boolean
}

const MarkdownBlock = memo(function MarkdownBlock({
  source,
  isStreamingTail,
  animate = false,
}: MarkdownBlockProps) {
  const ref = useRef<HTMLDivElement>(null)
  const html = useMemo(
    () => renderMarkdownBlock(source, isStreamingTail),
    [source, isStreamingTail]
  )

  useEffect(() => {
    if (ref.current) {
      applySafeHtml(ref.current, html)
    }
  }, [html])

  return (
    <div
      ref={ref}
      className={cn(animate && 'stream-block-enter')}
    />
  )
})

interface StreamingMarkdownProps {
  content: string
  streaming?: boolean
  className?: string
}

/**
 * 高性能块级流式 Markdown 渲染器：
 * - 已完成的语义块通过 React.memo 锁定，避免流式输出时整篇重绘与选中文本中断
 * - 仅最后一个活跃块随 SSE token 增量更新，并自动补全未闭合语法避免闪烁
 * - 流式输出时在文末展示柔和的鎏金光标
 */
export function StreamingMarkdown({
  content,
  streaming = false,
  className,
}: StreamingMarkdownProps) {
  const blocks = useMemo(() => splitMarkdownBlocks(content), [content])

  if (blocks.length === 0) {
    return null
  }

  return (
    <div
      className={cn('divination-prose max-w-none', className)}
      aria-live={streaming ? 'polite' : undefined}
    >
      {blocks.map((block, index) => {
        const isLast = index === blocks.length - 1
        return (
          <MarkdownBlock
            key={index}
            source={block}
            isStreamingTail={streaming && isLast}
            animate={streaming}
          />
        )
      })}
      {streaming && (
        <span className="inline-flex items-center gap-1.5 mt-1 text-xs text-muted-foreground select-none">
          <span className="stream-caret" aria-hidden="true" />
          <span>推演解读中</span>
        </span>
      )}
    </div>
  )
}
