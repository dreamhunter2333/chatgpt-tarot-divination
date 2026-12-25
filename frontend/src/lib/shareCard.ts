import QRCode from 'qrcode'
import type { ThemePreset } from '@/store'

export type ShareCardLayout = 'long' | 'poster'

export interface ShareCardOptions {
  title: string
  subtitle?: string
  markdown: string
  dark?: boolean
  themePreset?: ThemePreset
  layout?: ShareCardLayout
  dateText?: string
  siteUrl?: string
}

interface SharePalette {
  pageBg: string
  cardBg: string
  cardBorder: string
  fg: string
  muted: string
  primary: string
  subtleBg: string
  divider: string
}

function resolvePalette(themePreset: ThemePreset | undefined, dark: boolean): SharePalette {
  const effective: ThemePreset = themePreset ?? (dark ? 'starlight' : 'paper')
  if (effective === 'celadon') {
    return {
      pageBg: '#EAF2EF',
      cardBg: '#F9FCFB',
      cardBorder: '#C8DDD6',
      fg: '#182829',
      muted: '#57706D',
      primary: '#256C63',
      subtleBg: '#EEF6F3',
      divider: '#D6E6E0',
    }
  }
  if (effective === 'amethyst') {
    return {
      pageBg: '#0E0B1A',
      cardBg: '#17132A',
      cardBorder: '#342B52',
      fg: '#EFEBF9',
      muted: '#A89EC4',
      primary: '#A78BFA',
      subtleBg: '#201A38',
      divider: '#2E264A',
    }
  }
  if (effective === 'starlight') {
    return {
      pageBg: '#0E0C0A',
      cardBg: '#171411',
      cardBorder: '#332D26',
      fg: '#F2ECE1',
      muted: '#A69C8E',
      primary: '#DCA44A',
      subtleBg: '#221E19',
      divider: '#2E2822',
    }
  }
  return {
    pageBg: '#F4EFE4',
    cardBg: '#FFFDF9',
    cardBorder: '#E0D6C5',
    fg: '#1D1915',
    muted: '#736A5F',
    primary: '#9E2A2B',
    subtleBg: '#F6F1E7',
    divider: '#E8DFD0',
  }
}

type StyledBlock =
  | { type: 'h1' | 'h2' | 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'li'; marker: string; text: string }
  | { type: 'quote'; text: string }
  | { type: 'hr' }

function cleanInlineMarkdown(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/_(.+?)_/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/~~(.+?)~~/g, '$1')
    .trim()
}

function parseMarkdownToBlocks(markdown: string): StyledBlock[] {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n')
  const blocks: StyledBlock[] = []
  let inCodeFence = false

  for (const rawLine of lines) {
    const trimmed = rawLine.trim()
    if (trimmed.startsWith('```') || trimmed.startsWith('~~~')) {
      inCodeFence = !inCodeFence
      continue
    }
    if (!trimmed) continue

    if (inCodeFence) {
      blocks.push({ type: 'quote', text: rawLine })
      continue
    }

    if (/^([-*_])\1{2,}$/.test(trimmed)) {
      blocks.push({ type: 'hr' })
      continue
    }

    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/)
    if (heading) {
      const level = heading[1].length
      const type = level === 1 ? 'h1' : level === 2 ? 'h2' : 'h3'
      blocks.push({ type, text: cleanInlineMarkdown(heading[2]) })
      continue
    }

    const quote = trimmed.match(/^>\s*(.+)$/)
    if (quote) {
      blocks.push({ type: 'quote', text: cleanInlineMarkdown(quote[1]) })
      continue
    }

    const ul = trimmed.match(/^[-*+]\s+(.+)$/)
    if (ul) {
      blocks.push({ type: 'li', marker: '•', text: cleanInlineMarkdown(ul[1]) })
      continue
    }

    const ol = trimmed.match(/^(\d+\.)\s+(.+)$/)
    if (ol) {
      blocks.push({ type: 'li', marker: ol[1], text: cleanInlineMarkdown(ol[2]) })
      continue
    }

    // 表格行简化为易读文本
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      if (/^\|[\s-:|]+\|$/.test(trimmed)) continue
      const cells = trimmed
        .slice(1, -1)
        .split('|')
        .map((c) => cleanInlineMarkdown(c))
        .filter(Boolean)
      if (cells.length > 0) {
        blocks.push({ type: 'p', text: cells.join('  ·  ') })
      }
      continue
    }

    blocks.push({ type: 'p', text: cleanInlineMarkdown(trimmed) })
  }

  return blocks
}

