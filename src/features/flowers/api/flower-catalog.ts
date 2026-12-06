import {
  isProductId,
  PRODUCT_RANGES,
  type ProductRanges,
} from '../../../../functions/src/app/catalog'
import { formatKsh } from '@/shared/utils/currency'
import type { ProductOverrides } from '../types/flower.schema'
import type { Flower } from '../types/flower.types'

export {
  CUSTOM_PRODUCT_ID,
  isInProductRange,
  isProductId,
  PRODUCT_RANGES,
  type ProductRanges,
} from '../../../../functions/src/app/catalog'

export const RIBBON_COLORS = [
  'Royal Blue',
  'Gold',
  'Crimson Red',
  'Emerald Green',
  'Purple',
  'White',
] as const

/** Fields every official bouquet shares unless it overrides them. */
const COMMON_FIELDS: Pick<Flower, 'isFeatured' | 'inStock' | 'ribbonColors'> = {
  isFeatured: true,
  inStock: true,
  ribbonColors: [...RIBBON_COLORS],
}

type SeedFlower = Omit<Flower, keyof typeof COMMON_FIELDS> &
  Partial<typeof COMMON_FIELDS>

const SEEDS: SeedFlower[] = [
  {
    id: 'single',
    name: 'Singles',
    whatsInIt: '1–3 roses with gypsophila in clear wrap',
    description: 'Fresh roses and airy gypsophila in colourless wrap.',
    price: PRODUCT_RANGES['single'].min,
    maxPrice: PRODUCT_RANGES['single'].max,
    category: 'single',
    imageUrl: '/images/bouquets/pink-spray-roses.jpg',
    imageAlt: 'Pink spray roses for a Nairobi graduation',
    isFeatured: false,
    includesQrCard: false,
    hasCandy: false,
  },
  {
    id: 'mini',
    name: 'Mini',
    whatsInIt: '10 flower heads (mums and roses) with gypsophila',
    description:
      'A small graduation bouquet of mums and roses with gypsophila.',
    price: PRODUCT_RANGES['mini'].min,
    maxPrice: PRODUCT_RANGES['mini'].max,
    category: 'mini',
    imageUrl: '/images/bouquets/pink-red-roses.jpg',
    imageAlt: 'Pink and red graduation roses, Nairobi',
    includesQrCard: false,
    hasCandy: false,
    candyUpgradeTargetId: 'mini-candy',
    candyUpgradePriceDiff: PRODUCT_RANGES['mini-candy'].surcharge,
  },
  {
    id: 'mini-candy',
    name: 'Mini Candy',
    whatsInIt:
      'Mini with chocolates, éclairs or sweets, a flower-facts card and joke cards',
    description:
      'A Mini graduation bouquet with sweet treats, a flower-facts card and joke cards.',
    price: PRODUCT_RANGES['mini-candy'].min,
    maxPrice: PRODUCT_RANGES['mini-candy'].max,
    category: 'candy',
    imageUrl: '/images/bouquets/black-red-roses.jpg',
    imageAlt: 'Red roses in black wrap for graduation, Nairobi',
    includesQrCard: false,
    hasCandy: true,
    candyBaseId: 'mini',
  },
  {
    id: 'classic',
    name: 'Classic',
    whatsInIt:
      '15–25 flower heads with gypsophila and a QR voice or video card',
    description:
      'A keepsake graduation bouquet with gypsophila and a QR message card.',
    price: PRODUCT_RANGES['classic'].min,
    maxPrice: PRODUCT_RANGES['classic'].max,
    category: 'classic',
    imageUrl: '/images/bouquets/blush-luxury.jpg',
    imageAlt: 'Pink and cream graduation bouquet in blush wrap, Nairobi',
    includesQrCard: true,
    hasCandy: false,
    candyUpgradeTargetId: 'classic-candy',
    candyUpgradePriceDiff: PRODUCT_RANGES['classic-candy'].surcharge,
  },
  {
    id: 'classic-candy',
    name: 'Classic Candy',
    whatsInIt:
      'Classic with éclairs, chocolates or sweets, a flower-facts card and joke cards',
    description:
      'A Classic bouquet and QR card with sweet treats, a flower-facts card and joke cards.',
    price: PRODUCT_RANGES['classic-candy'].min,
    maxPrice: PRODUCT_RANGES['classic-candy'].max,
    category: 'candy',
    imageUrl: '/images/bouquets/hatbox.jpg',
    imageAlt: 'Graduation flower arrangement in a hatbox, Nairobi',
    includesQrCard: true,
    hasCandy: true,
    candyBaseId: 'classic',
  },
  {
    id: 'premium',
    name: 'Premium',
    whatsInIt:
      '40–60 flower heads with gypsophila, a QR card, a flower-facts card and joke cards',
    description:
      'A large graduation bouquet with gypsophila, a QR message card and printed keepsakes.',
    price: PRODUCT_RANGES['premium'].min,
    maxPrice: PRODUCT_RANGES['premium'].max,
    category: 'premium',
    imageUrl: '/images/bouquets/grand-pink-roses.jpg',
    imageAlt: 'Grand pink rose bouquet for graduation, Nairobi',
    includesQrCard: true,
    hasCandy: false,
    candyUpgradeTargetId: 'premium-candy',
    candyUpgradePriceDiff: PRODUCT_RANGES['premium-candy'].surcharge,
  },
  {
    id: 'premium-candy',
    name: 'Premium Candy',
    whatsInIt: 'Premium with chocolates, éclairs or sweets',
    description:
      'A Premium graduation bouquet and its cards, with an assortment of sweet treats.',
    price: PRODUCT_RANGES['premium-candy'].min,
    maxPrice: PRODUCT_RANGES['premium-candy'].max,
    category: 'candy',
    imageUrl: '/images/bouquets/grand-pink-roses.jpg',
    imageAlt: 'Full pink graduation bouquet with green foliage, Nairobi',
    includesQrCard: true,
    hasCandy: true,
    candyBaseId: 'premium',
  },
]

