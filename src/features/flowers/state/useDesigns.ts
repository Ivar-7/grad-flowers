import { useEffect, useState } from 'react'
import { logError, normalizeError } from '@/shared/errors'
import type { AppError } from '@/shared/errors/app-error'
import { watchDesigns } from '../api/designs.api'
import type { BouquetDesign } from '../types/design.types'

export function useDesigns(includeInactive = false) {
  const [designs, setDesigns] = useState<BouquetDesign[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<AppError | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(
    () =>
      watchDesigns(
        includeInactive,
        (items) => {
          setDesigns(items)
          setError(null)
          setIsLoading(false)
        },
        (cause) => {
          const normalized = normalizeError(
            cause,
            'Could not load bouquet designs. Please try again.',
          )
          logError(normalized, { feature: 'flowers', action: 'watchDesigns' })
          setError(normalized)
          setIsLoading(false)
        },
      ),
    [includeInactive, attempt],
  )

  return {
    designs,
    isLoading,
    error,
    retry: () => {
      setIsLoading(true)
      setError(null)
      setAttempt((count) => count + 1)
    },
  }
}
