import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '@/shared/firebase/firebase'
import { parseDocs } from '@/shared/firebase/parse-docs'
import type { LiveSubscribe } from '@/shared/hooks/useLiveList'
import {
  ReviewInputSchema,
  ReviewSchema,
  reviewDocId,
  type Review,
  type ReviewInput,
} from '../types/review.schema'

const COLLECTION = 'reviews'
const CONTEXT = { feature: 'reviews', action: 'readReview' }
const PUBLIC_REVIEW_LIMIT = 200

function readReviews(snapshot: Parameters<typeof parseDocs>[1]): Review[] {
  return parseDocs(ReviewSchema, snapshot, CONTEXT)
}

/** The newest published reviews. Needs the (status, createdAt) index. */
export const watchApprovedReviews: LiveSubscribe<Review> = (
  onChange,
  onError,
) =>
  onSnapshot(
    query(
      collection(db, COLLECTION),
      where('status', '==', 'approved'),
      orderBy('createdAt', 'desc'),
      limit(PUBLIC_REVIEW_LIMIT),
    ),
    (snapshot) => onChange(readReviews(snapshot.docs)),
    onError,
  )

/** A customer's own reviews, including ones still waiting for approval. */
export function watchMyReviews(uid: string): LiveSubscribe<Review> {
  return (onChange, onError) =>
    onSnapshot(
      query(collection(db, COLLECTION), where('userId', '==', uid)),
      (snapshot) => onChange(readReviews(snapshot.docs)),
      onError,
    )
}

/** Every review, newest first, for moderation. */
export const watchAllReviews: LiveSubscribe<Review> = (onChange, onError) =>
  onSnapshot(
    query(collection(db, COLLECTION), orderBy('createdAt', 'desc')),
    (snapshot) => onChange(readReviews(snapshot.docs)),
    onError,
  )

/**
 * Creates the customer's review, or updates it when they already reviewed this
 * target. Either way it goes back to "pending" until the admin approves it.
 */
export async function submitReview(
  uid: string,
  input: ReviewInput,
): Promise<void> {
  const parsed = ReviewInputSchema.parse(input)
  const reference = doc(db, COLLECTION, reviewDocId(uid, parsed.target))
  const existing = await getDoc(reference)

  if (existing.exists()) {
    await updateDoc(reference, {
      authorName: parsed.authorName,
      rating: parsed.rating,
      title: parsed.title,
      body: parsed.body,
      status: 'pending',
    })
    return
  }

  await setDoc(reference, {
    userId: uid,
    ...parsed,
    status: 'pending',
    reply: '',
    featured: false,
    createdAt: serverTimestamp(),
  })
}

interface Moderation {
  status: Review['status']
  reply: string
  featured: boolean
}

/** Approve, reject, reply to or feature a review. Admin only (enforced by Firestore rules). */
export function moderateReview(id: string, changes: Moderation): Promise<void> {
  return updateDoc(doc(db, COLLECTION, id), { ...changes })
}

export function deleteReview(id: string): Promise<void> {
  return deleteDoc(doc(db, COLLECTION, id))
}
