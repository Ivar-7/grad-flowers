import { z } from 'zod'
import type { ProductRanges } from '../../../../functions/src/app/catalog'
import { isProductId } from '../api/flower-catalog'

export const DesignSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,100}$/),
  category: z.string().refine(isProductId, 'Select a bouquet category.'),
  nickname: z.string().trim().min(2, 'Enter a design nickname.').max(80),
  price: z.number().int('Enter a whole price in KSh.').positive(),
  imageUrl: z
    .string()
    .max(2048)
    .refine(
      (value) => /^https:\/\//.test(value) || /^\/images\//.test(value),
      'Add a design photo.',
    ),
  imageAlt: z.string().trim().min(5, 'Describe the design photo.').max(160),
  active: z.boolean(),
})

/** Why a design's price is not allowed for its category, or null when it is. */
export function designPriceProblem(
  ranges: ProductRanges,
  category: string,
  price: number,
): string | null {
  if (!isProductId(category)) return 'Select a bouquet category.'
  const { min, max } = ranges[category]
  return price >= min && price <= max
    ? null
    : `Enter a price between KSh ${min} and KSh ${max} for this category.`
}
