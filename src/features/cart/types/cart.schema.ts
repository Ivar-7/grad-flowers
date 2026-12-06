import { z } from 'zod'
import { MAX_ITEM_QUANTITY } from './cart.types'

const SafeIdSchema = z.string().regex(/^[A-Za-z0-9_-]{1,100}$/)

const CustomBouquetSpecSchema = z.object({
  stems: z
    .array(
      z.object({
        id: SafeIdSchema,
        quantity: z.number().int().positive().max(300),
        colour: z.string().max(30).optional(),
      }),
    )
    .min(1)
    .max(30),
  wrapId: SafeIdSchema.nullable(),
  extraIds: z.array(SafeIdSchema).max(20),
})

const CartItemSchema = z.object({
  id: z.string().min(1),
  flowerId: z.string().min(1),
  designId: z
    .string()
    .regex(/^[A-Za-z0-9_-]{1,100}$/)
    .optional(),
  custom: CustomBouquetSpecSchema.optional(),
  name: z.string().min(1),
  whatsInIt: z.string().optional(),
  imageUrl: z
    .string()
    .refine(
      (val) => val.startsWith('/') || /^https?:\/\/.+/.test(val),
      'Must be a valid image URL or path',
    ),
  category: z.string().min(1),
  imageAlt: z.string().optional(),
  unitPrice: z.number().positive(),
  quantity: z.number().int().positive().max(MAX_ITEM_QUANTITY),
  ribbonColor: z.string().min(1).optional(),
  cardMessage: z.string().max(250, 'Card message max 250 chars').optional(),
  graduandTag: z.string().max(80).optional(),
  qrMessageId: z.string().optional(),
  totalPrice: z.number().positive(),
})

export const CartItemListSchema = z.array(CartItemSchema)
