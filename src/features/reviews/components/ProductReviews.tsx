import { useState } from 'react'
import { Button } from '@/shared/ui/Button'
import { summarizeReviews } from '../state/reviewStats'
import { useApprovedReviews } from '../state/useReviews'
import { ReviewCard } from './ReviewCard'
import { ReviewForm } from './ReviewForm'
import { ReviewSummary } from './ReviewSummary'

const VISIBLE_REVIEWS = 4

/** Reviews for a single bouquet, shown on its detail page. */
export function ProductReviews({ productId }: { productId: string }) {
  const { items, isLoading, error } = useApprovedReviews()
  const [isWriting, setIsWriting] = useState(false)
  const [showAll, setShowAll] = useState(false)

  if (isLoading || error) return null

  const reviews = items.filter((review) => review.target === productId)
  const shown = showAll ? reviews : reviews.slice(0, VISIBLE_REVIEWS)

  return (
    <section aria-labelledby="product-reviews" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="product-reviews" className="text-xl font-bold">
          Reviews
        </h2>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsWriting((open) => !open)}
          aria-expanded={isWriting}
        >
          {isWriting ? 'Close' : 'Write a review'}
        </Button>
      </div>

      {reviews.length > 0 ? (
        <>
          <ReviewSummary stats={summarizeReviews(reviews)} />
          <div className="grid gap-4 md:grid-cols-2">
            {shown.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
          {reviews.length > VISIBLE_REVIEWS && !showAll && (
            <Button variant="ghost" onClick={() => setShowAll(true)}>
              Show all {reviews.length} reviews
            </Button>
          )}
        </>
      ) : (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          No reviews for this bouquet yet. Bought it? Tell others what you
          thought.
        </p>
      )}

      {isWriting && <ReviewForm defaultTarget={productId} lockTarget />}
    </section>
  )
}
