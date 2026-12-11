import MarkdownIt from 'markdown-it'

const md = new MarkdownIt({
  html: false,
  breaks: true,
  linkify: true,
  typographer: true,
})

// 为所有外部链接安全添加 target="_blank" 与 rel="noopener noreferrer"
const defaultLinkOpen =
  md.renderer.rules.link_open ||
  ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))

md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx]
  token.attrSet('target', '_blank')
  token.attrSet('rel', 'noopener noreferrer')
  return defaultLinkOpen(tokens, idx, options, env, self)
}

const ALLOWED_ELEMENTS = [
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'br', 'hr', 'blockquote',
  'ul', 'ol', 'li',
  'strong', 'b', 'em', 'i', 's', 'del', 'mark',
  'code', 'pre',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'a', 'span', 'div',
]

const ALLOWED_ATTRIBUTES = ['href', 'title', 'target', 'rel', 'class']

function stripTurnOuterMarkdownFence(segment: string): string {
  if (/^\s*```(?:markdown|md)\s*\n/i.test(segment)) {
    return segment
      .replace(/^\s*```(?:markdown|md)\s*\n/i, '')
      .replace(/\n```\s*$/, '')
  }
  return segment
}

/**
 * 将 Markdown 文本切分为语义块，以便流式渲染时只重绘最后一个活跃块，
 * 保持已完成的块 DOM 稳定（不闪烁、不打断用户划词选中）。
 */
export function splitMarkdownBlocks(source: string): string[] {
  if (!source) return []

  // 按回答轮次剥离模型误把整轮回答包在 ```markdown ... ``` 代码块里的外层围栏，
  // 避免多轮追问拼接后原结束围栏滞留在中间导致后续内容被误解析为代码块。
  const normalized = source
    .replace(/\r\n?/g, '\n')
    .split(/(\n\n---\n\n> \*\*追问：\*\*[\s\S]*?\n\n)/)
    .map((part, idx) => (idx % 2 === 0 ? stripTurnOuterMarkdownFence(part) : part))
    .join('')
  const lines = normalized.split('\n')
  const blocks: string[] = []
  let current: string[] = []
  let inFence = false
  let fenceChar = ''
  let fenceLen = 0

  const flush = () => {
    if (current.length > 0) {
      const joined = current.join('\n')
      if (joined.trim().length > 0) {
        blocks.push(joined)
      }
      current = []
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trimStart()

    // 检测围栏代码块开关
    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/)
    if (fenceMatch) {
      const marker = fenceMatch[1]
      if (!inFence) {
        inFence = true
        fenceChar = marker[0]
        fenceLen = marker.length
        current.push(line)
        continue
      } else if (marker[0] === fenceChar && marker.length >= fenceLen && trimmed.slice(marker.length).trim() === '') {
        current.push(line)
        inFence = false
        fenceChar = ''
        fenceLen = 0
        continue
      }
    }

    if (inFence) {
      current.push(line)
      continue
    }

    // 空行作为块边界
    if (line.trim() === '') {
      flush()
      continue
    }

    // 标题行独立成块，避免粘在段落后面
    if (/^#{1,6}\s/.test(trimmed) && current.length > 0) {
      flush()
    }

    current.push(line)
  }

  flush()
  return blocks
}

/**
 * 修复流式输出末尾尚未闭合的 Markdown 语法，防止出现原始符号闪烁。
 */
export function repairIncompleteMarkdown(block: string): string {
  let fixed = block

  // 1. 补全未闭合的围栏代码块
  const fenceMatches = fixed.match(/(^|\n)[ \t]*(`{3,}|~{3,})/g)
  if (fenceMatches && fenceMatches.length % 2 === 1) {
    const lastFence = fenceMatches[fenceMatches.length - 1].trim()
    fixed += `\n${lastFence}`
    return fixed
  }

  // 2. 补全未闭合的行内代码 `
  const singleTicks = fixed.match(/(?<!`)`(?!`)/g)
  if (singleTicks && singleTicks.length % 2 === 1) {
    fixed += '`'
  }

  // 3. 补全未闭合的加粗 **
  const boldMarkers = fixed.match(/\*\*/g)
  if (boldMarkers && boldMarkers.length % 2 === 1) {
    fixed += '**'
  }

  // 4. 补全未闭合的删除线 ~~
  const strikeMarkers = fixed.match(/~~/g)
  if (strikeMarkers && strikeMarkers.length % 2 === 1) {
    fixed += '~~'
  }

  return fixed
}

/**
 * 修复 CommonMark 中「**中文内容。**后续汉字」因标点紧邻闭合星号导致无法加粗的问题。
 */
function normalizeCjkBold(text: string): string {
  // 跳过围栏代码块，避免误改代码内容
  if (/^\s*(`{3,}|~{3,})/.test(text)) return text
  return text.replace(
    /\*\*([^*\n]+?[。，、；：！？）》】”’.,;:!?)])\*\*(?=[^\s.,;:!?。，、；：！？）」』】》)\]])/g,
    '**$1** '
  )
}

export function renderMarkdownBlock(block: string, isStreamingTail = false): string {
  const repaired = isStreamingTail ? repairIncompleteMarkdown(block) : block
  return md.render(normalizeCjkBold(repaired))
}

/**
 * 将 Markdown 渲染后的 HTML 安全写入 DOM 元素：
 * 优先使用浏览器原生 Sanitizer API (Element.prototype.setHTML)，
 * 在不支持的浏览器中回退到 markdown-it（已禁用原始 HTML）的安全输出。
 */
export function applySafeHtml(el: HTMLElement, html: string): void {
  const elWithSanitizer = el as HTMLElement & {
    setHTML?: (input: string, options?: { sanitizer?: { elements?: string[]; attributes?: string[] } }) => void
  }

  if (typeof elWithSanitizer.setHTML === 'function') {
    elWithSanitizer.setHTML(html, {
      sanitizer: {
        elements: ALLOWED_ELEMENTS,
        attributes: ALLOWED_ATTRIBUTES,
      },
    })
    return
  }

  // markdown-it 已启用 html: false，所有原始标签均已被转义
  el.innerHTML = html
}

/**
 * 提取纯文本摘要，用于历史记录卡片预览
 */
export function extractMarkdownSummary(markdown: string, maxLength = 110): string {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`~-]/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()

  if (plain.length <= maxLength) return plain
  return `${plain.slice(0, maxLength)}…`
}
