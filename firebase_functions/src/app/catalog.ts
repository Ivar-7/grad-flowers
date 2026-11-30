export const PRODUCT_RANGES = {
  single: { min: 100, max: 250, base: null, surcharge: 0 },
  mini: { min: 400, max: 500, base: null, surcharge: 0 },
  'mini-candy': { min: 550, max: 650, base: 'mini', surcharge: 150 },
  classic: { min: 700, max: 1200, base: null, surcharge: 0 },
  'classic-candy': { min: 900, max: 1400, base: 'classic', surcharge: 200 },
  premium: { min: 1500, max: 3000, base: null, surcharge: 0 },
  'premium-candy': { min: 2000, max: 3500, base: 'premium', surcharge: 500 },
} as const

export type ProductId = keyof typeof PRODUCT_RANGES

export function isProductId(value: string): value is ProductId {
  return Object.prototype.hasOwnProperty.call(PRODUCT_RANGES, value)
}

export function isInProductRange(
  id: ProductId,
  price: unknown,
): price is number {
  const { min, max } = PRODUCT_RANGES[id]
  return (
    typeof price === 'number' &&
    Number.isInteger(price) &&
    price >= min &&
    price <= max
  )
}
