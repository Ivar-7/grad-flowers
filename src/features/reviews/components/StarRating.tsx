import { Star } from 'lucide-react'
import { cn } from '@/shared/utils/cn'

const STARS = [1, 2, 3, 4, 5] as const

interface StarRatingProps {
  /** Average or exact rating from 0 to 5. */
  value: number
  className?: string
  starClassName?: string
}

/** Read-only stars, with the rating spoken for screen readers. */
export function StarRating({
  value,
  className,
  starClassName,
}: StarRatingProps) {
  return (
    <span
      role="img"
      aria-label={`${value.toFixed(1)} out of 5 stars`}
      className={cn('inline-flex items-center gap-0.5', className)}
    >
      {STARS.map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={cn(
            'size-4',
            value >= star - 0.25
              ? 'fill-amber-400 text-amber-400'
              : 'text-neutral-300 dark:text-neutral-600',
            starClassName,
          )}
        />
      ))}
    </span>
  )
}

interface StarInputProps {
  value: number
  onChange: (rating: number) => void
  label: string
}

/** Click-to-rate stars, built as a radio group so keyboards and screen readers work. */
export function StarInput({ value, onChange, label }: StarInputProps) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex items-center gap-1"
    >
      {STARS.map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} star${star === 1 ? '' : 's'}`}
          onClick={() => onChange(star)}
          className="cursor-pointer rounded-md p-0.5 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
        >
          <Star
            aria-hidden="true"
            className={cn(
              'size-7 transition-colors',
              value >= star
                ? 'fill-amber-400 text-amber-400'
                : 'text-neutral-300 hover:text-amber-300 dark:text-neutral-600',
            )}
          />
        </button>
      ))}
    </div>
  )
}
