import { isProductId, type ProductRanges } from '../api/flower-catalog'
import { getProductDesigns } from '../api/designs.api'
import type { BouquetDesign } from '../types/design.types'
import type { Flower } from '../types/flower.types'

export const TIERS = ['single', 'mini', 'classic', 'premium'] as const
export type Tier = (typeof TIERS)[number]

export const TIER_LABELS: Record<Tier, string> = {
  single: 'Singles',
  mini: 'Mini',
  classic: 'Classic',
  premium: 'Premium',
}

export type CandyFilter = 'any' | 'with' | 'without'
export type CatalogSort = 'price-asc' | 'price-desc' | 'featured' | 'name'
export type CatalogView = 'bouquets' | 'designs'

export const SORT_LABELS: Record<CatalogSort, string> = {
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  featured: 'Featured first',
  name: 'Name: A to Z',
}

export interface CatalogFilters {
  query: string
  tier: Tier | 'all'
  candy: CandyFilter
  minPrice: number | null
  maxPrice: number | null
  inStockOnly: boolean
  qrOnly: boolean
  sort: CatalogSort
  view: CatalogView
}

export const DEFAULT_FILTERS: CatalogFilters = {
  query: '',
  tier: 'all',
  candy: 'any',
  minPrice: null,
  maxPrice: null,
  inStockOnly: false,
  qrOnly: false,
  sort: 'price-asc',
  view: 'bouquets',
}

/** A design shown under the bouquet it is ordered as. */
export interface DesignListing {
  key: string
  design: BouquetDesign
  product: Flower
}

function oneOf<T extends string>(
  value: string | null,
  options: readonly T[],
): T | undefined {
  return options.find((option) => option === value)
}

