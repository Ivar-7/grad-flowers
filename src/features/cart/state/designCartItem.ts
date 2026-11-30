import type { Flower } from '@/features/flowers/types/flower.types'
import type { BouquetDesign } from '@/features/flowers/types/design.types'
import type { CartItem } from '../types/cart.types'

export function designCartItem(
  flower: Flower,
  design: BouquetDesign,
  quantity: number,
): Omit<CartItem, 'id' | 'totalPrice'> {
  return {
    flowerId: flower.id,
    designId: design.id,
    name: `${flower.name} · ${design.nickname}`,
    whatsInIt: flower.whatsInIt,
    imageUrl: design.imageUrl,
    imageAlt: design.imageAlt,
    category: flower.category,
    basePrice: design.price,
    tier: 'standard',
    tierLabel: flower.name,
    unitPrice: design.price,
    quantity,
    addOns: [],
  }
}
