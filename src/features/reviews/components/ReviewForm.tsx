import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { useAuth } from '@/features/auth/state/useAuth'
import { useBrand } from '@/features/content/state/useSiteContent'
import { useCatalog } from '@/features/flowers/state/useCatalog'
import { normalizeError } from '@/shared/errors/error-normalizer'
import { logError } from '@/shared/errors/error-logger'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'
import { Field, inputClass, TextField } from '@/shared/ui/Field'
import { submitReview } from '../api/reviews.api'
import { useMyReviews } from '../state/useReviews'
import {
  GENERAL_REVIEW_TARGET,
  ReviewInputSchema,
  type ReviewStatus,
} from '../types/review.schema'
import { StarInput } from './StarRating'

const STATUS_NOTES: Record<
  ReviewStatus,
  { label: string; tone: 'warning' | 'success' | 'default' }
> = {
  pending: { label: 'Awaiting approval', tone: 'warning' },
  approved: { label: 'Published', tone: 'success' },
  rejected: { label: 'Not published', tone: 'default' },
}

interface ReviewDraft {
  authorName?: string
  rating?: number
  title?: string
  body?: string
}

interface ReviewFormProps {
  /** The bouquet (or 'general') the review starts on. */
  defaultTarget?: string
  /** Hide the target picker when the review is for one specific bouquet. */
  lockTarget?: boolean
}

/** Lets a signed-in customer write, or edit, their review. New and edited reviews wait for approval. */
export function ReviewForm({
  defaultTarget = GENERAL_REVIEW_TARGET,
  lockTarget = false,
}: ReviewFormProps) {
  const { user, isLoading: isAuthLoading } = useAuth()
  const brand = useBrand()
  const { products } = useCatalog()
  const mine = useMyReviews(user?.uid ?? null)

  const [target, setTarget] = useState(defaultTarget)
  const [draft, setDraft] = useState<ReviewDraft>({})
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [sentTarget, setSentTarget] = useState<string | null>(null)

  const existing = mine.items.find((review) => review.target === target)
  const authorName =
    draft.authorName ?? existing?.authorName ?? user?.displayName ?? ''
  const rating = draft.rating ?? existing?.rating ?? 0
  const title = draft.title ?? existing?.title ?? ''
  const body = draft.body ?? existing?.body ?? ''

  const changeTarget = (next: string) => {
    setTarget(next)
    setDraft({})
    setErrorMessage(null)
    setSentTarget(null)
  }

  const edit = (patch: ReviewDraft) => {
    setDraft((current) => ({ ...current, ...patch }))
    setSentTarget(null)
  }

  if (isAuthLoading) return null

  if (!user) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 p-6 text-center dark:border-neutral-700">
        <p className="font-semibold text-neutral-900 dark:text-white">
          Sign in to leave a review
        </p>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          We ask for an account so every review comes from a real customer.
        </p>
        <Link
          to={`/auth?next=${encodeURIComponent(window.location.pathname + window.location.search)}`}
          className="mt-4 inline-flex rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
        >
          Sign in or create an account
        </Link>
      </div>
    )
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setErrorMessage(null)

    const parsed = ReviewInputSchema.safeParse({
      authorName,
      target,
      rating,
      title,
      body,
    })
    if (!parsed.success) {
      setErrorMessage(normalizeError(parsed.error).userMessage)
      return
    }

    setIsSaving(true)
    try {
      await submitReview(user.uid, parsed.data)
      setSentTarget(target)
      setDraft({})
    } catch (cause) {
      const error = normalizeError(
        cause,
        'We could not send your review. Please try again.',
      )
      logError(error, { feature: 'reviews', action: 'submitReview' })
      setErrorMessage(error.userMessage)
    } finally {
      setIsSaving(false)
    }
  }

  const status = existing ? STATUS_NOTES[existing.status] : null

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-neutral-200 p-6 dark:border-neutral-800"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-2xl font-semibold">
          {existing ? 'Edit your review' : 'Write a review'}
        </h3>
        {status && <Badge variant={status.tone}>{status.label}</Badge>}
      </div>

      {!lockTarget && (
        <Field label="What are you reviewing?" htmlFor="review-target">
          <select
            id="review-target"
            value={target}
            onChange={(event) => changeTarget(event.target.value)}
            className={inputClass}
          >
            <option value={GENERAL_REVIEW_TARGET}>{brand.name} overall</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
            <option value="custom">A custom bouquet</option>
          </select>
        </Field>
      )}

      <Field label="Your rating">
        <StarInput
          label="Your rating"
          value={rating}
          onChange={(next) => edit({ rating: next })}
        />
      </Field>

      <TextField
        id="review-name"
        label="Name shown with your review"
        value={authorName}
        onChange={(event) => edit({ authorName: event.target.value })}
        maxLength={40}
        autoComplete="name"
        required
      />
      <TextField
        id="review-title"
        label="Headline (optional)"
        value={title}
        onChange={(event) => edit({ title: event.target.value })}
        maxLength={80}
        placeholder="e.g. She cried happy tears"
      />
      <Field label="Your review" htmlFor="review-body">
        <textarea
          id="review-body"
          value={body}
          onChange={(event) => edit({ body: event.target.value })}
          rows={4}
          maxLength={1000}
          required
          placeholder="How were the flowers, the delivery and the experience?"
          className={inputClass}
        />
      </Field>

      {errorMessage && <ErrorAlert message={errorMessage} />}

      {sentTarget === target && (
        <p
          role="status"
          className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Thank you! Your review will appear once we have approved it.
        </p>
      )}

      <Button type="submit" isLoading={isSaving}>
        {existing ? 'Update review' : 'Send review'}
      </Button>
    </form>
  )
}
