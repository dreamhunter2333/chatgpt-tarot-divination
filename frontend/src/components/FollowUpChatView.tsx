import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { StreamingMarkdown } from '@/components/StreamingMarkdown'
import { useSmartAutoScroll } from '@/hooks/useSmartAutoScroll'
import {
  AlertCircle,
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Loader2,
  SendHorizontal,
  Share2,
  Sparkles,
  Square,
} from 'lucide-react'

export interface ChatTurn {
  role: 'user' | 'assistant'
  content: string
  isInitial?: boolean
}

/**
 * 将占卜卷轴的 Markdown 文本拆分为多轮对话消息，供 Chat 模式逐条渲染为气泡。
 */
function parseResultToChatTurns(result: string): ChatTurn[] {
  if (!result.trim()) return []
  const normalized = result.replace(/\r\n?/g, '\n')
  const parts = normalized.split('\n\n---\n\n> **追问：** ')
  const turns: ChatTurn[] = []

  const initial = parts[0]?.trim()
  if (initial) {
    turns.push({ role: 'assistant', content: initial, isInitial: true })
  }

  for (let i = 1; i < parts.length; i++) {
    const seg = parts[i]
    const splitIdx = seg.indexOf('\n\n')
    const rawQuestion = splitIdx === -1 ? seg : seg.slice(0, splitIdx)
    const rawAnswer = splitIdx === -1 ? '' : seg.slice(splitIdx + 2)

    const question = rawQuestion
      .split('\n')
      .map((line) => line.replace(/^>\s?/, ''))
      .join('\n')
      .trim()

    if (question) {
      turns.push({ role: 'user', content: question })
    }
    turns.push({ role: 'assistant', content: rawAnswer.trim() })
  }

  return turns
}

interface FollowUpChatViewProps {
  title: string
  promptSummary?: string
  result: string
  streaming: boolean
  loading: boolean
  error: string | null
  defaultInitialCollapsed?: boolean
  onBack: () => void
  onSend: (question: string) => void
  onStop: () => void
  onShare?: () => void
}

