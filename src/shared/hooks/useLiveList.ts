import { useCallback, useEffect, useState } from 'react'
import { logError } from '../errors/error-logger'
import { normalizeError } from '../errors/error-normalizer'
import type { AppError } from '../errors/app-error'

export type LiveSubscribe<T> = (
  onChange: (items: T[]) => void,
  onError: (error: Error) => void,
) => () => void

interface LiveListState<T> {
  items: T[]
  isLoading: boolean
  error: AppError | null
}

/**
 * Subscribes to a live list for as long as the component is mounted.
 * `subscribe` must be stable (declared at module level or memoised).
 */
export function useLiveList<T>(
  subscribe: LiveSubscribe<T>,
  context: { feature: string; action: string },
  failureMessage = 'Could not load this page. Please try again.',
) {
  const [state, setState] = useState<LiveListState<T>>({
    items: [],
    isLoading: true,
    error: null,
  })
  const [attempt, setAttempt] = useState(0)
  const { feature, action } = context

  useEffect(() => {
    return subscribe(
      (items) => setState({ items, isLoading: false, error: null }),
      (cause) => {
        const error = normalizeError(cause, failureMessage)
        logError(error, { feature, action })
        setState({ items: [], isLoading: false, error })
      },
    )
  }, [subscribe, attempt, feature, action, failureMessage])

  const retry = useCallback(() => {
    setState((current) => ({ ...current, isLoading: true, error: null }))
    setAttempt((count) => count + 1)
  }, [])

  return { ...state, retry }
}
