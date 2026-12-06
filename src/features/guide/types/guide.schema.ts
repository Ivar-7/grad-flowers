import { z } from 'zod'

export const FRAGRANCES = ['none', 'light', 'moderate', 'strong'] as const

export const FRAGRANCE_LABELS: Record<(typeof FRAGRANCES)[number], string> = {
  none: 'No scent',
  light: 'Light scent',
  moderate: 'Moderate scent',
  strong: 'Strong scent',
}

const tag = (max: number) => z.string().trim().min(1).max(max)

export const FlowerTypeSchema = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9-]{1,60}$/, 'Use lowercase letters, numbers and dashes'),
  name: z.string().trim().min(2, 'Enter a name').max(60),
  scientificName: z.string().trim().max(80).default(''),
  tagline: z.string().trim().min(3, 'Enter a short tagline').max(140),
  description: z.string().trim().min(10, 'Describe the flower').max(1500),
  meaning: z.string().trim().min(2, 'Enter what it symbolises').max(200),
  colours: z.array(tag(30)).max(12),
  occasions: z.array(tag(40)).max(8),
  fragrance: z.enum(FRAGRANCES),
  vaseLife: z.string().trim().max(40).default(''),
  season: z.string().trim().max(60).default(''),
  careTips: z.array(tag(200)).max(8),
  pricePerStemKsh: z
    .number()
    .int('Enter a whole price in KSh')
    .positive('Enter a price above 0')
    .max(100_000),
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
  inStock: z.boolean().default(true),
  active: z.boolean(),
  order: z.number().int().min(0).max(10_000),
})

export type FlowerType = z.infer<typeof FlowerTypeSchema>
