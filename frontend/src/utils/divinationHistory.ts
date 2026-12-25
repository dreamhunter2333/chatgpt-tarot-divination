export interface HistoryConversationTurn {
  role: 'user' | 'assistant'
  content: string
}

export interface DivinationHistoryItem {
  id: string
  type: string
  title: string
  prompt: string
  result: string
  timestamp: number
  params?: Record<string, unknown>
  messages?: HistoryConversationTurn[]
  starred?: boolean
  note?: string
}

const HISTORY_KEY_PREFIX = 'divination_history_'
const MAX_HISTORY_COUNT = 20

/**
 * 生成唯一ID
 * 使用时间戳 + 随机数确保唯一性，避免竞态条件
 */
function generateUniqueId(): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 9)
  return `${timestamp}-${random}`
}

/**
 * 获取指定类型的历史记录
 */
export function getHistoryByType(type: string): DivinationHistoryItem[] {
  try {
    const data = localStorage.getItem(`${HISTORY_KEY_PREFIX}${type}`)
    if (!data) return []
    return JSON.parse(data)
  } catch (error) {
    console.error('Failed to get history:', error)
    return []
  }
}

/**
 * 获取所有类型的历史记录（合并并按时间排序）
 */
export function getHistory(): DivinationHistoryItem[] {
  try {
    const allHistory: DivinationHistoryItem[] = []

    // 遍历 localStorage 获取所有历史记录
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith(HISTORY_KEY_PREFIX)) {
        const data = localStorage.getItem(key)
        if (data) {
          const items = JSON.parse(data) as DivinationHistoryItem[]
          allHistory.push(...items)
        }
      }
    }

    // 按时间倒序排序
    return allHistory.sort((a, b) => b.timestamp - a.timestamp)
  } catch (error) {
    console.error('Failed to get history:', error)
    return []
  }
}

/**
 * 保存历史记录（按类型分开保存），返回生成的记录 ID
 */
export function saveHistory(item: Omit<DivinationHistoryItem, 'id' | 'timestamp'>): string | null {
  try {
    const history = getHistoryByType(item.type)
    const timestamp = Date.now()
    const id = generateUniqueId()

    const newItem: DivinationHistoryItem = {
      ...item,
      id,
      timestamp,
    }

    // 超出上限时始终保留本次新保存的 newItem 及所有已星标记录，优先淘汰未星标的旧记录
    const existingStarred = history.filter((h) => h.starred)
    const existingNormal = history.filter((h) => !h.starred)
    const keepNormal = Math.max(0, MAX_HISTORY_COUNT - 1 - existingStarred.length)
    const limitedHistory = [newItem, ...existingStarred, ...existingNormal.slice(0, keepNormal)].sort(
      (a, b) => b.timestamp - a.timestamp
    )
    localStorage.setItem(`${HISTORY_KEY_PREFIX}${item.type}`, JSON.stringify(limitedHistory))
    return id
  } catch (error) {
    console.error('Failed to save history:', error)
    return null
  }
}

/**
 * 更新已有历史记录的结果与多轮上下文（用于多轮追问后同步完整对话）
 */
export function updateHistoryResult(
  id: string,
  type: string,
  result: string,
  messages?: HistoryConversationTurn[]
): void {
  try {
    const history = getHistoryByType(type)
    const updated = history.map((item) =>
      item.id === id
        ? { ...item, result, ...(messages ? { messages } : {}), timestamp: Date.now() }
        : item
    )
    localStorage.setItem(`${HISTORY_KEY_PREFIX}${type}`, JSON.stringify(updated))
  } catch (error) {
    console.error('Failed to update history:', error)
  }
}

/**
 * 删除指定历史记录
 */
export function deleteHistoryItem(id: string, type: string): void {
  try {
    const history = getHistoryByType(type)
    const filtered = history.filter(item => item.id !== id)
    localStorage.setItem(`${HISTORY_KEY_PREFIX}${type}`, JSON.stringify(filtered))
  } catch (error) {
    console.error('Failed to delete history item:', error)
  }
}

/**
 * 切换单条记录的星标收藏状态
 */
export function toggleHistoryStar(id: string, type: string): { ok: boolean; starred: boolean } {
  try {
    const history = getHistoryByType(type)
    let nextStarred = false
    const updated = history.map((item) => {
      if (item.id !== id) return item
      nextStarred = !item.starred
      return { ...item, starred: nextStarred }
    })
    localStorage.setItem(`${HISTORY_KEY_PREFIX}${type}`, JSON.stringify(updated))
    return { ok: true, starred: nextStarred }
  } catch (error) {
    console.error('Failed to toggle star:', error)
    return { ok: false, starred: false }
  }
}

/**
 * 更新单条记录的复盘批注笔记
 */
export function updateHistoryNote(id: string, type: string, note: string): boolean {
  try {
    const history = getHistoryByType(type)
    const updated = history.map((item) =>
      item.id === id ? { ...item, note: note.trim() } : item
    )
    localStorage.setItem(`${HISTORY_KEY_PREFIX}${type}`, JSON.stringify(updated))
    return true
  } catch (error) {
    console.error('Failed to update note:', error)
    return false
  }
}

/**
 * 导出全部历史记录为 JSON 字符串
 */
export function exportHistoryJson(): string {
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      items: getHistory(),
    },
    null,
    2
  )
}

/**
 * 从 JSON 字符串导入并合并历史记录（按 id 去重）
 */
export function importHistoryJson(rawText: string): number {
  const parsed = JSON.parse(rawText)
  const rawItems: unknown[] = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.items)
      ? parsed.items
      : []

  const grouped = new Map<string, DivinationHistoryItem[]>()
  let importedCount = 0

  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') continue
    const item = entry as Partial<DivinationHistoryItem>
    if (
      typeof item.id !== 'string' ||
      typeof item.type !== 'string' ||
      typeof item.title !== 'string' ||
      typeof item.result !== 'string' ||
      typeof item.timestamp !== 'number'
    ) {
      continue
    }
    const list = grouped.get(item.type) ?? []
    list.push({
      id: item.id,
      type: item.type,
      title: item.title,
      prompt: typeof item.prompt === 'string' ? item.prompt : '',
      result: item.result,
      timestamp: item.timestamp,
      params: item.params,
      messages: Array.isArray(item.messages) ? item.messages : undefined,
      starred: Boolean(item.starred),
      note: typeof item.note === 'string' ? item.note : undefined,
    })
    grouped.set(item.type, list)
  }

  for (const [type, incoming] of grouped.entries()) {
    const existing = getHistoryByType(type)
    const map = new Map<string, DivinationHistoryItem>()
    existing.forEach((item) => map.set(item.id, item))
    for (const item of incoming) {
      if (!map.has(item.id)) {
        importedCount += 1
      }
      map.set(item.id, item)
    }
    const merged = Array.from(map.values()).sort((a, b) => b.timestamp - a.timestamp)
    localStorage.setItem(`${HISTORY_KEY_PREFIX}${type}`, JSON.stringify(merged))
  }

  return importedCount
}

/**
 * 清空所有历史记录
 */
export function clearHistory(): void {
  try {
    const keysToRemove: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith(HISTORY_KEY_PREFIX)) {
        keysToRemove.push(key)
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key))
  } catch (error) {
    console.error('Failed to clear history:', error)
  }
}
