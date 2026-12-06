import { z } from 'zod'

export const REVIEW_STATUSES = ['pending', 'approved', 'rejected'] as const
export type ReviewStatus = (typeof REVIEW_STATUSES)[number]

/** The target of a review that is about the shop rather than one bouquet. */
export const GENERAL_REVIEW_TARGET = 'general'

/** Firestore timestamps arrive as objects with `toMillis`; anything else (e.g. a pending write) means "now". */
function toMillis(value: unknown): number {
  if (
    typeof value === 'object' &&
    value !== null &&
    'toMillis' in value &&
    typeof value.toMillis === 'function'
  ) {
    return Number(value.toMillis())
  }
  return Date.now()
}

export const ReviewSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  authorName: z.string().trim().min(2, 'Enter your name').max(40),
  target: z.string().trim().min(1).max(40),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(80).default(''),
  body: z
    .string()
    .trim()
    .min(10, 'Tell us a little more (10+ characters)')
    .max(1000),
  status: z.enum(REVIEW_STATUSES),
  reply: z.string().trim().max(500).default(''),
  featured: z.boolean().default(false),
  createdAt: z.unknown().transform(toMillis),
})

export type Review = z.infer<typeof ReviewSchema>

/** What a customer fills in; everything else is set by the system or the admin. */
export const ReviewInputSchema = z.object({
  authorName: ReviewSchema.shape.authorName,
  target: ReviewSchema.shape.target,
  rating: z
    .number()
    .int()
    .min(1, 'Choose a star rating')
    .max(5, 'Choose a star rating'),
  title: ReviewSchema.shape.title,
  body: ReviewSchema.shape.body,
})

export type ReviewInput = z.infer<typeof ReviewInputSchema>

/** One review per customer per target, so a customer edits instead of duplicating. */
export function reviewDocId(uid: string, target: string): string {
  return `${uid}__${target}`
}
