import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  usePricing,
  useSiteContent,
} from '@/features/content/state/useSiteContent'
import { logError } from '@/shared/errors/error-logger'
import { normalizeError } from '@/shared/errors/error-normalizer'
import type { AppError } from '@/shared/errors/app-error'
import { watchPublishedDesigns } from '../api/designs.api'
import {
  buildProducts,
  isInProductRange,
  isProductId,
} from '../api/flower-catalog'
import { watchProductOverrides } from '../api/flowers.api'
import type { ProductOverrides } from '../types/flower.schema'
import type { BouquetDesign } from '../types/design.types'
import { CatalogContext } from './catalog.context'

interface CatalogProviderProps {
  children: ReactNode
}

/** One live subscription to bouquets and designs, shared by every page. */
export function CatalogProvider({ children }: CatalogProviderProps) {
  const { ranges } = usePricing()
  const { ribbonColours } = useSiteContent('builder')
  const [overrides, setOverrides] = useState<Map<string, ProductOverrides>>(
    new Map(),
  )
  const [designs, setDesigns] = useState<BouquetDesign[]>([])
  const [designsLoaded, setDesignsLoaded] = useState(false)
  const [error, setError] = useState<AppError | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const fail = (cause: Error) => {
      const normalized = normalizeError(
        cause,
        'Could not load bouquets. Please try again.',
      )
      logError(normalized, { feature: 'flowers', action: 'watchCatalog' })
      setError(normalized)
      setDesignsLoaded(true)
    }
    const stopProducts = watchProductOverrides(setOverrides, fail)
    const stopDesigns = watchPublishedDesigns((items) => {
      setDesigns(items)
      setError(null)
      setDesignsLoaded(true)
    }, fail)
    return () => {
      stopProducts()
      stopDesigns()
    }
  }, [attempt])

  const value = useMemo(
    () => ({
      products: buildProducts(
        overrides,
        ranges,
        ribbonColours.map((colour) => colour.name),
      ),
      designs: designs
        .filter(
          (design) =>
            isProductId(design.category) &&
            isInProductRange(ranges, design.category, design.price),
        )
        .sort(
          (a, b) => a.price - b.price || a.nickname.localeCompare(b.nickname),
        ),
      isLoading: !designsLoaded,
      error,
      retry: () => {
        setDesignsLoaded(false)
        setError(null)
        setAttempt((count) => count + 1)
      },
    }),
    [overrides, designs, ranges, ribbonColours, designsLoaded, error],
  )

  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  )
}