export const SEEDED_FLOWERS: Flower[] = SEEDS.map((seed) => ({
  ...COMMON_FIELDS,
  ...seed,
}))

/**
 * The official bouquets: structure from code, copy and photos from the admin's
 * overrides, and prices from the live price bands.
 */
export function buildProducts(
  overrides: ReadonlyMap<string, ProductOverrides>,
  ranges: ProductRanges,
  ribbonNames: readonly string[],
): Flower[] {
  return SEEDED_FLOWERS.map((seed) => {
    const merged: Flower = {
      ...seed,
      ribbonColors:
        ribbonNames.length > 0 ? [...ribbonNames] : seed.ribbonColors,
      ...overrides.get(seed.id),
    }
    if (!isProductId(seed.id)) return merged
    const upgradeTarget = seed.candyUpgradeTargetId
    return {
      ...merged,
      price: ranges[seed.id].min,
      maxPrice: ranges[seed.id].max,
      candyUpgradePriceDiff:
        upgradeTarget && isProductId(upgradeTarget)
          ? ranges[upgradeTarget].surcharge
          : undefined,
    }
  })
}

/** Bouquets suggested as an add-on for a friend or classmate. */
const SMALLER_BOUQUET_IDS = ['single', 'mini', 'mini-candy']

export function getSmallerBouquets(
  flowers: Flower[],
  excludedIds: readonly string[] = [],
): Flower[] {
  return flowers.filter(
    ({ id }) => SMALLER_BOUQUET_IDS.includes(id) && !excludedIds.includes(id),
  )
}

export function formatFlowerRange(flower: Flower): string {
  return `${formatKsh(flower.price)} – ${formatKsh(flower.maxPrice ?? flower.price).slice(4)}`
}

export function getFlowerImageAlt(flower: Flower): string {
  return flower.imageAlt ?? `${flower.name} graduation bouquet, Nairobi`
}
