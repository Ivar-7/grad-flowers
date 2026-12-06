import type { Review } from '../types/review.schema'

export type Rating = 1 | 2 | 3 | 4 | 5
export const RATINGS: readonly Rating[] = [5, 4, 3, 2, 1]

export interface ReviewStats {
  count: number
  average: number
  distribution: Record<Rating, number>
}

export function summarizeReviews(reviews: readonly Review[]): ReviewStats {
  const distribution: Record<Rating, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  let total = 0
  for (const review of reviews) {
    distribution[review.rating as Rating] += 1
    total += review.rating
  }
  return {
    count: reviews.length,
    average: reviews.length ? total / reviews.length : 0,
    distribution,
  }
}

export type ReviewSort = 'newest' | 'highest' | 'lowest'

export const REVIEW_SORT_LABELS: Record<ReviewSort, string> = {
  newest: 'Newest first',
  highest: 'Highest rated',
  lowest: 'Lowest rated',
}

export interface ReviewFilters {
  /** 0 shows every rating. */
  rating: 0 | Rating
  /** 'all' shows every target. */
  target: string
  sort: ReviewSort
}

export const DEFAULT_REVIEW_FILTERS: ReviewFilters = {
  rating: 0,
  target: 'all',
  sort: 'newest',
}

export function filterReviews(
  reviews: readonly Review[],
  filters: ReviewFilters,
): Review[] {
  return reviews
    .filter(
      (review) =>
        (filters.rating === 0 || review.rating === filters.rating) &&
        (filters.target === 'all' || review.target === filters.target),
    )
    .sort((a, b) => {
      switch (filters.sort) {
        case 'highest':
          return b.rating - a.rating || b.createdAt - a.createdAt
        case 'lowest':
          return a.rating - b.rating || b.createdAt - a.createdAt
        case 'newest':
          return b.createdAt - a.createdAt
      }
    })
}

/** Featured reviews first, then the best and newest, for the home page. */
export function pickShowcase(
  reviews: readonly Review[],
  count: number,
): Review[] {
  return [...reviews]
    .sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) ||
        b.rating - a.rating ||
        b.createdAt - a.createdAt,
    )
    .slice(0, count)
}
