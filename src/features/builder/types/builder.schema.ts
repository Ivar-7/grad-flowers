import { z } from 'zod'

export const OPTION_KINDS = ['wrap', 'extra'] as const
export type OptionKind = (typeof OPTION_KINDS)[number]

export const BouquetOptionSchema = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9-]{1,60}$/, 'Use lowercase letters, numbers and dashes'),
  kind: z.enum(OPTION_KINDS),
  name: z.string().trim().min(2, 'Enter a name').max(60),
  description: z.string().trim().max(200).default(''),
  priceKsh: z
    .number()
    .int('Enter a whole price in KSh')
    .min(0, 'Price cannot be negative')
    .max(100_000),
  /** Adding this extra lets the buyer record a QR voice or video message. */
  unlocksQr: z.boolean().default(false),
  imageUrl: z
    .string()
    .max(2048)
    .refine(
      (value) =>
        value === '' ||
        value.startsWith('/images/') ||
        /^https:\/\//.test(value),
      'Upload a photo or leave it empty',
    )
    .default(''),
  imageAlt: z.string().trim().max(160).default(''),
  active: z.boolean(),
  order: z.number().int().min(0).max(10_000),
})

export type BouquetOption = z.infer<typeof BouquetOptionSchema>