export function FollowUpChatView({
  title,
  promptSummary,
  result,
  streaming,
  loading,
  error,
  defaultInitialCollapsed = false,
  onBack,
  onSend,
  onStop,
  onShare,
}: FollowUpChatViewProps) {
  const turns = parseResultToChatTurns(result)
  const followUpCount = turns.filter((t) => t.role === 'user').length
  const [inputText, setInputText] = useState('')
  const [initialCollapsed, setInitialCollapsed] = useState(defaultInitialCollapsed)

  const { containerRef, handleScroll, scrollToTop, showScrollToTop } =
    useSmartAutoScroll(result, streaming)

  // 若已有追问记录，进入 Chat 模式时直接滚动到最新消息处
  useEffect(() => {
    if (followUpCount > 0 && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSend = () => {
    const q = inputText.trim()
    if (!q || streaming || loading) return
    setInputText('')
    onSend(q)
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Chat 模式顶栏 */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 lg:px-6 lg:py-3.5 border-b border-border/70 shrink-0 bg-card">
        <div className="flex items-center gap-2 min-w-0">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="h-8 px-2 -ml-1.5 gap-1 text-xs text-muted-foreground hover:text-foreground shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>返回<span className="hidden sm:inline">卷轴</span></span>
          </Button>
          <span className="text-border/80 shrink-0">|</span>
          <span className="font-serif-display text-sm font-semibold text-foreground truncate">
            {title}<span className="hidden sm:inline"> · 对话追问</span>
          </span>
          {followUpCount > 0 && (
            <span className="hidden sm:inline-flex items-center rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[11px] font-medium shrink-0">
              已追问 {followUpCount} 轮
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {showScrollToTop && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => scrollToTop('smooth')}
              className="h-8 gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              顶部
            </Button>
          )}
          {streaming ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onStop}
              className="h-8 gap-1.5 text-xs text-destructive hover:text-destructive"
            >
              <Square className="h-3 w-3 fill-current" />
              停止
            </Button>
          ) : (
            onShare && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onShare}
                className="h-8 gap-1 text-xs"
              >
                <Share2 className="h-3.5 w-3.5" />
                分享
              </Button>
            )
          )}
        </div>
      </div>

      {/* 对话消息流 */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar px-4 py-4 sm:px-5 lg:px-6 lg:py-5 space-y-4 bg-muted/15"
      >
        {turns.map((turn, idx) => {
          const isLast = idx === turns.length - 1

          if (turn.isInitial) {
            return (
              <div
                key={`initial-${idx}`}
                className="rounded-2xl border border-border/75 bg-card overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setInitialCollapsed((v) => !v)}
                  className="w-full flex items-center justify-between gap-2 px-4 py-2.5 bg-muted/35 border-b border-border/50 text-left hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Sparkles className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="text-xs font-medium text-foreground shrink-0">
                      初盘解读
                    </span>
                    {promptSummary && (
                      <span className="text-xs text-muted-foreground truncate">
                        · {promptSummary}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground shrink-0">
                    {initialCollapsed ? '展开' : '收起'}
                    {initialCollapsed ? (
                      <ChevronDown className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronUp className="h-3.5 w-3.5" />
                    )}
                  </span>
                </button>
                {!initialCollapsed && (
                  <div className="px-4 py-3.5 lg:px-5 lg:py-4">
                    <StreamingMarkdown content={turn.content} />
                  </div>
                )}
              </div>
            )
          }

          if (turn.role === 'user') {
            return (
              <div key={`user-${idx}`} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary text-primary-foreground px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words shadow-xs">
                  {turn.content}
                </div>
              </div>
            )
          }

          // 追问 AI 回复气泡（移动端隐藏左侧头像列，给正文留出完整阅读宽度）
          return (
            <div key={`assistant-${idx}`} className="flex items-start gap-2.5">
              <div className="hidden sm:flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary border border-primary/20 mt-0.5">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0 max-w-full sm:max-w-[92%] flex-1 rounded-2xl sm:rounded-tl-sm border border-border/75 bg-card px-4 py-3 lg:px-5 lg:py-3.5">
                {turn.content ? (
                  <StreamingMarkdown content={turn.content} streaming={streaming && isLast} />
                ) : (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground py-1">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                    <span>正在结合前文为您推演…</span>
                  </div>
                )}
              </div>
            </div>
          )
        })}

        {followUpCount === 0 && (
          <div className="rounded-xl border border-dashed border-border/70 bg-card/60 px-4 py-3 text-xs text-muted-foreground text-center">
            已载入初盘上下文，可在下方直接发问，AI 会结合本次卦象与解读继续作答。
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-xs text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="truncate">回复中断：{error}</span>
          </div>
        )}
      </div>

      {/* Chat 模式底部对话输入区（移动端字号 ≥16px 防止 iOS Safari 聚焦自动放大，适配底部安全区） */}
      <div className="px-3.5 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] lg:px-5 lg:py-3 border-t border-border/70 bg-card shrink-0">
        <div className="flex items-end gap-2">
          <Textarea
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={streaming ? '推演中，稍后可继续提问…' : '输入想追问的问题…'}
            disabled={streaming || loading}
            maxLength={120}
            className="min-h-[42px] max-h-28 resize-none py-2.5 bg-muted/35 flex-1 min-w-0 rounded-xl text-base md:text-sm"
          />
          {streaming ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onStop}
              className="h-[42px] px-3.5 gap-1.5 text-xs text-destructive border-destructive/40 shrink-0 rounded-xl"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              停止
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={handleSend}
              disabled={!inputText.trim() || loading}
              aria-label="发送追问"
              className="h-[42px] px-4 gap-1.5 text-xs shrink-0 rounded-xl"
            >
              <SendHorizontal className="h-3.5 w-3.5" />
              发送
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
