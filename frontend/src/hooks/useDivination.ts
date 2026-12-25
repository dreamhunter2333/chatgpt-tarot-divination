import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchEventSource, EventStreamContentType } from '@microsoft/fetch-event-source'
import { useGlobalState } from '@/store'
import {
  DivinationHistoryItem,
  HistoryConversationTurn,
  saveHistory,
  updateHistoryResult,
} from '@/utils/divinationHistory'
import { getDivinationOption } from '@/config/constants'
import { API_BASE } from '@/config/api'

const IS_TAURI = import.meta.env.VITE_IS_TAURI || ''

export type DivinationParams = { prompt?: string } & Record<string, unknown>

type ConversationTurn = HistoryConversationTurn

const TEXT_ONLY_TYPES = new Set(['tarot', 'dream', 'name'])

export function canFollowUpHistoryItem(item: DivinationHistoryItem | null): boolean {
  if (!item) return false
  if (item.params && typeof item.params.prompt === 'string') return true
  return TEXT_ONLY_TYPES.has(item.type) && Boolean(item.prompt)
}

export function useDivination(promptType: string) {
  const { jwt, customOpenAISettings, readingStyle, locale } = useGlobalState()
  const [result, setResult] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [resultLoading, setResultLoading] = useState(false)
  const [streaming, setStreaming] = useState(false)
  const [showDrawer, setShowDrawer] = useState(false)
  const [elapsedMs, setElapsedMs] = useState<number | null>(null)
  const [canRetry, setCanRetry] = useState(false)

  const abortControllerRef = useRef<AbortController | null>(null)
  const bufferRef = useRef('')
  const rafRef = useRef<number | null>(null)
  const lastParamsRef = useRef<DivinationParams | null>(null)
  const conversationRef = useRef<ConversationTurn[]>([])
  const historyIdRef = useRef<string | null>(null)
  const sessionIdRef = useRef(0)
  const startTimeRef = useRef<number>(0)

  const flushBuffer = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    setResult(bufferRef.current)
  }, [])

  const scheduleFlush = useCallback(() => {
    if (rafRef.current !== null) return
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null
      setResult(bufferRef.current)
    })
  }, [])

  const stop = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    flushBuffer()
    setLoading(false)
    setResultLoading(false)
    setStreaming(false)
    if (startTimeRef.current) {
      setElapsedMs(Date.now() - startTimeRef.current)
    }
  }, [flushBuffer])

  const reset = useCallback(() => {
    sessionIdRef.current += 1
    stop()
    bufferRef.current = ''
    conversationRef.current = []
    historyIdRef.current = null
    setResult('')
    setError(null)
    setElapsedMs(null)
  }, [stop])

  // 组件卸载时清理进行中的流式请求和动画帧
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  const buildHeaders = useCallback((): Record<string, string> | null => {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${jwt || 'xxx'}`,
      'Content-Type': 'application/json',
    }

    if (customOpenAISettings.enable) {
      const apiStyle = customOpenAISettings.apiStyle || 'chat'
      headers['x-api-key'] = customOpenAISettings.apiKey
      headers['x-api-url'] = customOpenAISettings.baseUrl
      headers['x-api-model'] = customOpenAISettings.model
      headers['x-api-style'] = apiStyle
      if (apiStyle === 'chat' || apiStyle === 'messages') {
        headers['x-api-temperature'] = String(customOpenAISettings.temperature ?? 0.9)
      } else if (customOpenAISettings.reasoningEffort) {
        headers['x-api-reasoning-effort'] = customOpenAISettings.reasoningEffort
      }
      return headers
    }

    if (IS_TAURI) {
      setError('请在设置中配置 API 地址与 API 密钥')
      setResultLoading(false)
      setLoading(false)
      setStreaming(false)
      return null
    }

    return headers
  }, [jwt, customOpenAISettings])

  const streamRequest = useCallback(
    async (
      body: Record<string, unknown>,
      prefixMarkdown: string,
      onComplete: (assistantText: string) => void
    ) => {
      const requestSessionId = sessionIdRef.current
      abortControllerRef.current?.abort()
      const controller = new AbortController()
      abortControllerRef.current = controller

      const headers = buildHeaders()
      if (!headers) return

      startTimeRef.current = Date.now()
      let turnBuffer = ''
      let firstChunk = true
      let completed = false

      const finalizeTurn = () => {
        if (
          completed ||
          sessionIdRef.current !== requestSessionId ||
          (!turnBuffer.trim() && !prefixMarkdown)
        ) {
          return
        }
        completed = true
        onComplete(turnBuffer)
      }

      try {
        await fetchEventSource(`${API_BASE}/api/divination`, {
          method: 'POST',
          body: JSON.stringify(body),
          headers,
          signal: controller.signal,
          openWhenHidden: true,
          async onopen(response) {
            const contentType = response.headers.get('content-type') || ''
            if (response.ok && contentType.includes(EventStreamContentType)) {
              setStreaming(true)
              return
            }
            if (response.status >= 400) {
              let detail = ''
              try {
                const text = await response.text()
                try {
                  const parsed = JSON.parse(text)
                  detail = parsed.detail || parsed.error || text
                } catch {
                  detail = text
                }
              } catch {
                detail = response.statusText
              }
              throw new Error(detail || `请求失败（HTTP ${response.status}）`)
            }
          },
          onmessage(msg) {
            if (controller.signal.aborted) return
            if (msg.event === 'FatalError') {
              throw new Error(msg.data || '服务端流式生成中断')
            }
            if (!msg.data) return
            try {
              const newContent = JSON.parse(msg.data)
              if (typeof newContent === 'string') {
                turnBuffer += newContent
                bufferRef.current = prefixMarkdown + turnBuffer
                scheduleFlush()
                if (firstChunk) {
                  firstChunk = false
                  setResultLoading(false)
                  setLoading(false)
                }
              }
            } catch (parseErr) {
              console.error('SSE chunk parse error:', parseErr)
            }
          },
          onclose() {
            flushBuffer()
            setStreaming(false)
            setElapsedMs(Date.now() - startTimeRef.current)
            finalizeTurn()
          },
          onerror(err) {
            if (controller.signal.aborted) {
              throw err
            }
            const message = err instanceof Error ? err.message : '占卜连接异常，请稍后重试'
            setError(message)
            setStreaming(false)
            throw err
          },
        })
        // @microsoft/fetch-event-source 在外部 abort 时会正常 resolve 且不触发 onclose，
        // 在此处兜底 finalizeTurn() 确保主动停止时也会提交当前已生成的内容。
        finalizeTurn()
      } catch (err) {
        if (controller.signal.aborted) {
          finalizeTurn()
          return
        }
        finalizeTurn()
        const message = err instanceof Error ? err.message : '占卜失败，请稍后重试'
        setError(message)
        setStreaming(false)
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null
          flushBuffer()
          setLoading(false)
          setResultLoading(false)
          setStreaming(false)
        }
      }
    },
    [buildHeaders, flushBuffer, scheduleFlush]
  )

  const onSubmit = useCallback(
    async (params: DivinationParams) => {
      sessionIdRef.current += 1
      lastParamsRef.current = params
      conversationRef.current = []
      historyIdRef.current = null
      bufferRef.current = ''

      setCanRetry(true)
      setLoading(true)
      setResultLoading(true)
      setStreaming(false)
      setError(null)
      setResult('')
      setElapsedMs(null)
      setShowDrawer(true)

      await streamRequest(
        {
          ...params,
          prompt_type: promptType,
          reading_style: readingStyle,
          locale,
        },
        '',
        (assistantText) => {
          const initialTurns: ConversationTurn[] = [{ role: 'assistant', content: assistantText }]
          conversationRef.current = initialTurns
          const config = getDivinationOption(promptType)
          if (config) {
            historyIdRef.current = saveHistory({
              type: promptType,
              title: config.title,
              prompt: params.prompt || '',
              result: bufferRef.current,
              params,
              messages: initialTurns,
            })
          }
        }
      )
    },
    [promptType, readingStyle, locale, streamRequest]
  )

  /**
   * 基于当前占卜结果继续多轮追问
   */
  const askFollowUp = useCallback(
    async (question: string) => {
      const cleanQuestion = question.trim()
      if (!cleanQuestion || !lastParamsRef.current || streaming || loading) return

      const nextHistory: ConversationTurn[] = [
        ...conversationRef.current,
        { role: 'user', content: cleanQuestion },
      ]

      const targetHistoryId = historyIdRef.current
      const quotedQuestion = cleanQuestion.replace(/\n/g, '\n> ')
      const prefix = `${bufferRef.current.trimEnd()}\n\n---\n\n> **追问：** ${quotedQuestion}\n\n`
      bufferRef.current = prefix
      setResult(prefix)
      setError(null)
      setLoading(true)
      setResultLoading(false)
      setStreaming(true)

      await streamRequest(
        {
          ...lastParamsRef.current,
          prompt_type: promptType,
          reading_style: readingStyle,
          locale,
          history: nextHistory,
        },
        prefix,
        (assistantText) => {
          const trimmedAssistant = assistantText.trim()
          const updatedTurns: ConversationTurn[] = trimmedAssistant
            ? [...nextHistory, { role: 'assistant', content: assistantText }]
            : nextHistory
          conversationRef.current = updatedTurns
          if (targetHistoryId) {
            updateHistoryResult(targetHistoryId, promptType, `${prefix}${assistantText}`, updatedTurns)
          }
        }
      )
    },
    [loading, promptType, readingStyle, locale, streaming, streamRequest]
  )

  const loadHistoryRecord = useCallback((item: DivinationHistoryItem | null) => {
    sessionIdRef.current += 1
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    setLoading(false)
    setResultLoading(false)
    setStreaming(false)
    setError(null)
    setElapsedMs(null)

    if (!item) {
      bufferRef.current = ''
      lastParamsRef.current = null
      conversationRef.current = []
      historyIdRef.current = null
      setResult('')
      return
    }

    bufferRef.current = item.result
    historyIdRef.current = item.id
    if (item.params && typeof item.params.prompt === 'string') {
      lastParamsRef.current = item.params as DivinationParams
    } else if (TEXT_ONLY_TYPES.has(item.type) && item.prompt) {
      lastParamsRef.current = { prompt: item.prompt }
    } else {
      lastParamsRef.current = null
    }
    conversationRef.current =
      item.messages && item.messages.length > 0
        ? item.messages
        : item.result
          ? [{ role: 'assistant', content: item.result }]
          : []
    setResult(item.result)
  }, [])

  const retry = useCallback(() => {
    if (lastParamsRef.current) {
      onSubmit(lastParamsRef.current)
    }
  }, [onSubmit])

  return {
    result,
    error,
    loading,
    resultLoading,
    streaming,
    elapsedMs,
    showDrawer,
    setShowDrawer,
    onSubmit,
    askFollowUp,
    loadHistoryRecord,
    stop,
    retry,
    reset,
    canRetry,
  }
}
