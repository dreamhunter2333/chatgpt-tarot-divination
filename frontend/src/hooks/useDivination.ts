import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchEventSource, EventStreamContentType } from '@microsoft/fetch-event-source'
import { useGlobalState } from '@/store'
import { saveHistory } from '@/utils/divinationHistory'
import { getDivinationOption } from '@/config/constants'
import { API_BASE } from '@/config/api'

const IS_TAURI = import.meta.env.VITE_IS_TAURI || ''

export type DivinationParams = { prompt?: string } & Record<string, unknown>

export function useDivination(promptType: string) {
  const { jwt, customOpenAISettings } = useGlobalState()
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
    stop()
    bufferRef.current = ''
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

  const onSubmit = useCallback(
    async (params: DivinationParams) => {
      // 中止可能仍在进行的旧请求
      abortControllerRef.current?.abort()
      const controller = new AbortController()
      abortControllerRef.current = controller

      lastParamsRef.current = params
      setCanRetry(true)
      bufferRef.current = ''
      startTimeRef.current = Date.now()

      setLoading(true)
      setResultLoading(true)
      setStreaming(false)
      setError(null)
      setResult('')
      setElapsedMs(null)
      setShowDrawer(true)

      let firstChunk = true
      let savedHistory = false

      const persistIfNeeded = () => {
        if (savedHistory || !bufferRef.current.trim() || !promptType) return
        const config = getDivinationOption(promptType)
        if (config) {
          savedHistory = true
          saveHistory({
            type: promptType,
            title: config.title,
            prompt: params.prompt || '',
            result: bufferRef.current,
          })
        }
      }

      try {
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
        } else if (IS_TAURI) {
          setError('请在设置中配置 API 地址与 API 密钥')
          setResultLoading(false)
          setLoading(false)
          return
        }

        await fetchEventSource(`${API_BASE}/api/divination`, {
          method: 'POST',
          body: JSON.stringify({
            ...params,
            prompt_type: promptType,
          }),
          headers,
          signal: controller.signal,
          // 切后台不重连，避免重复触发占卜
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
                bufferRef.current += newContent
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
            persistIfNeeded()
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
      } catch (err) {
        if (controller.signal.aborted) {
          // 用户主动停止时保存已生成的部分结果
          persistIfNeeded()
          return
        }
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
    [jwt, customOpenAISettings, promptType, flushBuffer, scheduleFlush]
  )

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
    stop,
    retry,
    reset,
    canRetry,
  }
}
