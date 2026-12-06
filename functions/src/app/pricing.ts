import type { Firestore } from 'firebase-admin/firestore'

import {
  CUSTOM_PRODUCT_ID,
  isInProductRange,
  isProductId,
  resolvePricingConfig,
  type PricingConfig,
} from './catalog.js'

/** A design, flower or add-on in an order is missing, inactive or repriced out of range. */
export class UnavailableCatalogItemError extends Error {}

export interface AuthoritativeOrderTotals {
  subtotal: number
  deliveryFee: number
  total: number
  totalItemCount: number
  allInStock: boolean
}

const SAFE_ID = /^[A-Za-z0-9_-]{1,100}$/
const MAX_ITEM_QUANTITY = 100
const MAX_STEM_LINES = 30
const MAX_EXTRAS = 20

export async function loadPricingConfig(db: Firestore): Promise<PricingConfig> {
  const snap = await db.collection('siteContent').doc('pricing').get()
  return resolvePricingConfig(snap.exists ? snap.data() : undefined)
}

interface CustomSpec {
  stems: { id: string; quantity: number }[]
  wrapId: string | null
  extraIds: string[]
}

function safeId(value: unknown): string {
  if (typeof value !== 'string' || !SAFE_ID.test(value)) {
    throw new Error('Invalid custom bouquet reference.')
  }
  return value
}

/** Reads only the ids and counts from a custom bouquet; prices always come from the catalog. */
function parseCustomSpec(raw: unknown, config: PricingConfig): CustomSpec {
  if (!raw || typeof raw !== 'object')
    throw new Error('Missing custom bouquet.')
  const { stems, wrapId, extraIds } = raw as Record<string, unknown>
  if (
    !Array.isArray(stems) ||
    stems.length === 0 ||
    stems.length > MAX_STEM_LINES
  ) {
    throw new Error('Custom bouquet has no flowers.')
  }

  const seen = new Set<string>()
  let stemTotal = 0
  const parsedStems = stems.map((line: unknown) => {
    const { id, quantity } = (line ?? {}) as Record<string, unknown>
    const stemId = safeId(id)
    if (
      seen.has(stemId) ||
      typeof quantity !== 'number' ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > config.custom.maxStemsPerType
    ) {
      throw new Error('Invalid custom bouquet stem count.')
    }
    seen.add(stemId)
    stemTotal += quantity
    return { id: stemId, quantity }
  })
  if (
    stemTotal < config.custom.minStems ||
    stemTotal > config.custom.maxStems
  ) {
    throw new Error('Custom bouquet stem count is out of range.')
  }

  const extras = extraIds === undefined ? [] : extraIds
  if (!Array.isArray(extras) || extras.length > MAX_EXTRAS) {
    throw new Error('Invalid custom bouquet extras.')
  }

  return {
    stems: parsedStems,
    wrapId: wrapId === null || wrapId === undefined ? null : safeId(wrapId),
    extraIds: [...new Set(extras.map(safeId))],
  }
}

interface CatalogLookup {
  flowerTypes: Map<string, FirebaseFirestore.DocumentData | undefined>
  options: Map<string, FirebaseFirestore.DocumentData | undefined>
}

async function loadCustomCatalog(
  db: Firestore,
  specs: CustomSpec[],
): Promise<CatalogLookup> {
  const flowerIds = [...new Set(specs.flatMap((s) => s.stems.map((l) => l.id)))]
  const optionIds = [
    ...new Set(
      specs.flatMap((s) => [...(s.wrapId ? [s.wrapId] : []), ...s.extraIds]),
    ),
  ]
  const [flowerSnaps, optionSnaps] = await Promise.all([
    Promise.all(
      flowerIds.map((id) => db.collection('flowerTypes').doc(id).get()),
    ),
    Promise.all(
      optionIds.map((id) => db.collection('bouquetOptions').doc(id).get()),
    ),
  ])
  return {
    flowerTypes: new Map(flowerSnaps.map((snap) => [snap.id, snap.data()])),
    options: new Map(optionSnaps.map((snap) => [snap.id, snap.data()])),
  }
}

function activeOption(
  catalog: CatalogLookup,
  id: string,
  kind: 'wrap' | 'extra',
): number {
  const option = catalog.options.get(id)
  if (
    !option ||
    option.active !== true ||
    option.kind !== kind ||
    typeof option.priceKsh !== 'number' ||
    !Number.isInteger(option.priceKsh) ||
    option.priceKsh < 0
  ) {
    throw new UnavailableCatalogItemError(
      'An option in your custom bouquet is no longer available. Review it and try again.',
    )
  }
  return option.priceKsh
}

