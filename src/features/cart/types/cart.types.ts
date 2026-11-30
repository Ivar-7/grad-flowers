export interface CartItemAddOn {
  id: string
  name: string
  price: number
}

export interface CartItem {
  id: string
  flowerId: string
  designId?: string
  name: string
  whatsInIt?: string
  imageUrl: string
  imageAlt?: string
  category: string
  basePrice: number
  tier: 'standard' | 'deluxe' | 'grand'
  tierLabel: string
  unitPrice: number
  quantity: number
  ribbonColor?: string
  ribbonCustomText?: string
  cardMessage?: string
  graduandTag?: string
  qrMessageId?: string
  addOns: CartItemAddOn[]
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
