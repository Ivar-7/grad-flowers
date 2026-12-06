import type { AppError } from '@/shared/errors/app-error'
import { ErrorState } from '@/shared/errors/ErrorState'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'
import type { CatalogView, DesignListing } from '../state/catalogFilters'
import type { Flower } from '../types/flower.types'
import { DesignCard } from './DesignCard'
import { FlowerCard } from './FlowerCard'

interface FlowerGridProps {
  view: CatalogView
  flowers: Flower[]
  designs: DesignListing[]
  isLoading: boolean
  error: AppError | null
  hasActiveFilters: boolean
  onRetry: () => void
  onClearFilters: () => void
}

const GRID_CLASS = 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'

export function FlowerGrid({
  view,
  flowers,
  designs,
  isLoading,
  error,
  hasActiveFilters,
  onRetry,
  onClearFilters,
}: FlowerGridProps) {
  if (isLoading)
    return <LoadingState message="Gathering fresh graduation arrangements..." />

  if (error)
    return (
      <ErrorState
        error={error}
        title="Could not load bouquets"
        onRetry={onRetry}
        actionLabel="Try again"
      />
    )

  const isEmpty =
    view === 'bouquets' ? flowers.length === 0 : designs.length === 0
  if (isEmpty)
    return (
      <EmptyState
        title={
          view === 'bouquets'
            ? 'No bouquets match your search'
            : 'No designs match your search'
        }
        description={
          hasActiveFilters
            ? 'Try removing a filter or searching for something broader.'
            : 'Nothing is listed here yet. Check back soon.'
        }
        action={
          hasActiveFilters ? (
            <Button variant="outline" size="sm" onClick={onClearFilters}>
              Clear all filters
            </Button>
          ) : undefined
        }
      />
    )

  return view === 'bouquets' ? (
    <div className={GRID_CLASS}>
      {flowers.map((flower) => (
        <FlowerCard key={flower.id} flower={flower} />
      ))}
    </div>
  ) : (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
      {designs.map((listing) => (
        <DesignCard
          key={listing.key}
          design={listing.design}
          product={listing.product}
        />
      ))}
    </div>
  )
}
