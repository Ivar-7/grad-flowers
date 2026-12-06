import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useSiteContent } from '@/features/content/state/useSiteContent'
import { useCatalog } from '@/features/flowers/state/useCatalog'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { pickShowcase, summarizeReviews } from '../state/reviewStats'
import { useApprovedReviews } from '../state/useReviews'
import { GENERAL_REVIEW_TARGET } from '../types/review.schema'
import { ReviewCard } from './ReviewCard'
import { StarRating } from './StarRating'

const SHOWCASE_COUNT = 3

/** Home page testimonials, drawn from approved reviews. */
export function ReviewsSection() {
  const copy = useSiteContent('reviews')
  const { products } = useCatalog()
  const { items, isLoading, error } = useApprovedReviews()
  if (isLoading || error) return null

  const stats = summarizeReviews(items)
  const targetLabel = (target: string) =>
    target === GENERAL_REVIEW_TARGET
      ? undefined
      : (products.find((product) => product.id === target)?.name ??
        (target === 'custom' ? 'a custom bouquet' : undefined))

  return (
    <section className="bg-neutral-50 py-16 sm:py-24 dark:bg-neutral-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 sm:mb-14 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow={copy.eyebrow}
            title={copy.title}
            description={copy.description}
            className="max-w-2xl"
          />
          <div className="flex flex-col items-start gap-3 md:items-end">
            {stats.count > 0 && (
              <p className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
                <StarRating value={stats.average} />
                <span className="font-semibold">
                  {stats.average.toFixed(1)}
                </span>
                <span>
                  from {stats.count} review{stats.count === 1 ? '' : 's'}
                </span>
              </p>
            )}
            <Link
              to="/reviews"
              className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-rose-600 dark:text-white dark:decoration-neutral-700 dark:hover:decoration-rose-400"
            >
              {stats.count > 0 ? 'Read every review' : 'Be the first to review'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {stats.count > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {pickShowcase(items, SHOWCASE_COUNT).map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                targetLabel={targetLabel(review.target)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
