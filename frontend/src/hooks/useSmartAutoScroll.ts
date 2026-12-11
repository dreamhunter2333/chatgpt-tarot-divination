import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * 智能自动滚动 Hook（桌面端 & 移动端通用）：
 * - 仅在 streaming === true（实时流式生成中）且用户未主动上滑时，自动跟随最新文字到底部
 * - 静态阅读（streaming === false，如查看历史记录）绝对不会自动滚到底部
 * - 当滚动位置离开顶部超过 120px 时，提供「回到顶部」一键跳回回答开头
 */
export function useSmartAutoScroll(content: string, streaming: boolean) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stickToBottomRef = useRef(true)
  const lastScrollTopRef = useRef(0)
  const pendingRafRef = useRef<number | null>(null)
  const [showScrollToTop, setShowScrollToTop] = useState(false)

  const scrollToLatestNow = useCallback(() => {
    const el = containerRef.current
    if (!el || !stickToBottomRef.current) return
    el.scrollTop = el.scrollHeight
    lastScrollTopRef.current = el.scrollTop
    setShowScrollToTop(el.scrollTop > 120)
  }, [])

  const scheduleScrollToLatest = useCallback(() => {
    if (!stickToBottomRef.current || pendingRafRef.current !== null) return
    pendingRafRef.current = requestAnimationFrame(() => {
      pendingRafRef.current = null
      scrollToLatestNow()
    })
  }, [scrollToLatestNow])

  const handleScroll = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    const currentTop = el.scrollTop
    const distanceFromBottom = el.scrollHeight - currentTop - el.clientHeight

    // 只有当滚动条真正往上移动（用户主动上滑回看）时才解除自动跟随
    if (currentTop < lastScrollTopRef.current - 6 && distanceFromBottom > 48) {
      stickToBottomRef.current = false
    } else if (distanceFromBottom <= 48) {
      stickToBottomRef.current = true
    }

    lastScrollTopRef.current = currentTop
    setShowScrollToTop(currentTop > 120)
  }, [])

  const scrollToTop = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = containerRef.current
    if (!el) return
    stickToBottomRef.current = false
    setShowScrollToTop(false)
    el.scrollTo({ top: 0, behavior })
  }, [])

  // 清空内容时重置状态
  useEffect(() => {
    if (!content) {
      stickToBottomRef.current = true
      lastScrollTopRef.current = 0
      setShowScrollToTop(false)
    }
  }, [content])

  // 当流式生成启动时，恢复紧贴底部
  useEffect(() => {
    if (streaming) {
      stickToBottomRef.current = true
      scheduleScrollToLatest()
    }
  }, [streaming, scheduleScrollToLatest])

  // 仅在流式生成中（streaming === true）才随新文字自动滚到底部
  useEffect(() => {
    if (!streaming || !content || !stickToBottomRef.current) return
    scheduleScrollToLatest()
  }, [content, streaming, scheduleScrollToLatest])

  // 仅在流式生成中监听 DOM 高度变化，捕获 MarkdownBlock 异步 setHTML 后的真实高度
  useEffect(() => {
    const el = containerRef.current
    if (!el || !streaming || typeof MutationObserver === 'undefined') return
    const observer = new MutationObserver(() => {
      if (stickToBottomRef.current) {
        scheduleScrollToLatest()
      }
    })
    observer.observe(el, { childList: true, subtree: true, characterData: true })
    return () => observer.disconnect()
  }, [streaming, scheduleScrollToLatest])

  // 组件卸载时清理未执行的 rAF
  useEffect(() => {
    return () => {
      if (pendingRafRef.current !== null) {
        cancelAnimationFrame(pendingRafRef.current)
      }
    }
  }, [])

  return {
    containerRef,
    handleScroll,
    scrollToTop,
    showScrollToTop,
  }
}
