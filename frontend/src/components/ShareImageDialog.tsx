import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@/components/ui/button'
import { useGlobalState } from '@/store'
import type { ShareCardLayout } from '@/lib/shareCard'
import { ArrowLeft, Check, Copy, Download, FileText, Image as ImageIcon, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface ShareImageDialogProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  markdown: string
  dateText?: string
}

/**
 * 全屏沉浸式「分享签文」预览页（非弹窗、顶部零留空），
 * 手机端长按图片即可保存或转发，桌面端可右键保存或一键下载。
 */
export function ShareImageDialog({
  open,
  onClose,
  title,
  subtitle,
  markdown,
  dateText,
}: ShareImageDialogProps) {
  const { isDark, themePreset } = useGlobalState()
  const [layout, setLayout] = useState<ShareCardLayout>('long')
  const [imageUrl, setImageUrl] = useState('')
  const [generating, setGenerating] = useState(false)
  const [copied, setCopied] = useState(false)

  // 支持 Esc 返回
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  // 打开时按当前主题实时生成高清分享长图
  useEffect(() => {
    if (!open || !markdown) return
    let cancelled = false
    setGenerating(true)
    setImageUrl('')

    import('@/lib/shareCard')
      .then(({ generateShareCardDataUrl }) =>
        generateShareCardDataUrl({
          title,
          subtitle,
          markdown,
          dark: isDark,
          themePreset,
          layout,
          dateText,
        })
      )
      .then((url) => {
        if (!cancelled) setImageUrl(url)
      })
      .catch((err) => {
        console.error('Share card generation failed:', err)
        if (!cancelled) toast.error('生成分享图失败，请稍后重试')
      })
      .finally(() => {
        if (!cancelled) setGenerating(false)
      })

    return () => {
      cancelled = true
    }
  }, [open, title, subtitle, markdown, isDark, themePreset, layout, dateText])

  if (!open) return null

  const handleDownload = () => {
    if (!imageUrl) return
    const a = document.createElement('a')
    a.href = imageUrl
    a.download = `灵枢占卜-${title}-${Date.now()}.png`
    document.body.appendChild(a)
    a.click()
    a.remove()
    toast.success('已保存分享图')
  }

  const handleCopyText = async () => {
    if (!markdown) return
    try {
      await navigator.clipboard.writeText(markdown)
      setCopied(true)
      toast.success('已复制文字内容')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('复制失败，请手动选中复制')
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex flex-col bg-background text-foreground h-[100dvh] w-full">
      {/* 顶栏（贴顶无留空） */}
      <header className="h-13 px-3 md:px-6 border-b border-border/70 bg-card/95 backdrop-blur-md flex items-center justify-between gap-2 shrink-0">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="h-9 px-2 -ml-1 gap-1.5 text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          返回
        </Button>

        <span className="font-serif-display text-base font-semibold truncate">
          分享签文
        </span>

        <span className="w-14 shrink-0" aria-hidden="true" />
      </header>

      {/* 版式切换 + 引导提示条 */}
      <div className="px-4 py-2.5 bg-muted/45 border-b border-border/50 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="inline-flex rounded-lg border border-border/80 bg-card p-0.5 mx-auto sm:mx-0">
          <button
            type="button"
            aria-pressed={layout === 'long'}
            onClick={() => setLayout('long')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              layout === 'long'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            完整长图
          </button>
          <button
            type="button"
            aria-pressed={layout === 'poster'}
            onClick={() => setLayout('poster')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              layout === 'poster'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            3:4 金句海报
          </button>
        </div>
        <div className="text-xs text-muted-foreground mx-auto sm:mx-0">
          <span className="md:hidden">长按图片保存或转发好友</span>
          <span className="hidden md:inline">右键图片保存，或点击下方按钮下载高清图</span>
        </div>
      </div>

      {/* 全幅长图滚动预览区 */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar px-3 py-4 md:px-6 md:py-6">
        <div className="max-w-lg mx-auto">
          {generating ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span className="text-xs">正在绘制高清签文长图…</span>
            </div>
          ) : imageUrl ? (
            <img
              src={imageUrl}
              alt={`${title} 分享图`}
              className="w-full h-auto rounded-xl border border-border/60 shadow-sm block select-auto"
            />
          ) : null}
        </div>
      </div>

      {/* 底部操作条 */}
      <div className="border-t border-border/70 bg-card/95 backdrop-blur-md px-4 py-3 pb-safe shrink-0">
        <div className="max-w-lg mx-auto flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={handleCopyText}
            className="flex-1 h-11 gap-1.5 text-sm rounded-xl"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                已复制文字
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                复制文字
              </>
            )}
          </Button>
          <Button
            type="button"
            onClick={handleDownload}
            disabled={!imageUrl || generating}
            className="flex-1 h-11 gap-1.5 text-sm rounded-xl"
          >
            <Download className="h-4 w-4" />
            保存图片
          </Button>
        </div>
      </div>
    </div>,
    document.body
  )
}
