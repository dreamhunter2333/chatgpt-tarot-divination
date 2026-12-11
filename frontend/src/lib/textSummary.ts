/**
 * 零依赖提取 Markdown 纯文本摘要，避免首页等非渲染场景引入 markdown-it。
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
