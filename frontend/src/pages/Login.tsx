import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useGlobalState } from '@/store'
import { LogIn, Loader2 } from 'lucide-react'
import { GithubIcon } from '@/components/GithubIcon'
import { formatRateLimit, isHigherRateLimit } from '@/utils/rateLimit'
import { API_BASE } from '@/config/api'

const OAUTH_STATE_KEY = 'oauth_state'

export default function LoginPage() {
  const { login_type } = useParams()
  const [searchParams] = useSearchParams()
  const { setJwt, settings } = useGlobalState()
  const loginRaisesQuota =
    !!settings.enable_rate_limit && isHigherRateLimit(settings.user_rate_limit, settings.rate_limit)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleGithubCallback = async (code: string, state: string | null) => {
    if (!state || state !== sessionStorage.getItem(OAUTH_STATE_KEY)) {
      setError('登录失败：state 校验失败，请重新登录')
      return
    }
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/api/v1/oauth`, {
        method: 'POST',
        body: JSON.stringify({
          login_type: 'github',
          code,
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(`${response.status} ${text}`)
      }

      const token = await response.json()
      sessionStorage.removeItem(OAUTH_STATE_KEY)
      setJwt(token)
      window.location.href = '/'
    } catch (err) {
      console.error(err)
      setError(`登录失败：${err instanceof Error ? err.message : '未知错误'}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (login_type === 'github') {
      const code = searchParams.get('code')
      if (code) {
        handleGithubCallback(code, searchParams.get('state'))
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [login_type, searchParams])

  const onGithubLogin = async () => {
    try {
      setLoading(true)
      setError('')
      const state = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
        b.toString(16).padStart(2, '0')
      ).join('')
      sessionStorage.setItem(OAUTH_STATE_KEY, state)
      const query = new URLSearchParams({
        login_type: 'github',
        redirect_url: `${window.location.origin}/login/github`,
        state,
      })
      const response = await fetch(`${API_BASE}/api/v1/login?${query}`, {
        method: 'GET',
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(`${response.status} ${text}`)
      }

      const redirectUrl = await response.json()
      window.location.href = redirectUrl
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : '登录失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto py-4 md:py-10">
      <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/15">
            <LogIn className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-semibold text-foreground">登录灵枢占卜</h1>
          <p className="text-sm text-muted-foreground">
            {loginRaisesQuota ? '登录后可享受更高的占卜调用额度' : '使用 GitHub 账号快捷登录'}
          </p>
        </div>

        {loginRaisesQuota && (
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl border border-border/70 bg-muted/40 p-3.5">
              <div className="text-xs text-muted-foreground">游客</div>
              <div className="mt-1 text-sm font-semibold font-mono-data">
                {formatRateLimit(settings.rate_limit)}
              </div>
            </div>
            <div className="rounded-xl border border-primary/35 bg-primary/8 p-3.5">
              <div className="text-xs text-primary">登录后</div>
              <div className="mt-1 text-sm font-semibold font-mono-data text-primary">
                {formatRateLimit(settings.user_rate_limit)}
              </div>
            </div>
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-3">
          <Button
            type="button"
            onClick={onGithubLogin}
            disabled={loading}
            className="w-full h-12 gap-2.5 text-sm font-medium rounded-xl"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                正在跳转登录…
              </>
            ) : (
              <>
                <GithubIcon className="h-5 w-5" />
                使用 GitHub 登录
              </>
            )}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            仅用于识别您的 GitHub 身份，不会发布任何内容
          </p>
        </div>
      </div>
    </div>
  )
}
