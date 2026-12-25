import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StreamingMarkdown } from '@/components/StreamingMarkdown'
import { FollowUpChatView } from '@/components/FollowUpChatView'
import { ShareImageDialog } from '@/components/ShareImageDialog'
import { useSmartAutoScroll } from '@/hooks/useSmartAutoScroll'
import { canFollowUpHistoryItem, useDivination } from '@/hooks/useDivination'
import {
  AlertCircle,
  ArrowLeft,
  ArrowUp,
  Calendar,
  Download,
  MessageSquarePlus,
  Search,
  Share2,
  Sparkles,
  Square,
  Star,
  StickyNote,
  Trash2,
  Upload,
} from 'lucide-react'
import {
  clearHistory,
  deleteHistoryItem,
  DivinationHistoryItem,
  exportHistoryJson,
  getHistory,
  getHistoryByType,
  importHistoryJson,
  toggleHistoryStar,
  updateHistoryNote,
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
  const [starredOnly, setStarredOnly] = useState(false)
  const [confirmingClear, setConfirmingClear] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [chatMode, setChatMode] = useState(false)
  const [noteDraft, setNoteDraft] = useState('')
  const importInputRef = useRef<HTMLInputElement | null>(null)
  const selectedItemIdRef = useRef<string | null>(null)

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
    return history.filter((item) => {
      if (starredOnly && !item.starred) return false
      if (!keyword) return true
      return (
        item.prompt.toLowerCase().includes(keyword) ||
        item.title.toLowerCase().includes(keyword) ||
        item.result.toLowerCase().includes(keyword) ||
        (item.note || '').toLowerCase().includes(keyword)
      )
    })
  }, [history, query, starredOnly])

  const selectedItem = useMemo(() => {
    if (filteredHistory.length === 0) return null
    return filteredHistory.find((item) => item.id === selectedId) ?? filteredHistory[0]
  }, [filteredHistory, selectedId])

  useEffect(() => {
    selectedItemIdRef.current = selectedItem?.id ?? null
  }, [selectedItem])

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
      setNoteDraft(selectedItem?.note || '')
      setChatMode(false)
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

  // 当筛选结果为空时自动退出移动端详情，防止停留在无返回的空页面
  useEffect(() => {
    if (!selectedItem && mobileDetailOpen) {
      setMobileDetailOpen(false)
    }
  }, [selectedItem, mobileDetailOpen])

  const handleToggleStar = (item: DivinationHistoryItem) => {
    const res = toggleHistoryStar(item.id, item.type)
    if (!res.ok) {
      toast.error('星标状态保存失败，请检查浏览器存储空间')
      return
    }
    loadHistory(activeType)
    toast.success(res.starred ? '已加入星标收藏' : '已取消星标')
  }

  const handleSaveNote = () => {
    if (!selectedItem) return
    const ok = updateHistoryNote(selectedItem.id, selectedItem.type, noteDraft)
    if (!ok) {
      toast.error('复盘批注保存失败，请检查浏览器存储空间')
      return
    }
    loadHistory(activeType)
    toast.success('复盘批注已保存')
  }

  const handleExport = () => {
    try {
      const json = exportHistoryJson()
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `divination-history-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('已导出全部占卜典录 JSON 备份')
    } catch {
      toast.error('导出失败，请重试')
    }
  }

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (followUpDivination.streaming || followUpDivination.loading) {
      toast.error('当前正在进行追问推演，请待生成结束后再导入备份')
      return
    }
    try {
      const text = await file.text()
      const added = importHistoryJson(text)
      const refreshed = loadHistory(activeType)
      // 异步读取完成后再取当前实际展示的记录 ID，避免筛选切换竞态
      const activeDisplayedId = selectedItemIdRef.current
      if (activeDisplayedId) {
        const updatedCurrent = refreshed.find((item) => item.id === activeDisplayedId) ?? null
        if (updatedCurrent) {
          loadHistoryRecord(updatedCurrent)
          setNoteDraft(updatedCurrent.note || '')
        }
      }
      toast.success(`导入完成，新增 ${added} 条占卜记录`)
    } catch {
      toast.error('备份文件格式无效，请检查后重试')
    }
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

  const isDedicatedChat = Boolean(chatMode && canFollowUp && selectedItem)

  // 进入专注 Chat 模式时锁定底层页面滚动，避免移动端双层滚动穿透
  useEffect(() => {
    if (!isDedicatedChat) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [isDedicatedChat])

  if (isDedicatedChat && selectedItem) {
    return (
      <>
        <section
          aria-label="历史解读对话追问"
          className="fixed inset-0 z-50 bg-background flex flex-col chat-fullscreen-shell pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] lg:static lg:inset-auto lg:z-auto lg:p-0 lg:h-[calc(100vh-3.5rem)] lg:max-w-5xl lg:mx-auto lg:w-full lg:rounded-2xl lg:border lg:border-border/80 lg:bg-card overflow-hidden"
        >
          <FollowUpChatView
            title={selectedItem.title}
            promptSummary={selectedItem.prompt}
            result={activeResult}
            streaming={followUpDivination.streaming}
            loading={followUpDivination.loading}
            error={followUpDivination.error}
            defaultInitialCollapsed={false}
            onBack={() => setChatMode(false)}
            onSend={followUpDivination.askFollowUp}
            onStop={followUpDivination.stop}
            onShare={() => setShareOpen(true)}
          />
        </section>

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
      </>
    )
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

        {/* 备份与清空工具 */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => importInputRef.current?.click()}
            className="h-9 gap-1.5 text-xs"
          >
            <Upload className="h-3.5 w-3.5" />
            导入
          </Button>
          {history.length > 0 && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleExport}
                className="h-9 gap-1.5 text-xs"
              >
                <Download className="h-3.5 w-3.5" />
                导出备份
              </Button>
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
                  className="h-9 gap-1.5 text-xs text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  清空
                </Button>
              )}
            </>
          )}
        </div>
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

        <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
          <button
            type="button"
            onClick={() => setStarredOnly((v) => !v)}
            className={`shrink-0 inline-flex items-center gap-1 rounded-full border px-3 h-10 text-xs font-medium transition-colors ${
              starredOnly
                ? 'border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                : 'border-border/80 bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${starredOnly ? 'fill-current' : ''}`} />
            星标
          </button>
          <div className="relative flex-1 md:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索提问、解读或批注…"
              className="pl-9 h-10 text-base md:text-sm"
            />
          </div>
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
                  <div className="flex items-center gap-0.5 shrink-0">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={item.starred ? '取消星标' : '星标收藏'}
                      className={`h-8 w-8 ${
                        item.starred
                          ? 'text-amber-500 hover:text-amber-600'
                          : 'text-muted-foreground hover:text-amber-500'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleToggleStar(item)
                      }}
                    >
                      <Star className={`h-4 w-4 ${item.starred ? 'fill-current' : ''}`} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="删除记录"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(item)
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </section>

          {/* 同页详情阅读卷轴 */}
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
                              variant="ghost"
                              size="sm"
                              onClick={() => setChatMode(true)}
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
                        onClick={() => handleToggleStar(selectedItem)}
                        aria-label={selectedItem.starred ? '取消星标' : '星标收藏'}
                        className={`h-8 w-8 ${
                          selectedItem.starred
                            ? 'text-amber-500 hover:text-amber-600'
                            : 'text-muted-foreground hover:text-amber-500'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${selectedItem.starred ? 'fill-current' : ''}`} />
                      </Button>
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

                    {/* 复盘批注笔记 */}
                    <div className="mt-6 pt-4 border-t border-border/60 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <StickyNote className="h-3.5 w-3.5 text-primary" />
                          复盘批注（记录后续应验与心得）
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleSaveNote}
                          className="h-7 px-2.5 text-xs"
                        >
                          保存批注
                        </Button>
                      </div>
                      <textarea
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="写下你的复盘记录，例如：一周后事情进展如何、哪些提醒应验了…"
                        rows={2}
                        maxLength={500}
                        className="w-full rounded-xl border border-border/75 bg-muted/25 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:border-primary/60 resize-none leading-relaxed"
                      />
                    </div>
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
