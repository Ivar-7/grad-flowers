import { formatKsh } from '@/shared/utils/currency'
import { Button } from '@/shared/ui/Button'
import type { AppError } from '@/shared/errors/app-error'
import type { BouquetDesign } from '../types/design.types'
import { BouquetPhoto } from './BouquetPhoto'

interface DesignGalleryProps {
  designs: BouquetDesign[]
  selectedId?: string
  candyProductId?: string
  isLoading: boolean
  error: AppError | null
  onSelect: (id: string) => void
  onRetry: () => void
}

export function DesignGallery({
  designs,
  selectedId,
  candyProductId,
  isLoading,
  error,
  onSelect,
  onRetry,
}: DesignGalleryProps) {
  if (isLoading)
    return (
      <p role="status" className="text-sm text-neutral-500">
        Loading designs…
      </p>
    )
  if (error)
    return (
      <div role="alert" className="space-y-2 text-sm">
        <p>{error.userMessage}</p>
        <Button type="button" variant="outline" onClick={onRetry}>
          Try again
        </Button>
      </div>
    )
  if (!designs.length)
    return (
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        No designs are available in this category yet.
      </p>
    )

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {designs.map((design) => (
        <button
          key={design.id}
          type="button"
          aria-pressed={selectedId === design.id}
          onClick={() => onSelect(design.id)}
          className={`overflow-hidden rounded-xl border text-left transition-colors focus-visible:ring-2 focus-visible:ring-rose-500 ${selectedId === design.id ? 'border-rose-500 ring-2 ring-rose-500' : 'border-neutral-200 hover:border-rose-500 dark:border-neutral-700'}`}
        >
          <BouquetPhoto
            src={design.imageUrl}
            alt={design.imageAlt}
            candy={Boolean(
              candyProductId && design.category !== candyProductId,
            )}
            className="aspect-square"
          />
          <span className="block px-3 pt-2 text-sm font-semibold">
            {design.nickname}
          </span>
          <span className="block px-3 pb-2 text-sm font-semibold text-rose-700 dark:text-rose-400">
            {formatKsh(design.price)}
          </span>
        </button>
      ))}
    </div>
  )
}
