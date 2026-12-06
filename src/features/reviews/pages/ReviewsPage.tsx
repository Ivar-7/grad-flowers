import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PenLine } from 'lucide-react'
import { useSiteContent } from '@/features/content/state/useSiteContent'
import { useCatalog } from '@/features/flowers/state/useCatalog'
import { ErrorState } from '@/shared/errors/ErrorState'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { inputClass } from '@/shared/ui/Field'
import { LoadingState } from '@/shared/ui/LoadingState'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { cn } from '@/shared/utils/cn'
import { ReviewCard } from '../components/ReviewCard'
import { ReviewForm } from '../components/ReviewForm'
import { ReviewSummary } from '../components/ReviewSummary'
import {
  DEFAULT_REVIEW_FILTERS,
  RATINGS,
  REVIEW_SORT_LABELS,
  filterReviews,
  summarizeReviews,
  type ReviewFilters,
  type ReviewSort,
} from '../state/reviewStats'
import { useApprovedReviews } from '../state/useReviews'
import { GENERAL_REVIEW_TARGET } from '../types/review.schema'
import { useNavPageTitle } from '@/features/content/state/usePageTitle'

function chipClass(isSelected: boolean) {
  return cn(
    'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none',
    isSelected
      ? 'bg-rose-600 text-white shadow-xs'
      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700',
  )
}

export function ReviewsPage() {
  useNavPageTitle('reviews')
  const copy = useSiteContent('reviews')
  const { products } = useCatalog()
  const { items, isLoading, error, retry } = useApprovedReviews()
  const [searchParams] = useSearchParams()
  const [filters, setFilters] = useState<ReviewFilters>(DEFAULT_REVIEW_FILTERS)
  const [isWriting, setIsWriting] = useState(searchParams.get('write') === '1')

  const stats = useMemo(() => summarizeReviews(items), [items])
  const results = useMemo(() => filterReviews(items, filters), [items, filters])
  const isFiltered =
    filters.rating !== 0 || filters.target !== DEFAULT_REVIEW_FILTERS.target

  const targetLabel = (target: string) =>
    target === GENERAL_REVIEW_TARGET
      ? undefined
      : (products.find((product) => product.id === target)?.name ??
        (target === 'custom' ? 'a custom bouquet' : undefined))
  const reviewedTargets = [...new Set(items.map((review) => review.target))]

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHeading
          as="h1"
          eyebrow={copy.eyebrow}
          title={copy.title}
          description={copy.description}
          descriptionClassName="max-w-2xl"
        />
        <Button
          size="lg"
          onClick={() => setIsWriting((open) => !open)}
          aria-expanded={isWriting}
          leftIcon={<PenLine className="h-5 w-5" aria-hidden="true" />}
        >
          {isWriting ? 'Close the form' : 'Write a review'}
        </Button>
      </div>

      {isWriting && (
        <div className="mb-10">
          <ReviewForm />
        </div>
      )}

      {isLoading && <LoadingState message="Loading reviews..." />}
      {!isLoading && error && (
        <ErrorState
          error={error}
          title="Could not load reviews"
          onRetry={retry}
          actionLabel="Try again"
        />
      )}

      {!isLoading && !error && (
        <>
          <ReviewSummary stats={stats} className="mb-8" />

          {items.length > 0 && (
            <div className="mb-6 flex flex-col gap-4">
              <div
                role="group"
                aria-label="Filter by rating"
                className="flex flex-wrap items-center gap-2"
              >
                <button
                  type="button"
                  aria-pressed={filters.rating === 0}
                  onClick={() => setFilters({ ...filters, rating: 0 })}
                  className={chipClass(filters.rating === 0)}
                >
                  All ({stats.count})
                </button>
                {RATINGS.map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    aria-pressed={filters.rating === rating}
                    onClick={() => setFilters({ ...filters, rating })}
                    className={chipClass(filters.rating === rating)}
                  >
                    {rating} star{rating === 1 ? '' : 's'} (
                    {stats.distribution[rating]})
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="review-filter-target" className="sr-only">
                  Show reviews about
                </label>
                <select
                  id="review-filter-target"
                  value={filters.target}
                  onChange={(event) =>
                    setFilters({ ...filters, target: event.target.value })
                  }
                  className={cn(inputClass, 'w-auto cursor-pointer')}
                >
                  <option value="all">All bouquets</option>
                  {reviewedTargets.map((target) => (
                    <option key={target} value={target}>
                      {target === GENERAL_REVIEW_TARGET
                        ? 'The shop overall'
                        : (targetLabel(target) ?? target)}
                    </option>
                  ))}
                </select>

                <label htmlFor="review-sort" className="sr-only">
                  Sort reviews
                </label>
                <select
                  id="review-sort"
                  value={filters.sort}
                  onChange={(event) =>
                    setFilters({
                      ...filters,
                      sort: event.target.value as ReviewSort,
                    })
                  }
                  className={cn(inputClass, 'w-auto cursor-pointer')}
                >
                  {Object.entries(REVIEW_SORT_LABELS).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>

                {isFiltered && (
                  <button
                    type="button"
                    onClick={() =>
                      setFilters({
                        ...DEFAULT_REVIEW_FILTERS,
                        sort: filters.sort,
                      })
                    }
                    className="cursor-pointer text-xs font-semibold text-neutral-700 underline underline-offset-4 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>
          )}

          {results.length === 0 ? (
            <EmptyState
              title={
                items.length === 0
                  ? 'No reviews yet'
                  : 'No reviews match these filters'
              }
              description={
                items.length === 0
                  ? 'Be the first to tell others about your bouquet.'
                  : 'Try a different rating or bouquet.'
              }
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {results.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  targetLabel={targetLabel(review.target)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
