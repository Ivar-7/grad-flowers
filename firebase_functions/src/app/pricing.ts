import type { Firestore } from 'firebase-admin/firestore'

import { isInProductRange, isProductId, PRODUCT_RANGES } from './catalog.js'

export class UnavailableBouquetDesignError extends Error {}

export const SAME_DAY_DELIVERY_FEE_KSH = 250
export const REFERRAL_COMMISSION_PER_ORDER_KSH = 30

export interface AuthoritativeOrderTotals {
  subtotal: number
  deliveryFee: number
  total: number
  totalItemCount: number
  allInStock: boolean
}

/**
 * Recomputes an order's authoritative total on the server from the catalog
 * prices and fulfillment type, ignoring client-submitted totals.
 */
export async function computeAuthoritativeOrderTotal(
  db: Firestore,
  orderData: Record<string, unknown>,
): Promise<AuthoritativeOrderTotals> {
  const rawItems = orderData.items
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('Order has no items.')
  }

  let subtotal = 0
  let totalItemCount = 0
  let allInStock = true

  const items = rawItems.map((value: unknown) => {
    if (!value || typeof value !== 'object')
      throw new Error('Invalid order item.')
    return value as Record<string, unknown>
  })

  const flowerIds = [
    ...new Set(
      items.map(({ flowerId }) => {
        if (typeof flowerId !== 'string' || !isProductId(flowerId))
          throw new Error('Unknown bouquet product.')
        return flowerId
      }),
    ),
  ]
  const designIds = [
    ...new Set(
      items.flatMap(({ designId }) => {
        if (designId === undefined && orderData.pricingVersion !== 2) return []
        if (
          typeof designId !== 'string' ||
          !/^[A-Za-z0-9_-]{1,100}$/.test(designId)
        ) {
          throw new UnavailableBouquetDesignError()
        }
        return [designId]
      }),
    ),
  ]
  const [flowerSnaps, designSnaps] = await Promise.all([
    Promise.all(flowerIds.map((id) => db.collection('flowers').doc(id).get())),
    Promise.all(designIds.map((id) => db.collection('designs').doc(id).get())),
  ])
  const flowers = new Map(flowerSnaps.map((snap) => [snap.id, snap.data()]))
  const designs = new Map(designSnaps.map((snap) => [snap.id, snap.data()]))

  for (const { flowerId, quantity: rawQuantity, designId } of items) {
    const quantity =
      typeof rawQuantity === 'number' &&
      Number.isInteger(rawQuantity) &&
      rawQuantity > 0 &&
      rawQuantity <= 100
        ? rawQuantity
        : 0

    if (
      typeof flowerId !== 'string' ||
      !isProductId(flowerId) ||
      quantity <= 0
    ) {
      throw new Error('Invalid bouquet or quantity in order.')
    }

    const flower = flowers.get(flowerId)
    const range = PRODUCT_RANGES[flowerId]
    let livePrice: number = range.min

    if (typeof designId === 'string') {
      const design = designs.get(designId)
      if (!design || design.active !== true) {
        throw new UnavailableBouquetDesignError()
      }
      if (
        design.category === flowerId &&
        isInProductRange(flowerId, design.price)
      ) {
        livePrice = design.price
      } else if (
        range.base &&
        design.category === range.base &&
        isInProductRange(range.base, design.price)
      ) {
        livePrice = design.price + range.surcharge
      } else {
        throw new UnavailableBouquetDesignError()
      }
      if (!isInProductRange(flowerId, livePrice))
        throw new UnavailableBouquetDesignError()
    } else if (isInProductRange(flowerId, flower?.price)) {
      // Existing orders without a design can still use an official catalog price.
      livePrice = flower.price
    }

    if (flower?.inStock === false) allInStock = false

    subtotal += livePrice * quantity
    totalItemCount += quantity
  }

  const delivery = (orderData.delivery ?? {}) as Record<string, unknown>
  const fulfillmentType =
    delivery.fulfillmentType === 'address-delivery'
      ? 'address-delivery'
      : 'event-pickup'
  const deliveryFee =
    fulfillmentType === 'address-delivery' ? SAME_DAY_DELIVERY_FEE_KSH : 0

  return {
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    totalItemCount,
    allInStock,
  }
}
