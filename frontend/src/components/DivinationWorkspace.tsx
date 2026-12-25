import { ReactNode, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { StreamingMarkdown } from '@/components/StreamingMarkdown'
import { FollowUpChatView } from '@/components/FollowUpChatView'
import { ResultDrawer } from '@/components/ResultDrawer'
import { ShareImageDialog } from '@/components/ShareImageDialog'
import { AstrolabeOrnament } from '@/components/AstrolabeOrnament'
import { useSmartAutoScroll } from '@/hooks/useSmartAutoScroll'
import {
  DivinationHistoryItem,
  getHistoryByType,
} from '@/utils/divinationHistory'
import { extractMarkdownSummary } from '@/lib/textSummary'
import {
  CATEGORY_TONES,
  QUICK_FOLLOWUPS_BY_CATEGORY,
  READING_STYLES,
  getDivinationOption,
} from '@/config/constants'
import { useGlobalState } from '@/store'
import { useI18n } from '@/lib/i18n'
import {
  AlertCircle,
  ArrowUp,
  Clock,
  Edit3,
  History,
  Loader2,
  Maximize2,
  MessageSquarePlus,
  RefreshCw,
  Settings,
  Share2,
  Sparkles,
  Square,
  type LucideIcon,
} from 'lucide-react'

interface DivinationWorkspaceProps {
  divinationType: string
  title: string
  description: string
  icon: LucideIcon
  result: string
  error: string | null
  loading: boolean
  resultLoading: boolean
  streaming: boolean
  elapsedMs: number | null
  showDrawer: boolean
  setShowDrawer: (open: boolean) => void
  onSubmit: () => void
  onFollowUp?: (question: string) => void
  onStop: () => void
  onRetry: () => void
  canRetry: boolean
  submitLabel?: string
  promptSummary?: string
  children: ReactNode
}

export function DivinationWorkspace({
  divinationType,
  title,
  description,
  icon: Icon,
  result,
  error,
  loading,
  resultLoading,
  streaming,
  elapsedMs,
  onSubmit,
  onFollowUp,
  onStop,
  onRetry,
  canRetry,
  submitLabel = '开始占卜',
  promptSummary,
  children,
}: DivinationWorkspaceProps) {
  const navigate = useNavigate()
  const { readingStyle, setReadingStyle } = useGlobalState()
  const { t, styleMeta, divinationMeta } = useI18n()
  const [shareOpen, setShareOpen] = useState(false)
  const [fullscreenOpen, setFullscreenOpen] = useState(false)
  const [mobileTab, setMobileTab] = useState<'input' | 'result'>('input')
  const [chatMode, setChatMode] = useState(false)
  const [recentHistory, setRecentHistory] = useState<DivinationHistoryItem[]>([])

  const optionMeta = getDivinationOption(divinationType)
  const localizedOption = optionMeta ? divinationMeta(optionMeta) : null
  const displayTitle = localizedOption ? localizedOption.title : title
  const displayDescription = localizedOption ? localizedOption.description : description
  const categoryTone = optionMeta ? CATEGORY_TONES[optionMeta.category] : null
  const quickFollowUps = optionMeta
    ? QUICK_FOLLOWUPS_BY_CATEGORY[optionMeta.category]
    : QUICK_FOLLOWUPS_BY_CATEGORY.eastern_oracle

  const { containerRef, handleScroll, scrollToTop, showScrollToTop } =
    useSmartAutoScroll(result, streaming)

  // 加载当前占卜类型的最近 2 条记录
  useEffect(() => {
    setRecentHistory(getHistoryByType(divinationType).slice(0, 2))
  }, [divinationType, streaming])

  // 发起占卜时，移动端自动平滑切入同页「解卦卷轴」视图（无需弹窗遮挡）
  const handleTriggerSubmit = () => {
    setMobileTab('result')
    setChatMode(false)
    onSubmit()
  }

  const hasResultState = Boolean(result || resultLoading || error)
  const charCount = result.trim().length

  const renderResultBody = (isMobileSurface: boolean) => {
    if (resultLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-16 lg:h-full lg:min-h-[360px] gap-4 text-center">
          <div className="relative flex items-center justify-center h-24 w-24">
            <AstrolabeOrnament className="h-24 w-24" spinning fast />
            <Icon className="h-6 w-6 text-primary absolute" />
          </div>
          <div className="space-y-1">
            <p className="font-serif-display text-base font-semibold text-foreground">
              正在起卦推演
            </p>
            <p className="text-xs text-muted-foreground">
              凝神片刻，解读即将逐段呈现
            </p>
          </div>
        </div>
      )
    }

    if (error && !result) {
      return (
        <div className="flex flex-col items-center justify-center py-14 lg:h-full lg:min-h-[360px] gap-4 text-center max-w-sm mx-auto">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-foreground">本次占卜未能完成</p>
            <p className="text-xs text-muted-foreground leading-relaxed break-words">
              {error}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {canRetry && (
              <Button type="button" size="sm" variant="outline" onClick={onRetry} className="gap-1.5 h-9">
                <RefreshCw className="h-3.5 w-3.5" />
                重新占卜
              </Button>
            )}
            <Button type="button" size="sm" variant="ghost" asChild className="gap-1.5 h-9">
              <Link to="/settings">
                <Settings className="h-3.5 w-3.5" />
                检查 API
              </Link>
            </Button>
          </div>
        </div>
      )
    }

    if (hasResultState) {
      return (
        <div className="space-y-4">
          <StreamingMarkdown content={result} streaming={streaming} />
          {!streaming && result && onFollowUp && (
            <div className="pt-4 border-t border-border/60 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground/80">
                  <MessageSquarePlus className="h-3.5 w-3.5 text-primary" />
                  继续深挖 · 点击即可进入多轮追问
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {quickFollowUps.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      setChatMode(true)
                      onFollowUp(q)
                    }}
                    className="text-left text-xs rounded-full border border-border/80 bg-muted/40 hover:border-primary/45 hover:bg-primary/8 hover:text-primary text-foreground/85 px-3 py-1.5 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs text-destructive flex items-center justify-between gap-3">
              <span>生成中断：{error}</span>
              {canRetry && (
                <Button type="button" size="sm" variant="ghost" onClick={onRetry} className="h-8 px-2.5 text-xs shrink-0">
                  重试
                </Button>
              )}
            </div>
          )}
        </div>
      )
    }

    return (
      <div className="flex flex-col justify-between h-full min-h-[340px] gap-6">
        <div className="my-auto text-center max-w-xs mx-auto space-y-3 py-6">
          <AstrolabeOrnament className="h-24 w-24 mx-auto opacity-80" spinning />
          <h2 className="text-lg font-semibold text-foreground">
            {isMobileSurface ? '尚未起卦' : '静心填写左侧信息'}
          </h2>
          <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
            点击「{submitLabel}」后，AI 解读将在此实时流式展开，支持随时停止、划词复制与全屏阅读。
          </p>
        </div>

        {recentHistory.length > 0 && (
          <div className="border-t border-border/60 pt-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="h-3.5 w-3.5" />
                最近{title}记录
              </span>
              <Link
                to={`/history/${divinationType}`}
                className="text-primary hover:underline underline-offset-4"
              >
                全部记录
              </Link>
            </div>
            <div className="space-y-2">
              {recentHistory.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    navigate(`/history/${divinationType}?id=${encodeURIComponent(item.id)}`)
                  }
                  className="w-full text-left rounded-xl border border-border/75 bg-muted/35 hover:bg-muted/65 hover:border-primary/35 transition-colors px-3.5 py-2.5"
                >
                  <div className="text-xs font-medium text-foreground truncate">
                    {item.prompt || item.title}
                  </div>
                  <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                    {extractMarkdownSummary(item.result, 72)}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  const isDedicatedChat = Boolean(chatMode && onFollowUp && result && !resultLoading)

  // 进入专注 Chat 模式时锁定底层页面滚动，避免移动端双层滚动穿透
  useEffect(() => {
    if (!isDedicatedChat) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [isDedicatedChat])

  if (isDedicatedChat && onFollowUp) {
    return (
      <>
        <section
          aria-label="占卜对话追问"
          className="fixed inset-0 z-50 bg-background flex flex-col chat-fullscreen-shell pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] lg:static lg:inset-auto lg:z-auto lg:p-0 lg:h-[calc(100vh-3.5rem)] lg:max-w-5xl lg:mx-auto lg:w-full lg:rounded-2xl lg:border lg:border-border/80 lg:bg-card overflow-hidden"
        >
          <FollowUpChatView
            title={displayTitle}
            promptSummary={promptSummary}
            result={result}
            streaming={streaming}
            loading={loading}
            error={error}
            defaultInitialCollapsed
            onBack={() => setChatMode(false)}
            onSend={onFollowUp}
            onStop={onStop}
            onShare={() => setShareOpen(true)}
          />
        </section>

        <ShareImageDialog
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          title={displayTitle}
          subtitle={promptSummary}
          markdown={result}
        />
      </>
    )
  }

  return (
    <div className="space-y-5 lg:space-y-6">
      {/* 桌面端页面抬头（移动端顶栏已有标题，此处仅展示简洁副标题与历史入口） */}
      <div className="hidden lg:flex items-end justify-between gap-4 pb-4 border-b border-border/70">
        <div className="flex items-start gap-3.5">
          <div
            className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
              categoryTone ? categoryTone.iconBg : 'bg-primary/10 text-primary border-primary/15'
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl xl:text-3xl font-semibold tracking-tight text-foreground">
              {displayTitle}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">{displayDescription}</p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => navigate(`/history/${divinationType}`)}
          className="gap-1.5 text-xs h-9 shrink-0"
        >
          <History className="h-3.5 w-3.5" />
          {t.historyBtn}
        </Button>
      </div>

      {/* 移动端：仅在已有占卜结果或推演中展示「修改问题 ↔ 解卦卷轴」分段切换 */}
      {hasResultState && (
        <div
          role="tablist"
          aria-label="问卜与解卦切换"
          className="lg:hidden grid grid-cols-2 p-1 rounded-xl bg-muted/80 border border-border/60"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'input'}
            onClick={() => setMobileTab('input')}
            className={`h-9 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1.5 ${
              mobileTab === 'input'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground'
            }`}
          >
            <Edit3 className="h-3.5 w-3.5" />
            修改问题
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'result'}
            onClick={() => setMobileTab('result')}
            className={`h-9 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1.5 ${
              mobileTab === 'result'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            解卦卷轴
            {streaming && (
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            )}
          </button>
        </div>
      )}

      {/* ================= 主体双栏（桌面 4:8 宽幅解卦） / 同页切换（移动） ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 左侧：问卜输入面板（移动端切到 result 时隐藏） */}
        <section
          className={`${
            mobileTab === 'result' && hasResultState ? 'hidden lg:block' : 'block'
          } lg:col-span-4 rounded-2xl border border-border/80 bg-card p-4 sm:p-5 space-y-5`}
        >
          <div className="space-y-4">{children}</div>

          {/* 解读风格切换 */}
          <div className="pt-2 border-t border-border/55 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{t.readingStyleLabel}</span>
              <span>{styleMeta(readingStyle).hint}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {READING_STYLES.map((style) => {
                const active = readingStyle === style.key
                return (
                  <button
                    key={style.key}
                    type="button"
                    onClick={() => setReadingStyle(style.key)}
                    className={`rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-primary/65 bg-primary/12 text-primary'
                        : 'border-border/75 bg-muted/25 text-foreground/75 hover:border-primary/40 hover:text-foreground'
                    }`}
                  >
                    {styleMeta(style.key).label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="pt-1">
            {streaming ? (
              <Button
                type="button"
                variant="outline"
                onClick={onStop}
                className="w-full h-12 gap-2 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive text-sm font-medium"
              >
                <Square className="h-4 w-4 fill-current" />
                停止推演
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleTriggerSubmit}
                disabled={loading}
                className="w-full h-12 gap-2 text-sm font-medium rounded-xl"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    正在起卦…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    {submitLabel}
                  </>
                )}
              </Button>
            )}
          </div>

          {/* 移动端在输入页底部也展示最近 2 条历史记录，便于单手回顾 */}
          {recentHistory.length > 0 && (
            <div className="lg:hidden pt-3 border-t border-border/60 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  最近记录
                </span>
                <Link to={`/history/${divinationType}`} className="text-primary">
                  全部
                </Link>
              </div>
              {recentHistory.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    navigate(`/history/${divinationType}?id=${encodeURIComponent(item.id)}`)
                  }
                  className="w-full text-left rounded-xl border border-border/70 bg-muted/30 active:bg-muted/60 px-3.5 py-2.5"
                >
                  <div className="text-xs font-medium text-foreground truncate">
                    {item.prompt || item.title}
                  </div>
                  <div className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                    {extractMarkdownSummary(item.result, 64)}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* 右侧 / 移动端同页：宽幅流式解卦卷轴 */}
        <section
          aria-label="占卜解读结果"
          className={`${
            mobileTab === 'result' && hasResultState ? 'flex' : 'hidden lg:flex'
          } lg:col-span-8 flex-col rounded-2xl border border-border/80 bg-card h-[calc(100dvh-10.5rem)] min-h-[420px] lg:h-[calc(100vh-8.5rem)] lg:min-h-[580px] overflow-hidden`}
        >
          {/* 卷轴顶栏 */}
              <div className="flex items-center justify-between gap-2 px-4 py-3 lg:px-6 lg:py-4 border-b border-border/70 shrink-0">
                <div className="min-w-0 flex items-center gap-2">
                  <span className="hidden lg:inline font-serif-display text-sm font-semibold text-foreground shrink-0">
                    解卦卷轴
                  </span>
                  {streaming && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-2.5 py-0.5 text-xs font-medium shrink-0">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                      实时推演中
                    </span>
                  )}
                  {!streaming && charCount > 0 && (
                    <span className="text-xs text-muted-foreground font-mono-data truncate">
                      {charCount} 字{elapsedMs ? ` · ${(elapsedMs / 1000).toFixed(1)}s` : ''}
                    </span>
                  )}
                  {!streaming && charCount === 0 && (
                    <span className="lg:hidden text-xs text-muted-foreground">等待起卦</span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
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
                  {streaming && (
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
                  )}
                  {!streaming && result && (
                    <>
                      {onFollowUp && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setChatMode(true)}
                          className="h-8 gap-1.5 text-xs text-primary hover:text-primary"
                        >
                          <MessageSquarePlus className="h-3.5 w-3.5" />
                          追问
                        </Button>
                      )}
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
                      {canRetry && (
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
                        onClick={() => setFullscreenOpen(true)}
                        aria-label="专注全屏阅读"
                        title="专注全屏阅读"
                        className="hidden lg:inline-flex h-8 w-8"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {/* 本次所问摘要条 */}
              {promptSummary && hasResultState && (
                <div className="px-4 py-2.5 lg:px-6 bg-muted/35 border-b border-border/50 text-xs text-muted-foreground truncate">
                  <span className="font-medium text-foreground/75">所问：</span>
                  {promptSummary}
                </div>
              )}

              {/* 正文区：全端内部滚动，流式生成时自动向上推进最新内容 */}
              <div
                ref={containerRef}
                onScroll={handleScroll}
                className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar px-4 py-4 sm:px-5 lg:px-8 lg:py-6"
              >
                {renderResultBody(false)}
              </div>
        </section>
      </div>

      {/* 分享签文长图（适配所有设备长按保存/转发） */}
      <ShareImageDialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title={displayTitle}
        subtitle={promptSummary}
        markdown={result}
      />

      {/* 桌面端专注全屏阅读（原生 <dialog>） */}
      <ResultDrawer
        show={fullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        result={result}
        loading={resultLoading}
        streaming={streaming}
        title={displayTitle}
        subtitle={promptSummary}
        error={error}
        elapsedMs={elapsedMs}
        onStop={onStop}
        onRetry={canRetry ? onRetry : undefined}
      />
    </div>
  )
}
