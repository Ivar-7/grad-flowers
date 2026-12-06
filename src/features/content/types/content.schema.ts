import { z } from 'zod'
import {
  PRODUCT_IDS,
  resolvePricingConfig,
  type PricingConfig,
  type ProductId,
} from '../../../../functions/src/app/catalog'

const copy = (max = 400) => z.string().trim().min(1, 'Required').max(max)
const optionalCopy = (max = 400) => z.string().trim().max(max).optional()

export const ImageRefSchema = z.object({
  url: z
    .string()
    .trim()
    .max(2048)
    .refine(
      (value) => value.startsWith('/images/') || /^https:\/\//.test(value),
      'Add an image',
    ),
  alt: z.string().trim().min(3, 'Describe the image').max(160),
})

const StationSchema = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9-]{1,60}$/, 'Use lowercase letters, numbers and dashes'),
  campus: copy(120),
  stationName: copy(160),
  nextGraduationDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the format YYYY-MM-DD'),
  startsAtLocal: z
    .string()
    .regex(/^\d{2}:\d{2}$/, 'Use the format HH:MM')
    .or(z.literal(''))
    .optional(),
  startTimeProvisional: z.boolean().optional(),
  schoolColors: optionalCopy(80),
})

const BrandSchema = z.object({
  name: copy(60),
  badge: z.string().trim().max(6),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^\d{9,15}$/, 'Digits only, with country code, e.g. 254701638653'),
  whatsappDisplay: copy(30),
})

const HeroSchema = z.object({
  eyebrow: copy(80),
  headlineLead: copy(80),
  headlineEmphasis: copy(80),
  body: copy(400),
  primaryCta: copy(40),
  secondaryCta: copy(40),
  promises: z.array(copy(80)).min(1).max(6),
  mainImage: ImageRefSchema,
  thumbnails: z.array(ImageRefSchema).max(3),
})

const MenuSchema = z.object({
  eyebrow: copy(60),
  title: copy(120),
  description: copy(300),
  linkLabel: copy(40),
})

const HowItWorksSchema = z.object({
  eyebrow: copy(60),
  title: copy(120),
  steps: z
    .array(z.object({ title: copy(60), body: copy(400) }))
    .min(1)
    .max(4),
  qrTitle: copy(80),
  qrBody: copy(400),
  candyTitle: copy(80),
  candyBody: copy(400),
})

const CalendarSchema = z.object({
  eyebrow: copy(60),
  title: copy(120),
  description: copy(300),
  emptyTitle: copy(120),
  emptyBody: copy(300),
  stations: z.array(StationSchema).max(60),
})

const JokesSchema = z.object({
  eyebrow: copy(60),
  title: copy(120),
  description: copy(300),
  jokes: z
    .array(z.object({ setup: copy(240), punchline: copy(300) }))
    .min(1)
    .max(40),
})

const FaqSchema = z.object({
  eyebrow: copy(60),
  title: copy(120),
  items: z
    .array(z.object({ question: copy(160), answer: copy(900) }))
    .min(1)
    .max(30),
})

const BuilderPromoSchema = z.object({
  eyebrow: copy(60),
  title: copy(120),
  description: copy(300),
  cta: copy(40),
  image: ImageRefSchema,
})

const CtaSchema = z.object({
  titleLead: copy(120),
  titleEmphasis: copy(120),
  body: copy(300),
  buttonLabel: copy(40),
  image: ImageRefSchema,
})

const CatalogPageSchema = z.object({
  badge: copy(60),
  title: copy(80),
  description: copy(300),
  highlights: z.array(copy(100)).max(4),
})

const RibbonsSchema = z.object({
  eyebrow: copy(60),
  title: copy(120),
  description: copy(300),
  image: ImageRefSchema,
  matchedText: copy(80),
  unmatchedText: copy(200),
  cta: copy(60),
})

const FooterSchema = z.object({
  blurb: copy(300),
  location: copy(60),
  trust: copy(60),
  creditLine: copy(100),
})

