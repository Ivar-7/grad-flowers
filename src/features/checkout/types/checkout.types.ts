import type { z } from 'zod'
import type { CartItem, CartSummary } from '@/features/cart/types/cart.types'
import {
  CeremonyTimeSlotSchema,
  type DeliveryDetailsSchema,
  type FulfillmentTypeSchema,
  type PaymentDetailsSchema,
  type PaymentStatusSchema,
} from './checkout.schema'

export type FulfillmentType = z.infer<typeof FulfillmentTypeSchema>
export type CeremonyTimeSlot = z.infer<typeof CeremonyTimeSlotSchema>
export type DeliveryDetails = z.infer<typeof DeliveryDetailsSchema>
export type PaymentDetails = z.infer<typeof PaymentDetailsSchema>
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>

interface CeremonyTimeSlotDetails {
  title: string
  hours: string
  description: string
  /** Wording used in the order's estimated delivery window. */
  pickupLabel: string
}

export const CEREMONY_TIME_SLOTS: Record<
  CeremonyTimeSlot,
  CeremonyTimeSlotDetails
> = {
  'morning-ceremony': {
    title: 'Morning Window',
    hours: '7:00 AM – 9:30 AM',
    description: 'Ready before morning assembly / early delivery',
    pickupLabel: 'Morning Processional Pickup',
  },
  'midday-ceremony': {
    title: 'Midday Window',
    hours: '10:00 AM – 1:00 PM',
    description: 'Peak graduation handoff or midday dispatch',
    pickupLabel: 'Midday Graduation Pickup',
  },
  'afternoon-ceremony': {
    title: 'Afternoon Window',
    hours: '1:30 PM – 4:30 PM',
    description: 'Afternoon photo call or afternoon delivery',
    pickupLabel: 'Afternoon Photo Call Pickup',
  },
  'evening-banquet': {
    title: 'Evening Window',
    hours: '5:00 PM – 7:30 PM',
    description: 'Evening pickup or delivery for family celebrations',
    pickupLabel: 'Evening Celebration Pickup',
  },
}

/** Time slots in display order. */
export const CEREMONY_TIME_SLOT_IDS = CeremonyTimeSlotSchema.options

export function getDeliveryFee(
  fulfillmentType: FulfillmentType,
  deliveryFeeKsh: number,
): number {
  return fulfillmentType === 'address-delivery' ? deliveryFeeKsh : 0
}

export type OrderStatus =
  | 'pending-payment'
  | 'confirmed'
  | 'florist-arranging'
  | 'ribbon-embossed'
  | 'out-for-delivery'
  | 'delivered'

type FulfillmentRoute =
  'vendor-connected' | 'same-day-delivery' | 'scheduled-2-4-days'

export interface FulfillmentAssignment {
  route: FulfillmentRoute
  assignedVendorCode?: string
  assignedVendorName?: string
  assignedVendorStation?: string
  estimatedDeliveryFeeKsh?: number
  estimatedTimeline: string
}

export interface Order {
  id: string
  pricingVersion?: 2
  userId: string | null
  userEmail: string
  referrer?: string | null
  qrMessageId?: string
  items: CartItem[]
  summary: CartSummary
  delivery: DeliveryDetails
  fulfillment?: FulfillmentAssignment
  paymentMethod: 'mpesa'
  paymentId?: string
  status: OrderStatus
  createdAt: string
  estimatedDeliveryWindow: string
}
