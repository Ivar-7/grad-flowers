export type FlowerCategory = 'single' | 'mini' | 'classic' | 'candy' | 'premium'

export interface Flower {
  id: string
  name: string
  whatsInIt: string
  description: string
  price: number
  maxPrice?: number
  category: FlowerCategory
  imageUrl: string
  imageAlt?: string
  isFeatured: boolean
  inStock: boolean
  ribbonColors: string[]
  includesQrCard: boolean
  hasCandy: boolean
  candyUpgradeTargetId?: string
  candyUpgradePriceDiff?: number
  candyBaseId?: string
}
