// Product catalog and pricing rules shared with the web app (it imports this
// file directly). Keep it free of imports so both bundles can load it.

const DEFAULT_RANGES = {
  single: { min: 100, max: 250, base: null, surcharge: 0 },
  mini: { min: 400, max: 500, base: null, surcharge: 0 },
  'mini-candy': { min: 550, max: 650, base: 'mini', surcharge: 150 },
  classic: { min: 700, max: 1200, base: null, surcharge: 0 },
  'classic-candy': { min: 900, max: 1400, base: 'classic', surcharge: 200 },
  premium: { min: 1500, max: 3000, base: null, surcharge: 0 },
  'premium-candy': { min: 2000, max: 3500, base: 'premium', surcharge: 500 },
} as const

export type ProductId = keyof typeof DEFAULT_RANGES

export interface ProductRange {
  min: number
  max: number
  /** The plain bouquet a candy bouquet upgrades from. */
  base: ProductId | null
  /** What the candy upgrade adds to the base bouquet's price. */
  surcharge: number
}

export type ProductRanges = Readonly<Record<ProductId, ProductRange>>

export const PRODUCT_IDS = Object.keys(DEFAULT_RANGES) as ProductId[]

/** The product id carried by a bouquet built in the custom bouquet builder. */
export const CUSTOM_PRODUCT_ID = 'custom'

export interface CustomBouquetRules {
  minStems: number
  maxStems: number
  maxStemsPerType: number
  /** Flat fee for arranging and wrapping a custom bouquet. */
  arrangementFeeKsh: number
}

/** Prices and limits an admin can change from the site, stored at `siteContent/pricing`. */
export interface PricingConfig {
  deliveryFeeKsh: number
  commissionPerOrderKsh: number
  ranges: ProductRanges
  custom: CustomBouquetRules
}

export const PRODUCT_RANGES: ProductRanges = DEFAULT_RANGES

export const DEFAULT_PRICING: PricingConfig = {
  deliveryFeeKsh: 250,
  commissionPerOrderKsh: 30,
  ranges: PRODUCT_RANGES,
  custom: {
    minStems: 5,
    maxStems: 60,
    maxStemsPerType: 40,
    arrangementFeeKsh: 200,
  },
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function wholeNumber(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
) {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
    ? value
    : fallback
}

function resolveRanges(raw: unknown): ProductRanges {
  const source = isRecord(raw) ? raw : {}
  const entries = PRODUCT_IDS.map((id): [ProductId, ProductRange] => {
    const fallback = PRODUCT_RANGES[id]
    const override = source[id]
    if (!isRecord(override)) return [id, fallback]

    const min = wholeNumber(override.min, fallback.min, 1, 1_000_000)
    const max = wholeNumber(override.max, fallback.max, 1, 1_000_000)
    if (min > max) return [id, fallback]

    const surcharge = fallback.base
      ? wholeNumber(override.surcharge, fallback.surcharge, 0, 1_000_000)
      : 0
    return [id, { min, max, base: fallback.base, surcharge }]
  })
  return Object.fromEntries(entries) as Record<ProductId, ProductRange>
}

function resolveCustomRules(raw: unknown): CustomBouquetRules {
  const source = isRecord(raw) ? raw : {}
  const defaults = DEFAULT_PRICING.custom
  const minStems = wholeNumber(source.minStems, defaults.minStems, 1, 200)
  const maxStems = wholeNumber(
    source.maxStems,
    defaults.maxStems,
    minStems,
    300,
  )
  return {
    minStems,
    maxStems,
    maxStemsPerType: wholeNumber(
      source.maxStemsPerType,
      Math.min(defaults.maxStemsPerType, maxStems),
      1,
      maxStems,
    ),
    arrangementFeeKsh: wholeNumber(
      source.arrangementFeeKsh,
      defaults.arrangementFeeKsh,
      0,
      1_000_000,
    ),
  }
}

/** Reads an untrusted pricing document, falling back to defaults field by field. */
export function resolvePricingConfig(raw: unknown): PricingConfig {
  const source = isRecord(raw) ? raw : {}
  return {
    deliveryFeeKsh: wholeNumber(
      source.deliveryFeeKsh,
      DEFAULT_PRICING.deliveryFeeKsh,
      0,
      1_000_000,
    ),
    commissionPerOrderKsh: wholeNumber(
      source.commissionPerOrderKsh,
      DEFAULT_PRICING.commissionPerOrderKsh,
      0,
      1_000_000,
    ),
    ranges: resolveRanges(source.ranges),
    custom: resolveCustomRules(source.custom),
  }
}

export function isProductId(value: string): value is ProductId {
  return Object.prototype.hasOwnProperty.call(PRODUCT_RANGES, value)
}

export function isInProductRange(
  ranges: ProductRanges,
  id: ProductId,
  price: unknown,
): price is number {
  const { min, max } = ranges[id]
  return (
    typeof price === 'number' &&
    Number.isInteger(price) &&
    price >= min &&
    price <= max
  )
}