/** Unit price of one custom bouquet, and whether every flower in it is in stock. */
function priceCustomBouquet(
  spec: CustomSpec,
  catalog: CatalogLookup,
  config: PricingConfig,
): { unitPrice: number; inStock: boolean } {
  let unitPrice = config.custom.arrangementFeeKsh
  let inStock = true

  for (const { id, quantity } of spec.stems) {
    const flower = catalog.flowerTypes.get(id)
    if (
      !flower ||
      flower.active !== true ||
      typeof flower.pricePerStemKsh !== 'number' ||
      !Number.isInteger(flower.pricePerStemKsh) ||
      flower.pricePerStemKsh <= 0
    ) {
      throw new UnavailableCatalogItemError(
        'A flower in your custom bouquet is no longer available. Review it and try again.',
      )
    }
    if (flower.inStock === false) inStock = false
    unitPrice += flower.pricePerStemKsh * quantity
  }

  if (spec.wrapId) unitPrice += activeOption(catalog, spec.wrapId, 'wrap')
  for (const id of spec.extraIds)
    unitPrice += activeOption(catalog, id, 'extra')

  return { unitPrice, inStock }
}

function readQuantity(value: unknown): number {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value > 0 &&
    value <= MAX_ITEM_QUANTITY
    ? value
    : 0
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

  const items = rawItems.map((value: unknown) => {
    if (!value || typeof value !== 'object')
      throw new Error('Invalid order item.')
    return value as Record<string, unknown>
  })
  const config = await loadPricingConfig(db)

  const isCustom = (item: Record<string, unknown>) =>
    item.flowerId === CUSTOM_PRODUCT_ID
  const catalogItems = items.filter((item) => !isCustom(item))
  const customSpecs = new Map(
    items
      .filter(isCustom)
      .map((item) => [item, parseCustomSpec(item.custom, config)]),
  )

  const flowerIds = [
    ...new Set(
      catalogItems.map(({ flowerId }) => {
        if (typeof flowerId !== 'string' || !isProductId(flowerId))
          throw new Error('Unknown bouquet product.')
        return flowerId
      }),
    ),
  ]
  const designIds = [
    ...new Set(
      catalogItems.flatMap(({ designId }) => {
        if (designId === undefined && orderData.pricingVersion !== 2) return []
        if (typeof designId !== 'string' || !SAFE_ID.test(designId)) {
          throw new UnavailableCatalogItemError(
            'A bouquet design is no longer available. Choose another design and try again.',
          )
        }
        return [designId]
      }),
    ),
  ]
  const [flowerSnaps, designSnaps, customCatalog] = await Promise.all([
    Promise.all(flowerIds.map((id) => db.collection('flowers').doc(id).get())),
    Promise.all(designIds.map((id) => db.collection('designs').doc(id).get())),
    loadCustomCatalog(db, [...customSpecs.values()]),
  ])
  const flowers = new Map(flowerSnaps.map((snap) => [snap.id, snap.data()]))
  const designs = new Map(designSnaps.map((snap) => [snap.id, snap.data()]))

  let subtotal = 0
  let totalItemCount = 0
  let allInStock = true

  for (const item of items) {
    const quantity = readQuantity(item.quantity)
    if (quantity <= 0) throw new Error('Invalid bouquet or quantity in order.')

    const customSpec = customSpecs.get(item)
    if (customSpec) {
      const { unitPrice, inStock } = priceCustomBouquet(
        customSpec,
        customCatalog,
        config,
      )
      if (!inStock) allInStock = false
      subtotal += unitPrice * quantity
      totalItemCount += quantity
      continue
    }

    const { flowerId, designId } = item
    if (typeof flowerId !== 'string' || !isProductId(flowerId)) {
      throw new Error('Invalid bouquet or quantity in order.')
    }

    const flower = flowers.get(flowerId)
    const range = config.ranges[flowerId]
    let livePrice: number = range.min

    if (typeof designId === 'string') {
      const design = designs.get(designId)
      const unavailable = new UnavailableCatalogItemError(
        'A bouquet design is no longer available. Choose another design and try again.',
      )
      if (!design || design.active !== true) throw unavailable
      if (
        design.category === flowerId &&
        isInProductRange(config.ranges, flowerId, design.price)
      ) {
        livePrice = design.price
      } else if (
        range.base &&
        design.category === range.base &&
        isInProductRange(config.ranges, range.base, design.price)
      ) {
        livePrice = design.price + range.surcharge
      } else {
        throw unavailable
      }
      if (!isInProductRange(config.ranges, flowerId, livePrice))
        throw unavailable
    } else if (isInProductRange(config.ranges, flowerId, flower?.price)) {
      // Existing orders without a design can still use an official catalog price.
      livePrice = flower.price
    }

    if (flower?.inStock === false) allInStock = false

    subtotal += livePrice * quantity
    totalItemCount += quantity
  }

  const delivery = (orderData.delivery ?? {}) as Record<string, unknown>
  const deliveryFee =
    delivery.fulfillmentType === 'address-delivery' ? config.deliveryFeeKsh : 0

  return {
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    totalItemCount,
    allInStock,
  }
}
