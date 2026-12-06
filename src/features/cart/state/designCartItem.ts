import type { Flower } from '@/features/flowers/types/flower.types'
import type { BouquetDesign } from '@/features/flowers/types/design.types'
import { getProductDesigns } from '@/features/flowers/api/designs.api'
import {
  getSmallerBouquets,
  type ProductRanges,
} from '@/features/flowers/api/flower-catalog'
import type { CartItem } from '../types/cart.types'

export type NewCartItem = Omit<CartItem, 'id' | 'totalPrice'>

export function designCartItem(
  flower: Flower,
  design: BouquetDesign,
  quantity: number,
): NewCartItem {
  return {
    flowerId: flower.id,
    designId: design.id,
    name: `${flower.name} · ${design.nickname}`,
    whatsInIt: flower.whatsInIt,
    imageUrl: design.imageUrl,
    imageAlt: design.imageAlt,
    category: flower.category,
    unitPrice: design.price,
    quantity,
  }
}

/** The cheapest design of each smaller bouquet, offered as a pair-up add-on. */
export function smallerBouquetSuggestions(
  flowers: Flower[],
  designs: BouquetDesign[],
  excludedIds: readonly string[],
  ranges: ProductRanges,
  limit = 2,
): NewCartItem[] {
  return getSmallerBouquets(flowers, excludedIds)
    .flatMap((flower) =>
      getProductDesigns(designs, flower.id, ranges)
        .slice(0, 1)
        .map((design) => designCartItem(flower, design, 1)),
    )
    .slice(0, limit)
}
