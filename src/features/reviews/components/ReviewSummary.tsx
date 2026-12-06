import { cn } from '@/shared/utils/cn'
import { RATINGS, type ReviewStats } from '../state/reviewStats'
import { StarRating } from './StarRating'

interface ReviewSummaryProps {
  stats: ReviewStats
  className?: string
}

export function ReviewSummary({ stats, className }: ReviewSummaryProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-6 rounded-2xl border border-neutral-200 p-6 sm:flex-row sm:items-center dark:border-neutral-800',
        className,
      )}
    >
      <div className="text-center sm:pr-6">
        <p className="font-display text-5xl font-semibold text-neutral-900 dark:text-white">
          {stats.count ? stats.average.toFixed(1) : '–'}
        </p>
        <StarRating value={stats.average} className="mt-2" />
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          {stats.count} review{stats.count === 1 ? '' : 's'}
        </p>
      </div>

      <ul className="flex-1 space-y-1.5" aria-label="Ratings breakdown">
        {RATINGS.map((rating) => {
          const share = stats.count
            ? Math.round((stats.distribution[rating] / stats.count) * 100)
            : 0
          return (
            <li key={rating} className="flex items-center gap-3 text-sm">
              <span className="w-12 shrink-0 text-neutral-600 dark:text-neutral-400">
                {rating} star{rating === 1 ? '' : 's'}
              </span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                <span
                  style={{ width: `${share}%` }}
                  className="block h-full rounded-full bg-amber-400"
                />
              </span>
              <span className="w-8 shrink-0 text-right text-neutral-600 tabular-nums dark:text-neutral-400">
                {stats.distribution[rating]}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
