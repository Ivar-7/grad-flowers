import { createContext } from 'react'
import type { AppError } from '@/shared/errors/app-error'
import type { BouquetDesign } from '../types/design.types'
import type { Flower } from '../types/flower.types'

export interface CatalogContextValue {
  /** The official bouquets with the admin's copy, photos and live prices. */
  products: Flower[]
  /** Published designs whose price is inside their category's band. */
  designs: BouquetDesign[]
  isLoading: boolean
  error: AppError | null
  retry: () => void
}

export const CatalogContext = createContext<CatalogContextValue | null>(null)
