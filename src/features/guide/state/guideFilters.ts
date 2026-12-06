import { FRAGRANCES, type FlowerType } from '../types/guide.schema'

export type Fragrance = (typeof FRAGRANCES)[number]
export type GuideSort = 'popular' | 'name' | 'price-asc' | 'price-desc'

export const GUIDE_SORT_LABELS: Record<GuideSort, string> = {
  popular: 'Our favourites first',
  name: 'Name: A to Z',
  'price-asc': 'Price per stem: low to high',
  'price-desc': 'Price per stem: high to low',
}

export interface GuideFilters {
  query: string
  colour: string
  occasion: string
  fragrance: Fragrance | 'any'
  sort: GuideSort
}

export const DEFAULT_GUIDE_FILTERS: GuideFilters = {
  query: '',
  colour: '',
  occasion: '',
  fragrance: 'any',
  sort: 'popular',
}

export function parseGuideFilters(params: URLSearchParams): GuideFilters {
  const fragrance = FRAGRANCES.find((value) => value === params.get('scent'))
  const sort = (Object.keys(GUIDE_SORT_LABELS) as GuideSort[]).find(
    (value) => value === params.get('sort'),
  )
  return {
    query: (params.get('q') ?? '').slice(0, 80),
    colour: params.get('colour') ?? '',
    occasion: params.get('occasion') ?? '',
    fragrance: fragrance ?? 'any',
    sort: sort ?? 'popular',
  }
}

export function serializeGuideFilters(filters: GuideFilters): URLSearchParams {
  const params = new URLSearchParams()
  const query = filters.query.trim()
  if (query) params.set('q', query)
  if (filters.colour) params.set('colour', filters.colour)
  if (filters.occasion) params.set('occasion', filters.occasion)
  if (filters.fragrance !== 'any') params.set('scent', filters.fragrance)
  if (filters.sort !== DEFAULT_GUIDE_FILTERS.sort)
    params.set('sort', filters.sort)
  return params
}

export function countActiveGuideFilters(filters: GuideFilters): number {
  return [
    filters.query.trim() !== '',
    filters.colour !== '',
    filters.occasion !== '',
    filters.fragrance !== 'any',
  ].filter(Boolean).length
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function searchText(type: FlowerType): string {
  return [
    type.name,
    type.scientificName,
    type.tagline,
    type.description,
    type.meaning,
    type.colours.join(' '),
    type.occasions.join(' '),
    type.careTips.join(' '),
  ].join(' ')
}

export function filterFlowerTypes(
  types: FlowerType[],
  filters: GuideFilters,
): FlowerType[] {
  const tokens = normalize(filters.query).split(' ').filter(Boolean)
  return types
    .filter((type) => {
      if (filters.colour && !type.colours.includes(filters.colour)) return false
      if (filters.occasion && !type.occasions.includes(filters.occasion))
        return false
      if (filters.fragrance !== 'any' && type.fragrance !== filters.fragrance)
        return false
      const haystack = normalize(searchText(type))
      return tokens.every((token) => haystack.includes(token))
    })
    .sort((a, b) => {
      switch (filters.sort) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'price-asc':
          return a.pricePerStemKsh - b.pricePerStemKsh
        case 'price-desc':
          return b.pricePerStemKsh - a.pricePerStemKsh
        case 'popular':
          return a.order - b.order || a.name.localeCompare(b.name)
      }
    })
}

/** Every distinct value of a field across the flowers, for the filter chips. */
export function collectValues(
  types: FlowerType[],
  field: 'colours' | 'occasions',
): string[] {
  return [...new Set(types.flatMap((type) => type[field]))].sort((a, b) =>
    a.localeCompare(b),
  )
}
