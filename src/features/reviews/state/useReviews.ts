import { useMemo } from 'react'
import { useLiveList, type LiveSubscribe } from '@/shared/hooks/useLiveList'
import { watchApprovedReviews, watchMyReviews } from '../api/reviews.api'
import type { Review } from '../types/review.schema'

const PUBLIC_CONTEXT = { feature: 'reviews', action: 'watchApprovedReviews' }
const MINE_CONTEXT = { feature: 'reviews', action: 'watchMyReviews' }
const LOAD_ERROR = 'Could not load reviews. Please try again.'

const noReviews: LiveSubscribe<Review> = (onChange) => {
  onChange([])
  return () => undefined
}

export function useApprovedReviews() {
  return useLiveList(watchApprovedReviews, PUBLIC_CONTEXT, LOAD_ERROR)
}

/** The signed-in customer's reviews. Pass null while signed out. */
export function useMyReviews(uid: string | null) {
  const subscribe = useMemo(
    () => (uid ? watchMyReviews(uid) : noReviews),
    [uid],
  )
  return useLiveList(subscribe, MINE_CONTEXT, LOAD_ERROR)
}
