import { useState } from 'react'
import { Star, Trash2 } from 'lucide-react'
import {
  deleteReview,
  moderateReview,
  watchAllReviews,
} from '@/features/reviews/api/reviews.api'
import { StarRating } from '@/features/reviews/components/StarRating'
import type {
  Review,
  ReviewStatus,
} from '@/features/reviews/types/review.schema'
import { ErrorState } from '@/shared/errors/ErrorState'
import { logError } from '@/shared/errors/error-logger'
import { normalizeError } from '@/shared/errors/error-normalizer'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'
import { inputClass } from '@/shared/ui/Field'
import { LoadingState } from '@/shared/ui/LoadingState'
import { cn } from '@/shared/utils/cn'
import { useLiveList } from '@/shared/hooks/useLiveList'

const CONTEXT = { feature: 'admin', action: 'watchAllReviews' }

type Filter = ReviewStatus | 'all'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'pending', label: 'Waiting' },
  { id: 'approved', label: 'Published' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'all', label: 'All' },
]

const STATUS_TONE = {
  pending: 'warning',
  approved: 'success',
  rejected: 'default',
} as const

function ReviewRow({ review }: { review: Review }) {
  const [reply, setReply] = useState(review.reply)
  const [isBusy, setIsBusy] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const run = async (action: () => Promise<void>, fallback: string) => {
    setIsBusy(true)
    setErrorMessage(null)
    try {
      await action()
    } catch (cause) {
      const error = normalizeError(cause, fallback)
      logError(error, { feature: 'admin', action: 'moderateReview' })
      setErrorMessage(error.userMessage)
    } finally {
      setIsBusy(false)
    }
  }

  const change = (changes: Partial<Pick<Review, 'status' | 'featured'>>) =>
    run(
      () =>
        moderateReview(review.id, {
          status: review.status,
          featured: review.featured,
          reply: review.reply,
          ...changes,
        }),
      'Could not update this review.',
    )

  return (
    <li className="space-y-3 rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <StarRating value={review.rating} />
          <Badge variant={STATUS_TONE[review.status]}>{review.status}</Badge>
          {review.featured && <Badge variant="purple">Featured</Badge>}
        </div>
        <span className="text-xs text-neutral-500">
          {new Date(review.createdAt).toLocaleDateString('en-KE')} ·{' '}
          {review.target}
        </span>
      </div>

      <div>
        {review.title && <p className="font-semibold">{review.title}</p>}
        <p className="whitespace-pre-line text-neutral-700 dark:text-neutral-300">
          {review.body}
        </p>
        <p className="mt-1 text-sm font-medium">{review.authorName}</p>
      </div>

      <div>
        <label
          htmlFor={`reply-${review.id}`}
          className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
        >
          Public reply (optional)
        </label>
        <textarea
          id={`reply-${review.id}`}
          rows={2}
          maxLength={500}
          value={reply}
          onChange={(event) => setReply(event.target.value)}
          className={inputClass}
        />
      </div>

      {errorMessage && <ErrorAlert message={errorMessage} />}

      <div className="flex flex-wrap items-center gap-2">
        {review.status !== 'approved' && (
          <Button
            size="sm"
            disabled={isBusy}
            onClick={() => change({ status: 'approved' })}
          >
            Approve
          </Button>
        )}
        {review.status !== 'rejected' && (
          <Button
            size="sm"
            variant="outline"
            disabled={isBusy}
            onClick={() => change({ status: 'rejected' })}
          >
            Reject
          </Button>
        )}
        {review.status === 'approved' && (
          <Button
            size="sm"
            variant="outline"
            disabled={isBusy}
            onClick={() => change({ featured: !review.featured })}
            leftIcon={
              <Star
                className={cn(
                  'size-3.5',
                  review.featured && 'fill-amber-400 text-amber-400',
                )}
                aria-hidden="true"
              />
            }
          >
            {review.featured ? 'Unfeature' : 'Feature on home page'}
          </Button>
        )}
        <Button
          size="sm"
          variant="secondary"
          disabled={isBusy || reply === review.reply}
          onClick={() =>
            run(
              () =>
                moderateReview(review.id, {
                  status: review.status,
                  featured: review.featured,
                  reply: reply.trim(),
                }),
              'Could not save your reply.',
            )
          }
        >
          Save reply
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="ml-auto"
          disabled={isBusy}
          leftIcon={<Trash2 className="size-3.5" aria-hidden="true" />}
          onClick={() => {
            if (window.confirm('Delete this review for good?'))
              void run(
                () => deleteReview(review.id),
                'Could not delete this review.',
              )
          }}
        >
          Delete
        </Button>
      </div>
    </li>
  )
}

export function ReviewsModeration() {
  const { items, isLoading, error, retry } = useLiveList(
    watchAllReviews,
    CONTEXT,
    'Could not load reviews.',
  )
  const [filter, setFilter] = useState<Filter>('pending')

  if (isLoading) return <LoadingState message="Loading reviews..." />
  if (error)
    return (
      <ErrorState
        error={error}
        title="Could not load reviews"
        onRetry={retry}
        actionLabel="Try again"
      />
    )

  const count = (id: Filter) =>
    id === 'all'
      ? items.length
      : items.filter((review) => review.status === id).length
  const shown =
    filter === 'all'
      ? items
      : items.filter((review) => review.status === filter)

  return (
    <div className="space-y-5">
      <div
        role="group"
        aria-label="Show reviews"
        className="flex flex-wrap gap-2"
      >
        {FILTERS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none',
              filter === id
                ? 'bg-rose-600 text-white'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300',
            )}
          >
            {label} ({count(id)})
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState
          title="Nothing here"
          description="No reviews in this list."
        />
      ) : (
        <ul className="space-y-4">
          {shown.map((review) => (
            <ReviewRow
              key={`${review.id}-${review.status}-${review.reply}`}
              review={review}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
