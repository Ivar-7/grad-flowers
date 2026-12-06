import { useNavigate, useSearchParams } from 'react-router-dom'
import { AuthForm } from '../components/AuthForm'
import type { AuthMode } from '../types/auth.types'
import { usePageTitle } from '@/features/content/state/usePageTitle'

/** Only same-site paths are followed after signing in, never another origin. */
function safeNextPath(value: string | null): string | null {
  return value && /^\/(?![/\\])/.test(value) ? value : null
}

export function AuthPage() {
  usePageTitle('Sign in')
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const next = safeNextPath(searchParams.get('next'))
  const rawMode = searchParams.get('mode')
  const initialMode: AuthMode =
    rawMode === 'signup' || rawMode === 'forgot-password' ? rawMode : 'signin'

  return (
    <div className="flex-1 flex flex-col items-center justify-center py-12 sm:py-16 px-4 bg-gradient-to-b from-transparent via-neutral-50/50 to-transparent dark:via-neutral-900/20">
      <div className="w-full max-w-md">
        <AuthForm
          initialMode={initialMode}
          onSuccess={next ? () => navigate(next) : undefined}
        />
      </div>
    </div>
  )
}
