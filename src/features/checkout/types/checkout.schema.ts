import { z } from 'zod'
import { normalizeKenyanPhone } from '@/shared/config/business-rules'

export const FulfillmentTypeSchema = z.enum([
  'event-pickup',
  'address-delivery',
])

export const CeremonyTimeSlotSchema = z.enum([
  'morning-ceremony',
  'midday-ceremony',
  'afternoon-ceremony',
  'evening-banquet',
])

export const DeliveryDetailsSchema = z.object({
  fulfillmentType: FulfillmentTypeSchema.default('event-pickup'),
  recipientName: z
    .string()
    .trim()
    .min(2, 'Buyer name must be at least 2 characters')
    .max(80, 'Name is too long'),
  graduandName: z
    .string()
    .trim()
    .max(80, 'Graduand name is too long')
    .optional(),
  recipientEmail: z
    .string()
    .trim()
    .email('Enter a valid email address, e.g. wanjiku@example.com'),
  recipientPhone: z
    .string()
    .trim()
    .transform(normalizeKenyanPhone)
    .refine(
      (val) => /^(07|01)\d{8}$/.test(val),
      'Enter a valid Kenyan phone number, e.g. 0712345678',
    ),
  campusOrVenue: z
    .string()
    .trim()
    .min(2, 'Please specify the graduation campus or delivery area')
    .max(100, 'Location name is too long'),
  venueAddress: z
    .string()
    .trim()
    .min(3, 'Please enter your pickup point or delivery address')
    .max(150, 'Address is too long'),
  deliveryDate: z
    .string()
    .min(1, 'Please select your graduation or delivery date'),
  ceremonyTimeSlot: CeremonyTimeSlotSchema,
  specialInstructions: z
    .string()
    .max(200, 'Notes cannot exceed 200 characters')
    .optional(),
})

export const PaymentDetailsSchema = z.object({
  phoneNumber: z
    .string()
    .trim()
    .transform(normalizeKenyanPhone)
    .refine(
      (value) => /^(07|01)\d{8}$/.test(value),
      'Enter a valid M-Pesa number, e.g. 0712345678',
    ),
})

export const PaymentStatusSchema = z.enum([
  'pending',
  'paid',
  'failed',
  'cancelled',
])

export const StartPaymentResponseSchema = z.object({
  paymentId: z.string().min(1),
})
