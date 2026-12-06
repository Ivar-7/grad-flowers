export const MAX_ITEM_QUANTITY = 100

/** What a buyer put in a bouquet built in the custom builder. Prices are never stored here. */
export interface CustomBouquetSpec {
  stems: { id: string; quantity: number; colour?: string }[]
  wrapId: string | null
  extraIds: string[]
}

export interface CartItem {
  id: string
  flowerId: string
  designId?: string
  custom?: CustomBouquetSpec
  name: string
  whatsInIt?: string
  imageUrl: string
  imageAlt?: string
  category: string
  unitPrice: number
  quantity: number
  ribbonColor?: string
  cardMessage?: string
  graduandTag?: string
  qrMessageId?: string
  totalPrice: number
}

export interface CartSummary {
  subtotal: number
  deliveryFee?: number
  total: number
}

export interface QuickOrderOptions {
  flowerId?: string
  designId?: string
  quantity?: number
  graduandTag?: string
  cardMessage?: string
  qrMessageId?: string
  venue?: string
  date?: string
  schoolColor?: string
}