const NO_LINE_START_CHARS = new Set('。，、；：！？）》】”’.,;:!?)'.split(''))

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  if (!text) return ['']
  const result: string[] = []
  let line = ''

  for (const ch of Array.from(text)) {
    const testLine = line + ch
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      // 中文排版避头标点：句号/逗号等不单独落在行首
      if (NO_LINE_START_CHARS.has(ch)) {
        result.push(testLine)
        line = ''
      } else {
        result.push(line)
        line = ch
      }
    } else {
      line = testLine
    }
  }
  if (line) result.push(line)
  return result
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/**
 * 在前端使用 Canvas 2D 生成 2x 高清典籍签文长图（PNG DataURL），
 * 供用户在任意手机/微信/桌面浏览器直接长按保存或转发。
 */
export async function generateShareCardDataUrl({
  title,
  subtitle,
  markdown,
  dark = false,
  themePreset,
  layout = 'long',
  dateText,
  siteUrl,
}: ShareCardOptions): Promise<string> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready
    } catch {
      // ignore font loading failures
    }
  }

  const palette = resolvePalette(themePreset, dark)
  const serif = '"Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", Georgia, serif'
  const sans = '"Noto Sans SC", -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'

  if (layout === 'poster') {
    return generatePosterDataUrl({
      title,
      subtitle,
      markdown,
      dateText,
      siteUrl,
      palette,
      serif,
      sans,
    })
  }

  const W = 750
  const PAD_X = 48
  const CARD_PAD = 40
  const CONTENT_W = W - PAD_X * 2 - CARD_PAD * 2
  // iOS Safari 单 Canvas 像素面积上限约 16.7M px，超长内容自动按面积缩放 DPR 保证完整不截断
  const MAX_CANVAS_AREA = 15_500_000

  // 1. 先用离屏上下文测量总高度
  const measureCanvas = document.createElement('canvas')
  const mctx = measureCanvas.getContext('2d')
  if (!mctx) {
    throw new Error('当前浏览器不支持 Canvas 绘图')
  }

  const blocks = parseMarkdownToBlocks(markdown)

  type DrawItem =
    | { kind: 'text'; x: number; y: number; font: string; color: string; text: string }
    | { kind: 'hr'; y: number }
    | { kind: 'quoteBg'; y: number; h: number }

  const drawItems: DrawItem[] = []

  // 计算顶部区域高度（为右上角站点二维码留足呼吸空间）
  const CARD_TOP = 44
  let cursorY = CARD_TOP + 42

  // 品牌行 + 主标题区域 + 右上角二维码
  const headerTopY = cursorY
  const QR_SIZE = 120
  cursorY += QR_SIZE + 34

  // 所问摘要框
  let subtitleLines: string[] = []
  let subtitleBoxY = 0
  let subtitleBoxH = 0
  if (subtitle?.trim()) {
    mctx.font = `400 24px ${sans}`
    subtitleLines = wrapText(mctx, `所问：${subtitle.trim()}`, CONTENT_W - 36)
    subtitleBoxY = cursorY
    subtitleBoxH = subtitleLines.length * 36 + 28
    cursorY += subtitleBoxH + 26
  } else {
    cursorY += 12
  }

  // 分隔线
  const headerDividerY = cursorY
  cursorY += 32

  // 2. 排布全部正文块（完整输出，绝不截断）
  const contentX = PAD_X + CARD_PAD
  for (const block of blocks) {
    if (block.type === 'hr') {
      cursorY += 12
      drawItems.push({ kind: 'hr', y: cursorY })
      cursorY += 24
      continue
    }

    if (block.type === 'h1' || block.type === 'h2' || block.type === 'h3') {
      const size = block.type === 'h1' ? 32 : block.type === 'h2' ? 28 : 25
      const lh = block.type === 'h1' ? 46 : block.type === 'h2' ? 42 : 38
      const font = `600 ${size}px ${serif}`
      const color = block.type === 'h3' ? palette.primary : palette.fg
      mctx.font = font
      cursorY += block.type === 'h1' ? 20 : 14
      const lines = wrapText(mctx, block.text, CONTENT_W)
      for (const line of lines) {
        drawItems.push({ kind: 'text', x: contentX, y: cursorY + size, font, color, text: line })
        cursorY += lh
      }
      cursorY += 8
      continue
    }

    if (block.type === 'quote') {
      const font = `400 24px ${serif}`
      mctx.font = font
      const lines = wrapText(mctx, block.text, CONTENT_W - 36)
      const boxY = cursorY + 4
      const boxH = lines.length * 38 + 24
      drawItems.push({ kind: 'quoteBg', y: boxY, h: boxH })
      let qy = boxY + 14
      for (const line of lines) {
        drawItems.push({ kind: 'text', x: contentX + 18, y: qy + 24, font, color: palette.fg, text: line })
        qy += 38
      }
      cursorY = boxY + boxH + 14
      continue
    }

    if (block.type === 'li') {
      const font = `400 25px ${serif}`
      mctx.font = font
      const indent = block.marker.length > 2 ? 36 : 26
      const lines = wrapText(mctx, block.text, CONTENT_W - indent)
      lines.forEach((line, idx) => {
        if (idx === 0) {
          drawItems.push({
            kind: 'text',
            x: contentX,
            y: cursorY + 25,
            font: `600 25px ${sans}`,
            color: palette.primary,
            text: block.marker,
          })
        }
        drawItems.push({
          kind: 'text',
          x: contentX + indent,
          y: cursorY + 25,
          font,
          color: palette.fg,
          text: line,
        })
        cursorY += 42
      })
      cursorY += 6
      continue
    }

    // 普通段落
    const font = `400 25px ${serif}`
    mctx.font = font
    const lines = wrapText(mctx, block.text, CONTENT_W)
    for (const line of lines) {
      drawItems.push({ kind: 'text', x: contentX, y: cursorY + 25, font, color: palette.fg, text: line })
      cursorY += 42
    }
    cursorY += 12
  }

  // 底部落款区域
  cursorY += 20
  const footerDividerY = cursorY
  cursorY += 58
  const cardBottomY = cursorY
  const totalH = cardBottomY + 44

  // 3. 按总高度自适应 DPR（常规长度 2x 视网膜高清，超长文自动降至安全像素上限内，绝不截断或白屏）
  const maxSafeDpr = Math.sqrt(MAX_CANVAS_AREA / (W * totalH))
  const dpr = Math.max(1, Math.min(2, maxSafeDpr))

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(W * dpr)
  canvas.height = Math.round(totalH * dpr)
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Canvas 渲染初始化失败')
  }
  ctx.scale(dpr, dpr)

  // 外层宣纸/玄夜底色
  ctx.fillStyle = palette.pageBg
  ctx.fillRect(0, 0, W, totalH)

  // 典籍主卡片
  drawRoundedRect(ctx, PAD_X, CARD_TOP, W - PAD_X * 2, cardBottomY - CARD_TOP, 24)
  ctx.fillStyle = palette.cardBg
  ctx.fill()
  ctx.lineWidth = 1.5
  ctx.strokeStyle = palette.cardBorder
  ctx.stroke()

  // 顶部朱砂印章图标（与右侧大号二维码视觉居中对齐）
  const badgeX = contentX
  const badgeY = headerTopY + 34
  drawRoundedRect(ctx, badgeX, badgeY, 56, 56, 14)
  ctx.fillStyle = palette.primary
  ctx.fill()
  ctx.fillStyle = dark ? '#171411' : '#FAF4E8'
  ctx.beginPath()
  ctx.moveTo(badgeX + 28, badgeY + 12)
  ctx.lineTo(badgeX + 31.6, badgeY + 24.4)
  ctx.lineTo(badgeX + 44, badgeY + 28)
  ctx.lineTo(badgeX + 31.6, badgeY + 31.6)
  ctx.lineTo(badgeX + 28, badgeY + 44)
  ctx.lineTo(badgeX + 24.4, badgeY + 31.6)
  ctx.lineTo(badgeX + 12, badgeY + 28)
  ctx.lineTo(badgeX + 24.4, badgeY + 24.4)
  ctx.closePath()
  ctx.fill()

  // 标题与日期（避开右上角二维码）
  const titleMaxW = CONTENT_W - 74 - QR_SIZE - 24
  ctx.fillStyle = palette.fg
  ctx.font = `600 34px ${serif}`
  ctx.fillText(title, badgeX + 74, badgeY + 31, titleMaxW)

  const stamp =
    dateText ||
    new Date().toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
  ctx.fillStyle = palette.muted
  ctx.font = `400 20px ${sans}`
  ctx.fillText(`灵枢占卜 · ${stamp}`, badgeX + 74, badgeY + 58, titleMaxW)

  // 右上角：当前站点地址二维码（前端自动读取 window.location.origin）
  const resolvedUrl =
    siteUrl || (typeof window !== 'undefined' ? window.location.origin : '')
  if (resolvedUrl) {
    try {
      const qrCanvas = document.createElement('canvas')
      await QRCode.toCanvas(qrCanvas, resolvedUrl, {
        width: Math.round(QR_SIZE * dpr),
        margin: 1,
        errorCorrectionLevel: 'M',
        color: {
          dark: palette.fg,
          light: palette.cardBg,
        },
      })
      const qrX = contentX + CONTENT_W - QR_SIZE
      const qrY = headerTopY - 2
      drawRoundedRect(ctx, qrX - 5, qrY - 5, QR_SIZE + 10, QR_SIZE + 10, 12)
      ctx.fillStyle = palette.cardBg
      ctx.fill()
      ctx.lineWidth = 1
      ctx.strokeStyle = palette.cardBorder
      ctx.stroke()
      ctx.drawImage(qrCanvas, qrX, qrY, QR_SIZE, QR_SIZE)

      ctx.fillStyle = palette.muted
      ctx.font = `400 16px ${sans}`
      ctx.textAlign = 'center'
      ctx.fillText('扫码体验', qrX + QR_SIZE / 2, qrY + QR_SIZE + 22)
      ctx.textAlign = 'left'
    } catch (qrErr) {
      console.error('QR code generation failed:', qrErr)
    }
  }

  // 所问摘要框
  if (subtitleLines.length > 0) {
    drawRoundedRect(ctx, contentX, subtitleBoxY, CONTENT_W, subtitleBoxH, 14)
    ctx.fillStyle = palette.subtleBg
    ctx.fill()
    ctx.fillStyle = palette.muted
    ctx.font = `400 24px ${sans}`
    subtitleLines.forEach((line, idx) => {
      ctx.fillText(line, contentX + 18, subtitleBoxY + 38 + idx * 36)
    })
  }

  // 顶部分隔线
  ctx.strokeStyle = palette.divider
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(contentX, headerDividerY)
  ctx.lineTo(contentX + CONTENT_W, headerDividerY)
  ctx.stroke()

  // 渲染正文
  for (const item of drawItems) {
    if (item.kind === 'hr') {
      ctx.strokeStyle = palette.divider
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(contentX, item.y)
      ctx.lineTo(contentX + CONTENT_W, item.y)
      ctx.stroke()
    } else if (item.kind === 'quoteBg') {
      drawRoundedRect(ctx, contentX, item.y, CONTENT_W, item.h, 12)
      ctx.fillStyle = palette.subtleBg
      ctx.fill()
    } else {
      ctx.font = item.font
      ctx.fillStyle = item.color
      ctx.fillText(item.text, item.x, item.y)
    }
  }

  // 底部落款
  ctx.strokeStyle = palette.divider
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(contentX, footerDividerY)
  ctx.lineTo(contentX + CONTENT_W, footerDividerY)
  ctx.stroke()

  ctx.fillStyle = palette.muted
  ctx.font = `400 20px ${sans}`
  ctx.fillText('灵枢占卜 · AI 生成，仅供娱乐与启发思考', contentX, footerDividerY + 34)

  return canvas.toDataURL('image/png')
}

