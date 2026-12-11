import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { StreamingMarkdown } from '@/components/StreamingMarkdown'
import { ShareImageDialog } from '@/components/ShareImageDialog'
import { useSmartAutoScroll } from '@/hooks/useSmartAutoScroll'
import { canFollowUpHistoryItem, useDivination } from '@/hooks/useDivination'
import {
  AlertCircle,
  ArrowLeft,
  ArrowUp,
  Calendar,
  MessageSquarePlus,
  Search,
  SendHorizontal,
  Share2,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react'
import {
  clearHistory,
  deleteHistoryItem,
  DivinationHistoryItem,
  getHistory,
  getHistoryByType,
} from '@/utils/divinationHistory'
import { DIVINATION_OPTIONS, getDivinationOption } from '@/config/constants'
import { extractMarkdownSummary } from '@/lib/textSummary'
import { toast } from 'sonner'

export default function HistoryPage() {
  const navigate = useNavigate()
  const { type } = useParams<{ type?: string }>()
  const [searchParams] = useSearchParams()
  const initialItemId = searchParams.get('id')
  const activeType = type || 'all'

  const [history, setHistory] = useState<DivinationHistoryItem[]>([])
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [query, setQuery] = useState('')
  const [confirmingClear, setConfirmingClear] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [followUpOpen, setFollowUpOpen] = useState(false)
  const [followUpText, setFollowUpText] = useState('')

  const divinationConfig = activeType !== 'all' ? getDivinationOption(activeType) : null

  const loadHistory = useCallback((targetType: string) => {
    const items = targetType === 'all' ? getHistory() : getHistoryByType(targetType)
    setHistory(items)
    setNowMs(Date.now())
    return items
  }, [])

  useEffect(() => {
    const items = loadHistory(activeType)
    setConfirmingClear(false)
    if (initialItemId && items.some((item) => item.id === initialItemId)) {
      setSelectedId(initialItemId)
      setMobileDetailOpen(true)
    } else {
      setMobileDetailOpen(false)
      setSelectedId(items[0]?.id ?? null)
    }
  }, [activeType, initialItemId, loadHistory])

  const filteredHistory = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    if (!keyword) return history
    return history.filter(
      (item) =>
        item.prompt.toLowerCase().includes(keyword) ||
        item.title.toLowerCase().includes(keyword) ||
        item.result.toLowerCase().includes(keyword)
    )
  }, [history, query])

  const selectedItem = useMemo(() => {
    if (filteredHistory.length === 0) return null
    return filteredHistory.find((item) => item.id === selectedId) ?? filteredHistory[0]
  }, [filteredHistory, selectedId])

  const followUpDivination = useDivination(selectedItem?.type || 'tarot')
  const { loadHistoryRecord } = followUpDivination
  const [loadedRecordId, setLoadedRecordId] = useState<string | null>(null)
  const wasStreamingRef = useRef(false)

  // 切换选中的历史记录时，将其同步进多轮追问上下文
  useEffect(() => {
    const nextId = selectedItem?.id ?? null
    if (loadedRecordId !== nextId) {
      setLoadedRecordId(nextId)
      loadHistoryRecord(selectedItem)
      setFollowUpOpen(false)
      setFollowUpText('')
    }
  }, [selectedItem, loadedRecordId, loadHistoryRecord])

  // 追问流式结束后刷新列表，确保摘要与分享内容同步
  useEffect(() => {
    if (wasStreamingRef.current && !followUpDivination.streaming) {
      loadHistory(activeType)
    }
    wasStreamingRef.current = followUpDivination.streaming
  }, [followUpDivination.streaming, activeType, loadHistory])

  const activeResult =
    loadedRecordId === selectedItem?.id && followUpDivination.result
      ? followUpDivination.result
      : selectedItem?.result || ''

  const canFollowUp = canFollowUpHistoryItem(selectedItem)

  const handleSendFollowUp = () => {
    const q = followUpText.trim()
    if (!q || !canFollowUp || followUpDivination.streaming || followUpDivination.loading) return
    setFollowUpText('')
    setFollowUpOpen(false)
    followUpDivination.askFollowUp(q)
  }

  const { containerRef, handleScroll, scrollToTop, showScrollToTop } =
    useSmartAutoScroll(activeResult, followUpDivination.streaming)

  // 切换选中的记录时，把阅读卷轴滚回顶部
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0
    }
  }, [selectedItem?.id, containerRef])

  const goBack = useCallback(() => {
    if (window.history.length > 1) {
      navigate(-1)
    } else if (activeType !== 'all') {
      navigate(`/divination/${activeType}`)
    } else {
      navigate('/')
    }
  }, [navigate, activeType])

  const handleCloseMobileDetail = useCallback(() => {
    // 如果是从首页或占卜页直接点某条记录进来的（带 ?id=），返回直接回到之前的页面
    if (initialItemId) {
      goBack()
    } else {
      setMobileDetailOpen(false)
    }
  }, [initialItemId, goBack])

  const handleSelectItem = (item: DivinationHistoryItem) => {
    setSelectedId(item.id)
    setMobileDetailOpen(true)
  }

  const handleDelete = (item: DivinationHistoryItem) => {
    deleteHistoryItem(item.id, item.type)
    const remaining = loadHistory(activeType)
    if (selectedId === item.id) {
      setSelectedId(remaining[0]?.id ?? null)
      setMobileDetailOpen(false)
    }
    toast.success('已删除该条记录')
  }

  const handleClearAll = () => {
    if (activeType === 'all') {
      clearHistory()
    } else {
      getHistoryByType(activeType).forEach((item) => deleteHistoryItem(item.id, activeType))
    }
    loadHistory(activeType)
    setSelectedId(null)
    setMobileDetailOpen(false)
    setConfirmingClear(false)
    toast.success('已清空历史记录')
  }

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    const diff = nowMs - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return '刚刚'
    if (minutes < 60) return `${minutes} 分钟前`
    if (hours < 24) return `${hours} 小时前`
    if (days < 7) return `${days} 天前`

    return date.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="space-y-5">
      {/* 抬头（移动端进入详情时隐藏，给正文留出完整阅读空间） */}
      <div
        className={`${
          mobileDetailOpen ? 'hidden lg:flex' : 'flex'
        } flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border/70`}
      >
        <div className="space-y-1">
          {activeType !== 'all' && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={goBack}
              className="h-8 px-2 -ml-2 gap-1 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              返回{divinationConfig?.label || '上一页'}
            </Button>
          )}
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">
            {divinationConfig ? `${divinationConfig.title} · 典录` : '全部占卜典录'}
          </h1>
          <p className="text-sm text-muted-foreground">
            共 {history.length} 条本地记录（仅保存在当前浏览器）
          </p>
        </div>

        {/* 清空确认 */}
        {history.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            {confirmingClear ? (
              <>
                <span className="text-xs text-muted-foreground">确认清空？</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmingClear(false)}
                  className="h-8 text-xs"
                >
                  取消
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={handleClearAll}
                  className="h-8 text-xs"
                >
                  确认清空
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setConfirmingClear(true)}
                className="h-9 gap-1.5 text-destructive hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
                清空记录
              </Button>
            )}
          </div>
        )}
      </div>

      {/* 类型筛选与搜索（移动端进入详情时隐藏） */}
      <div
        className={`${
          mobileDetailOpen ? 'hidden lg:flex' : 'flex'
        } flex-col md:flex-row md:items-center justify-between gap-3`}
      >
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-1 md:pb-0">
          <button
            type="button"
            onClick={() => navigate('/history')}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
              activeType === 'all'
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-card text-muted-foreground border-border/80 hover:text-foreground'
            }`}
          >
            全部
          </button>
          {DIVINATION_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => navigate(`/history/${opt.key}`)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
                activeType === opt.key
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-muted-foreground border-border/80 hover:text-foreground'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索提问或解读内容…"
            className="pl-9 h-10 text-base md:text-sm"
          />
        </div>
      </div>

      {/* 空状态 */}
      {filteredHistory.length === 0 ? (
        <div className="rounded-2xl border border-border/80 bg-card py-16 px-4 text-center space-y-2.5">
          <Calendar className="h-10 w-10 mx-auto text-muted-foreground/60" />
          <p className="text-sm font-medium text-foreground">
            {query ? '没有匹配的占卜记录' : '暂无历史记录'}
          </p>
          <p className="text-xs text-muted-foreground">
            {query ? '尝试更换关键词或切换占卜分类' : '完成一次占卜后，解读内容会自动保存于此'}
          </p>
        </div>
      ) : (
        /* 无弹窗设计：桌面端 4:8 宽幅左列表右详情，移动端同页列表 ↔ 全幅详情切换 */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* 列表面板 */}
          <section
            aria-label="历史记录列表"
            className={`${
              mobileDetailOpen ? 'hidden lg:block' : 'block'
            } lg:col-span-4 rounded-2xl border border-border/80 bg-card divide-y divide-border/70 overflow-hidden lg:max-h-[calc(100vh-12rem)] lg:overflow-y-auto custom-scrollbar`}
          >
            {filteredHistory.map((item) => {
              const isSelected = selectedItem?.id === item.id
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelectItem(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleSelectItem(item)
                    }
                  }}
                  className={`group px-4 py-3.5 transition-colors cursor-pointer flex items-start justify-between gap-3 focus-visible:outline-none ${
                    isSelected
                      ? 'lg:bg-primary/8 hover:bg-primary/10'
                      : 'hover:bg-muted/45 active:bg-muted/65'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="rounded-full bg-primary/10 text-primary px-2.5 py-0.5 font-medium">
                        {item.title}
                      </span>
                      <span className="text-muted-foreground font-mono-data">
                        {formatDate(item.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-foreground truncate">
                      {item.prompt || item.title}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {extractMarkdownSummary(item.result, 110)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="删除记录"
                    className="shrink-0 h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(item)
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )
            })}
          </section>

          {/* 同页详情阅读卷轴（零弹窗、内部滚动、顶栏回到顶部不挡文字） */}
          {selectedItem && (
            <section
              aria-label="历史解读详情"
              className={`${
                mobileDetailOpen ? 'flex' : 'hidden lg:flex'
              } lg:col-span-8 flex-col rounded-2xl border border-border/80 bg-card h-[calc(100dvh-8.2rem)] min-h-[460px] lg:h-[calc(100vh-12rem)] overflow-hidden`}
            >
              {/* 详情顶栏 */}
              <div className="flex items-center justify-between gap-2 px-4 py-3 lg:px-6 lg:py-3.5 border-b border-border/70 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleCloseMobileDetail}
                    className="lg:hidden h-8 px-2 -ml-1 gap-1 text-xs shrink-0"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    {initialItemId ? '返回' : '列表'}
                  </Button>
                  <Sparkles className="hidden lg:block h-4 w-4 text-primary shrink-0" />
                  <span className="font-serif-display text-sm font-semibold text-foreground truncate">
                    {selectedItem.title}
                  </span>
                  <span className="hidden sm:inline text-xs text-muted-foreground font-mono-data shrink-0">
                    {formatDate(selectedItem.timestamp)}
                  </span>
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
                  {followUpDivination.streaming ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={followUpDivination.stop}
                      className="h-8 gap-1.5 text-xs text-destructive hover:text-destructive"
                    >
                      <Square className="h-3 w-3 fill-current" />
                      停止
                    </Button>
                  ) : (
                    <>
                      {canFollowUp && (
                        <Button
                          type="button"
                          variant={followUpOpen ? 'secondary' : 'ghost'}
                          size="sm"
                          onClick={() => setFollowUpOpen((prev) => !prev)}
                          className="h-8 gap-1 text-xs text-primary hover:text-primary"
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
                        className="h-8 gap-1 text-xs"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        分享
                      </Button>
                    </>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(selectedItem)}
                    aria-label="删除此条记录"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* 所问摘要条 */}
              {selectedItem.prompt && (
                <div className="px-4 py-2.5 lg:px-6 bg-muted/35 border-b border-border/50 text-xs text-muted-foreground truncate shrink-0">
                  <span className="font-medium text-foreground/75">所问：</span>
                  {selectedItem.prompt}
                </div>
              )}

              {/* 点击顶栏「追问」后紧贴顶栏展开的追问卡片，点发送后自动收起 */}
              {canFollowUp && followUpOpen && !followUpDivination.streaming && (
                <div className="px-4 py-3 lg:px-6 border-b border-border/70 bg-muted/25 space-y-2.5 shrink-0">
                  <Textarea
                    rows={2}
                    autoFocus
                    value={followUpText}
                    onChange={(e) => setFollowUpText(e.target.value)}
                    placeholder="针对此条典录，写下你想继续追问的问题…"
                    disabled={followUpDivination.loading}
                    maxLength={120}
                    className="min-h-[64px] max-h-28 resize-none bg-card text-sm leading-relaxed"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-muted-foreground font-mono-data">
                      {followUpText.length} / 120
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setFollowUpOpen(false)}
                        aria-label="收起追问"
                        className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                      >
                        取消
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={handleSendFollowUp}
                        disabled={!followUpText.trim() || followUpDivination.loading}
                        aria-label="发送追问"
                        className="h-8 px-3.5 gap-1.5 text-xs rounded-lg"
                      >
                        <SendHorizontal className="h-3.5 w-3.5" />
                        开始追问
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* 内部滚动正文 */}
              <div
                ref={containerRef}
                onScroll={handleScroll}
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar px-4 py-4 sm:px-5 lg:px-8 lg:py-6"
              >
                <StreamingMarkdown content={activeResult} streaming={followUpDivination.streaming} />
                {followUpDivination.error && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-xs text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span className="truncate">追问中断：{followUpDivination.error}</span>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      )}

      {selectedItem && (
        <ShareImageDialog
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          title={selectedItem.title}
          subtitle={selectedItem.prompt}
          markdown={activeResult}
          dateText={new Date(selectedItem.timestamp).toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
          })}
        />
      )}
    </div>
  )
}
