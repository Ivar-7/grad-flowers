import { z } from 'zod'
import { isInProductRange, isProductId } from '../api/flower-catalog'

export const DesignSchema = z
  .object({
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
  .refine(
    ({ category, price }) =>
      isProductId(category) && isInProductRange(category, price),
    { path: ['price'], message: 'Enter a price within this category’s range.' },
  )
