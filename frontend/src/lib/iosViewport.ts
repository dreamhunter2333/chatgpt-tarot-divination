/**
 * iOS Safari / 独立 PWA 视口高度与软键盘同步：
 * - 独立 PWA 模式下通过 visualViewport.height * scale 与 window.innerHeight 取较小值，
 *   修复 100vh/100dvh 撑高导致底栏越界的问题；
 * - 软键盘弹起时在 <html> 上设置 data-keyboard-open="true" 并实时写入 visualViewport.height，
 *   让全屏 Chat 界面紧贴键盘上方，不顶飞顶栏也不遮挡输入框。
 */
export function initIosViewportSync(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return

  const root = document.documentElement
  const viewport = window.visualViewport
  if (!viewport) return

  const isTouchWebkit =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('-webkit-touch-callout', 'none')

  if (!isTouchWebkit) return

  const nav = window.navigator as Navigator & { standalone?: boolean }
  const isStandalone =
    Boolean(nav.standalone) || window.matchMedia('(display-mode: standalone)').matches

  const isTextInputElement = (el: Element | null): boolean => {
    if (!el) return false
    const tag = el.tagName
    if (tag === 'TEXTAREA') return true
    if (tag === 'INPUT') {
      const type = (el as HTMLInputElement).type?.toLowerCase() || 'text'
      return !['checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'range', 'color'].includes(type)
    }
    return (el as HTMLElement).isContentEditable
  }

  let baselineHeight = window.innerHeight

  const syncViewportHeight = () => {
    const scale = viewport.scale > 0 ? viewport.scale : 1
    const isPinchZoomed = Math.abs(scale - 1) > 0.05
    const layoutHeight = Math.min(window.innerHeight, Math.round(viewport.height * scale))
    const focusedInput = isTextInputElement(document.activeElement)
    const keyboardLikelyOpen =
      !isPinchZoomed && focusedInput && baselineHeight - viewport.height > 120

    if (keyboardLikelyOpen) {
      root.dataset.keyboardOpen = 'true'
      root.style.setProperty('--app-viewport-height', `${Math.round(viewport.height)}px`)
      return
    }

    if (root.dataset.keyboardOpen === 'true') {
      delete root.dataset.keyboardOpen
    }
    baselineHeight = Math.max(baselineHeight, window.innerHeight)

    if (isStandalone) {
      root.style.setProperty('--app-viewport-height', `${layoutHeight}px`)
    } else {
      root.style.removeProperty('--app-viewport-height')
    }
  }

  const observer = new MutationObserver(() => {
    if (root.dataset.keyboardOpen !== 'true') {
      syncViewportHeight()
    }
  })
  observer.observe(root, { attributeFilter: ['data-keyboard-open'] })

  viewport.addEventListener('resize', syncViewportHeight)
  viewport.addEventListener('scroll', syncViewportHeight)
  window.addEventListener('resize', () => {
    baselineHeight = window.innerHeight
    syncViewportHeight()
  })
  window.addEventListener('pageshow', syncViewportHeight)
  document.addEventListener('focusin', syncViewportHeight)
  document.addEventListener('focusout', () => {
    window.setTimeout(syncViewportHeight, 80)
  })

  syncViewportHeight()
}