async function generatePosterDataUrl({
  title,
  subtitle,
  markdown,
  dateText,
  siteUrl,
  palette,
  serif,
  sans,
}: {
  title: string
  subtitle?: string
  markdown: string
  dateText?: string
  siteUrl?: string
  palette: SharePalette
  serif: string
  sans: string
}): Promise<string> {
  const W = 900
  const H = 1200
  const dpr = 2
  const canvas = document.createElement('canvas')
  canvas.width = W * dpr
  canvas.height = H * dpr
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('当前浏览器不支持 Canvas 绘图')
  }
  ctx.scale(dpr, dpr)

  // 外底色
  ctx.fillStyle = palette.pageBg
  ctx.fillRect(0, 0, W, H)

  // 主海报卡面 + 内细框装饰
  const M = 46
  drawRoundedRect(ctx, M, M, W - M * 2, H - M * 2, 28)
  ctx.fillStyle = palette.cardBg
  ctx.fill()
  ctx.strokeStyle = palette.cardBorder
  ctx.lineWidth = 2
  ctx.stroke()

  drawRoundedRect(ctx, M + 18, M + 18, W - (M + 18) * 2, H - (M + 18) * 2, 18)
  ctx.strokeStyle = palette.divider
  ctx.lineWidth = 1
  ctx.stroke()

  const contentX = M + 60
  const contentW = W - contentX * 2
  let y = M + 86

  // 顶部品牌标与日期
  ctx.fillStyle = palette.primary
  ctx.font = `600 22px ${sans}`
  ctx.fillText('灵枢占卜 · 签文金句', contentX, y)

  const displayDate =
    dateText ||
    new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
  ctx.fillStyle = palette.muted
  ctx.font = `400 20px ${sans}`
  const dateW = ctx.measureText(displayDate).width
  ctx.fillText(displayDate, contentX + contentW - dateW, y)

  y += 64
  ctx.fillStyle = palette.fg
  ctx.font = `700 46px ${serif}`
  ctx.fillText(title, contentX, y, contentW)

  y += 28
  if (subtitle?.trim()) {
    ctx.font = `400 22px ${sans}`
    const subLines = wrapText(ctx, `所问：${subtitle.trim()}`, contentW - 36).slice(0, 2)
    const boxH = subLines.length * 34 + 26
    drawRoundedRect(ctx, contentX, y, contentW, boxH, 12)
    ctx.fillStyle = palette.subtleBg
    ctx.fill()
    ctx.fillStyle = palette.muted
    subLines.forEach((line, i) => {
      ctx.fillText(line, contentX + 18, y + 34 + i * 34)
    })
    y += boxH + 34
  } else {
    y += 24
  }

  // 分隔线
  ctx.strokeStyle = palette.divider
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(contentX, y)
  ctx.lineTo(contentX + contentW, y)
  ctx.stroke()
  y += 48

  // 提取精炼要点（优先正文段落与列表项，控制高度适配 3:4 版面）
  const blocks = parseMarkdownToBlocks(markdown)
  const highlights: Array<{ text: string; isHeading: boolean }> = []
  for (const b of blocks) {
    if (b.type === 'hr') continue
    if (b.type === 'h1' || b.type === 'h2' || b.type === 'h3') {
      highlights.push({ text: b.text, isHeading: true })
    } else {
      highlights.push({ text: b.text, isHeading: false })
    }
    if (highlights.length >= 9) break
  }

  const maxBodyY = H - M - 205
  for (const item of highlights) {
    if (y > maxBodyY) break
    if (item.isHeading) {
      ctx.font = `600 26px ${serif}`
      ctx.fillStyle = palette.primary
      const lines = wrapText(ctx, item.text, contentW).slice(0, 1)
      for (const line of lines) {
        if (y + 34 > maxBodyY) break
        ctx.fillText(line, contentX, y)
        y += 38
      }
      y += 4
    } else {
      ctx.font = `400 26px ${serif}`
      ctx.fillStyle = palette.fg
      const lines = wrapText(ctx, item.text, contentW)
      for (const line of lines) {
        if (y + 40 > maxBodyY) {
          const chars = Array.from(line)
          ctx.fillText(`${chars.slice(0, Math.max(1, chars.length - 1)).join('')}…`, contentX, y)
          y = maxBodyY + 10
          break
        }
        ctx.fillText(line, contentX, y)
        y += 40
      }
      y += 16
    }
  }

  // 底部落款 + 二维码
  const footerY = H - M - 160
  ctx.strokeStyle = palette.divider
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(contentX, footerY)
  ctx.lineTo(contentX + contentW, footerY)
  ctx.stroke()

  ctx.fillStyle = palette.fg
  ctx.font = `600 24px ${serif}`
  ctx.fillText('观星问卜，以象启思', contentX, footerY + 52)
  ctx.fillStyle = palette.muted
  ctx.font = `400 19px ${sans}`
  ctx.fillText('扫码体验 25+ 门东西方 AI 占卜与排盘', contentX, footerY + 88)

  const qrSize = 108
  const qrX = contentX + contentW - qrSize
  const qrY = footerY + 20
  const resolvedUrl =
    siteUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://divination.app.awsl.uk')
  try {
    const qrDataUrl = await QRCode.toDataURL(resolvedUrl, {
      width: qrSize * 2,
      margin: 1,
      color: { dark: palette.fg, light: '#00000000' },
    })
    await new Promise<void>((resolve) => {
      const img = new Image()
      img.onload = () => {
        ctx.drawImage(img, qrX, qrY, qrSize, qrSize)
        resolve()
      }
      img.onerror = () => resolve()
      img.src = qrDataUrl
    })
  } catch {
    // ignore QR generation failures
  }

  return canvas.toDataURL('image/png')
}
