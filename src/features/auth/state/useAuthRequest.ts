import { useState } from 'react'
import { normalizeError } from '@/shared/errors/error-normalizer'

type AuthRequestKind = 'email' | 'google'

/** Runs one auth call at a time, turning failures into a user-facing message. */
export function useAuthRequest(onSuccess?: () => void) {
  const [pending, setPending] = useState<AuthRequestKind | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function run(kind: AuthRequestKind, action: () => Promise<unknown>) {
    setErrorMessage(null)
    setPending(kind)
    try {
      await action()
      onSuccess?.()
    } catch (err) {
      setErrorMessage(normalizeError(err).userMessage)
    } finally {
      setPending(null)
    }
  }

  return {
    run,
    errorMessage,
    clearError: () => setErrorMessage(null),
    isPending: pending !== null,
    isEmailPending: pending === 'email',
    isGooglePending: pending === 'google',
  }
}
