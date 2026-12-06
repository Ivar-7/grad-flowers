import { BadgeCheck } from 'lucide-react'
import { useBrand } from '@/features/content/state/useSiteContent'
import { cn } from '@/shared/utils/cn'
import type { Review } from '../types/review.schema'
import { StarRating } from './StarRating'

const dateFormatter = new Intl.DateTimeFormat('en-KE', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Africa/Nairobi',
})

interface ReviewCardProps {
  review: Review
  /** What the review is about, e.g. the bouquet name. */
  targetLabel?: string
  className?: string
}

export function ReviewCard({
  review,
  targetLabel,
  className,
}: ReviewCardProps) {
  const brand = useBrand()
  return (
    <article
      className={cn(
        'flex h-full flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <StarRating value={review.rating} />
        <time
          dateTime={new Date(review.createdAt).toISOString()}
          className="text-xs text-neutral-500 dark:text-neutral-400"
        >
          {dateFormatter.format(review.createdAt)}
        </time>
      </div>

      {review.title && (
        <h3 className="font-display text-xl leading-snug font-semibold text-neutral-900 dark:text-white">
          {review.title}
        </h3>
      )}
      <p className="flex-1 leading-relaxed whitespace-pre-line text-neutral-700 dark:text-neutral-300">
        {review.body}
      </p>

      <footer className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-semibold text-neutral-900 dark:text-white">
          {review.authorName}
        </span>
        {targetLabel && (
          <span className="text-neutral-500 dark:text-neutral-400">
            on {targetLabel}
          </span>
        )}
      </footer>

      {review.reply && (
        <div className="rounded-xl bg-rose-50 p-4 text-sm dark:bg-rose-950/40">
          <p className="flex items-center gap-1.5 font-semibold text-rose-800 dark:text-rose-200">
            <BadgeCheck className="h-4 w-4" aria-hidden="true" />
            Reply from {brand.name}
          </p>
          <p className="mt-1 whitespace-pre-line text-neutral-700 dark:text-neutral-300">
            {review.reply}
          </p>
        </div>
      )}
    </article>
  )
}