function priceParam(value: string | null): number | null {
  const parsed = Number(value)
  return value && Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

export function parseFilters(params: URLSearchParams): CatalogFilters {
  return {
    query: (params.get('q') ?? '').slice(0, 80),
    tier: oneOf(params.get('tier'), TIERS) ?? DEFAULT_FILTERS.tier,
    candy:
      oneOf(params.get('candy'), ['with', 'without'] as const) ??
      DEFAULT_FILTERS.candy,
    minPrice: priceParam(params.get('min')),
    maxPrice: priceParam(params.get('max')),
    inStockOnly: params.get('stock') === '1',
    qrOnly: params.get('qr') === '1',
    sort:
      oneOf(params.get('sort'), Object.keys(SORT_LABELS) as CatalogSort[]) ??
      DEFAULT_FILTERS.sort,
    view: params.get('view') === 'designs' ? 'designs' : 'bouquets',
  }
}

/** Only values that differ from the defaults, so shared links stay short. */
export function serializeFilters(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams()
  const query = filters.query.trim()
  if (query) params.set('q', query)
  if (filters.tier !== DEFAULT_FILTERS.tier) params.set('tier', filters.tier)
  if (filters.candy !== DEFAULT_FILTERS.candy)
    params.set('candy', filters.candy)
  if (filters.minPrice !== null) params.set('min', String(filters.minPrice))
  if (filters.maxPrice !== null) params.set('max', String(filters.maxPrice))
  if (filters.inStockOnly) params.set('stock', '1')
  if (filters.qrOnly) params.set('qr', '1')
  if (filters.sort !== DEFAULT_FILTERS.sort) params.set('sort', filters.sort)
  if (filters.view !== DEFAULT_FILTERS.view) params.set('view', filters.view)
  return params
}

/** Filters that narrow the results; sorting and the view do not count. */
export function countActiveFilters(filters: CatalogFilters): number {
  return [
    filters.query.trim() !== '',
    filters.tier !== 'all',
    filters.candy !== 'any',
    filters.minPrice !== null,
    filters.maxPrice !== null,
    filters.inStockOnly,
    filters.qrOnly,
  ].filter(Boolean).length
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function tierOf(product: Flower, ranges: ProductRanges): string {
  return isProductId(product.id)
    ? (ranges[product.id].base ?? product.id)
    : product.id
}

function isCandy(product: Flower, ranges: ProductRanges): boolean {
  return isProductId(product.id) && ranges[product.id].base !== null
}

function productText(product: Flower, ranges: ProductRanges): string {
  const tier = tierOf(product, ranges)
  return [
    product.name,
    product.whatsInIt,
    product.description,
    TIER_LABELS[tier as Tier] ?? tier,
    isCandy(product, ranges) ? 'candy sweets chocolate' : '',
    product.includesQrCard ? 'qr voice video message card' : '',
    product.inStock ? 'in stock' : 'sold out',
  ].join(' ')
}

function matchesQuery(text: string, query: string): boolean {
  const haystack = normalize(text)
  return normalize(query)
    .split(' ')
    .filter(Boolean)
    .every((token) => haystack.includes(token))
}

function matchesProductFilters(
  product: Flower,
  filters: CatalogFilters,
  ranges: ProductRanges,
): boolean {
  if (filters.tier !== 'all' && tierOf(product, ranges) !== filters.tier)
    return false
  const candy = isCandy(product, ranges)
  if (filters.candy === 'with' && !candy) return false
  if (filters.candy === 'without' && candy) return false
  if (filters.inStockOnly && !product.inStock) return false
  if (filters.qrOnly && !product.includesQrCard) return false
  return true
}

function overlapsPrice(
  low: number,
  high: number,
  filters: CatalogFilters,
): boolean {
  if (filters.minPrice !== null && high < filters.minPrice) return false
  if (filters.maxPrice !== null && low > filters.maxPrice) return false
  return true
}

export function filterProducts(
  products: Flower[],
  filters: CatalogFilters,
  ranges: ProductRanges,
): Flower[] {
  return products
    .filter(
      (product) =>
        matchesProductFilters(product, filters, ranges) &&
        overlapsPrice(
          product.price,
          product.maxPrice ?? product.price,
          filters,
        ) &&
        matchesQuery(productText(product, ranges), filters.query),
    )
    .sort((a, b) => {
      switch (filters.sort) {
        case 'price-desc':
          return (b.maxPrice ?? b.price) - (a.maxPrice ?? a.price)
        case 'name':
          return a.name.localeCompare(b.name)
        case 'featured':
          return (
            Number(b.isFeatured) - Number(a.isFeatured) || a.price - b.price
          )
        case 'price-asc':
          return a.price - b.price
      }
    })
}

export function listDesigns(
  products: Flower[],
  designs: BouquetDesign[],
  ranges: ProductRanges,
): DesignListing[] {
  return products.flatMap((product) =>
    getProductDesigns(designs, product.id, ranges).map((design) => ({
      key: `${product.id}:${design.id}`,
      design,
      product,
    })),
  )
}

export function filterDesigns(
  listings: DesignListing[],
  filters: CatalogFilters,
  ranges: ProductRanges,
): DesignListing[] {
  return listings
    .filter(
      ({ design, product }) =>
        matchesProductFilters(product, filters, ranges) &&
        overlapsPrice(design.price, design.price, filters) &&
        matchesQuery(
          `${design.nickname} ${productText(product, ranges)}`,
          filters.query,
        ),
    )
    .sort((a, b) => {
      switch (filters.sort) {
        case 'price-desc':
          return b.design.price - a.design.price
        case 'name':
          return a.design.nickname.localeCompare(b.design.nickname)
        case 'featured':
          return (
            Number(b.product.isFeatured) - Number(a.product.isFeatured) ||
            a.design.price - b.design.price
          )
        case 'price-asc':
          return a.design.price - b.design.price
      }
    })
}

/** How many results each tier chip would show, given every other filter. */
export function countByTier(
  countFor: (tier: Tier | 'all') => number,
): Record<Tier | 'all', number> {
  return {
    all: countFor('all'),
    single: countFor('single'),
    mini: countFor('mini'),
    classic: countFor('classic'),
    premium: countFor('premium'),
  }
}

/** The lowest and highest price a buyer can pay, for input hints. */
export function priceBounds(products: Flower[]): { min: number; max: number } {
  const prices = products.flatMap((product) => [
    product.price,
    product.maxPrice ?? product.price,
  ])
  return prices.length
    ? { min: Math.min(...prices), max: Math.max(...prices) }
    : { min: 0, max: 0 }
}