const NavigationSchema = z.object({
  home: copy(30),
  bouquets: copy(30),
  build: copy(30),
  guide: copy(30),
  reviews: copy(30),
  orders: copy(30),
  ordersMobile: copy(40),
  orderButton: copy(30),
  signIn: copy(30),
  footerMenuTitle: copy(40),
  footerBuild: copy(60),
  footerSupportTitle: copy(40),
  footerOrders: copy(60),
  footerGuide: copy(60),
  footerReviews: copy(60),
})

const GuideSchema = z.object({
  eyebrow: copy(60),
  title: copy(120),
  description: copy(400),
})

const ReviewsSchema = z.object({
  eyebrow: copy(60),
  title: copy(120),
  description: copy(300),
})

const BuilderSchema = z.object({
  eyebrow: copy(60),
  title: copy(120),
  description: copy(400),
  presets: z
    .array(
      z.object({
        name: copy(40),
        stems: z.number().int().min(1).max(300),
      }),
    )
    .max(6),
  ribbonColours: z
    .array(
      z.object({
        name: copy(40),
        hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a colour like #1d4ed8'),
      }),
    )
    .max(16),
})

/** Prices and limits: parsed leniently, falling back to defaults field by field. */
const PricingSchema = z.unknown().transform(resolvePricingConfig)

const money = (max = 1_000_000) =>
  z
    .number('Enter a number')
    .int('Enter a whole number of KSh')
    .min(0, 'Cannot be negative')
    .max(max)

const PriceBandSchema = z
  .object({
    min: money().min(1, 'Must be above 0'),
    max: money().min(1, 'Must be above 0'),
    surcharge: money(),
  })
  .refine((band) => band.min <= band.max, {
    message: 'The lowest price must not be above the highest',
    path: ['min'],
  })

/** What the admin may save: strict, so mistakes are reported instead of silently replaced by defaults. */
const PricingEditSchema = z.object({
  deliveryFeeKsh: money(),
  commissionPerOrderKsh: money(),
  ranges: z.object(
    Object.fromEntries(
      PRODUCT_IDS.map((id) => [id, PriceBandSchema]),
    ) as Record<ProductId, typeof PriceBandSchema>,
  ),
  custom: z
    .object({
      minStems: z.number().int().min(1).max(200),
      maxStems: z.number().int().min(1).max(300),
      maxStemsPerType: z.number().int().min(1).max(300),
      arrangementFeeKsh: money(),
    })
    .refine((rules) => rules.minStems <= rules.maxStems, {
      message: 'The fewest stems must not exceed the most stems',
      path: ['minStems'],
    })
    .refine((rules) => rules.maxStemsPerType <= rules.maxStems, {
      message: 'Stems per flower cannot exceed the most stems',
      path: ['maxStemsPerType'],
    }),
})

/** Stricter schemas used when saving from the admin area. */
export const EDIT_SCHEMAS: Partial<Record<SectionId, z.ZodType>> = {
  pricing: PricingEditSchema,
}

export const SECTION_SCHEMAS = {
  brand: BrandSchema,
  hero: HeroSchema,
  menu: MenuSchema,
  howItWorks: HowItWorksSchema,
  calendar: CalendarSchema,
  jokes: JokesSchema,
  faq: FaqSchema,
  builderPromo: BuilderPromoSchema,
  cta: CtaSchema,
  catalogPage: CatalogPageSchema,
  ribbons: RibbonsSchema,
  footer: FooterSchema,
  navigation: NavigationSchema,
  guide: GuideSchema,
  reviews: ReviewsSchema,
  builder: BuilderSchema,
  pricing: PricingSchema,
} as const

export type SectionId = keyof typeof SECTION_SCHEMAS
export type SectionData<K extends SectionId> = z.infer<
  (typeof SECTION_SCHEMAS)[K]
>

export type ImageRef = z.infer<typeof ImageRefSchema>
export type PickupStation = z.infer<typeof StationSchema>
export type { PricingConfig }
