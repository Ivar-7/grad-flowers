import { z } from 'zod'

const ImageUrlSchema = z
  .string()
  .refine(
    (val) => val.startsWith('/') || /^https?:\/\/.+/.test(val),
    'Must be a valid image URL or path',
  )

/** The parts of an official bouquet an admin can change; everything else is fixed in code. */
export const ProductOverridesSchema = z
  .object({
    name: z.string().trim().min(1, 'Enter a name'),
    whatsInIt: z.string().trim().min(1, 'Describe what is in it'),
    description: z.string().trim().min(1, 'Enter a description'),
    imageUrl: ImageUrlSchema,
    imageAlt: z.string().trim().min(1, 'Describe the photo'),
    isFeatured: z.boolean(),
    inStock: z.boolean(),
  })
  .partial()

export type ProductOverrides = z.infer<typeof ProductOverridesSchema>
