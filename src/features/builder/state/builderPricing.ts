import type { CustomBouquetRules } from '../../../../functions/src/app/catalog'
import type { CustomBouquetSpec } from '@/features/cart/types/cart.types'
import type { FlowerType } from '@/features/guide/types/guide.schema'
import type { BouquetOption } from '../types/builder.schema'

export interface StemLine {
  id: string
  quantity: number
  /** The colour the buyer prefers; shown to the florist, never used to price. */
  colour: string
}

export interface BuilderSelection {
  lines: StemLine[]
  wrapId: string | null
  extraIds: string[]
}

export interface PricedLine {
  line: StemLine
  type: FlowerType
  subtotal: number
}

export interface PriceBreakdown {
  lines: PricedLine[]
  stemCount: number
  stemTotal: number
  arrangementFee: number
  wrap: BouquetOption | null
  extras: BouquetOption[]
  /** The price of one bouquet. Matches what the server charges. */
  unitPrice: number
}

export const EMPTY_SELECTION: BuilderSelection = {
  lines: [],
  wrapId: null,
  extraIds: [],
}

/** Prices a selection from the live catalogue. Lines for flowers that are gone are ignored. */
export function priceSelection(
  selection: BuilderSelection,
  types: ReadonlyMap<string, FlowerType>,
  options: ReadonlyMap<string, BouquetOption>,
  rules: CustomBouquetRules,
): PriceBreakdown {
  const lines = selection.lines.flatMap((line): PricedLine[] => {
    const type = types.get(line.id)
    return type
      ? [{ line, type, subtotal: type.pricePerStemKsh * line.quantity }]
      : []
  })
  const wrap = selection.wrapId ? (options.get(selection.wrapId) ?? null) : null
  const extras = selection.extraIds.flatMap((id) => {
    const option = options.get(id)
    return option ? [option] : []
  })
  const stemTotal = lines.reduce((sum, { subtotal }) => sum + subtotal, 0)

  return {
    lines,
    stemCount: lines.reduce((sum, { line }) => sum + line.quantity, 0),
    stemTotal,
    arrangementFee: rules.arrangementFeeKsh,
    wrap,
    extras,
    unitPrice:
      rules.arrangementFeeKsh +
      stemTotal +
      (wrap?.priceKsh ?? 0) +
      extras.reduce((sum, option) => sum + option.priceKsh, 0),
  }
}

/** Reasons the bouquet cannot be ordered yet, in plain words. */
export function selectionProblems(
  breakdown: PriceBreakdown,
  rules: CustomBouquetRules,
): string[] {
  const problems: string[] = []
  if (breakdown.stemCount < rules.minStems)
    problems.push(
      `Add at least ${rules.minStems} stems (you have ${breakdown.stemCount}).`,
    )
  if (breakdown.stemCount > rules.maxStems)
    problems.push(`A bouquet can hold at most ${rules.maxStems} stems.`)
  for (const { type } of breakdown.lines) {
    if (!type.inStock) problems.push(`${type.name} is out of stock right now.`)
  }
  return problems
}

export function setLineQuantity(
  lines: readonly StemLine[],
  id: string,
  quantity: number,
  rules: CustomBouquetRules,
): StemLine[] {
  const clamped = Math.max(0, Math.min(quantity, rules.maxStemsPerType))
  const others = lines.filter((line) => line.id !== id)
  if (clamped === 0) return others
  const existing = lines.find((line) => line.id === id)
  const next = { id, quantity: clamped, colour: existing?.colour ?? '' }
  return existing
    ? lines.map((line) => (line.id === id ? next : line))
    : [...lines, next]
}

/** Adjusts the selection to a target number of stems, growing or trimming the newest flowers first. */
export function applyStemTarget(
  lines: readonly StemLine[],
  target: number,
  fallbackId: string | undefined,
  rules: CustomBouquetRules,
): StemLine[] {
  const goal = Math.max(rules.minStems, Math.min(target, rules.maxStems))
  let next = lines.map((line) => ({ ...line }))
  let total = next.reduce((sum, line) => sum + line.quantity, 0)

  if (next.length === 0 && fallbackId) {
    next = [{ id: fallbackId, quantity: 0, colour: '' }]
  }

  // Grow the first line that still has room.
  for (const line of next) {
    if (total >= goal) break
    const room = rules.maxStemsPerType - line.quantity
    const add = Math.min(room, goal - total)
    line.quantity += add
    total += add
  }
  // Trim from the newest line backwards.
  for (let index = next.length - 1; index >= 0 && total > goal; index -= 1) {
    const line = next[index]!
    const remove = Math.min(line.quantity, total - goal)
    line.quantity -= remove
    total -= remove
  }
  return next.filter((line) => line.quantity > 0)
}

/** A short description for the basket and the florist, e.g. "12 Rose (Red), 6 Gypsophila · Kraft paper". */
export function describeSelection(breakdown: PriceBreakdown): string {
  const stems = breakdown.lines
    .map(
      ({ line, type }) =>
        `${line.quantity} ${type.name}${line.colour ? ` (${line.colour})` : ''}`,
    )
    .join(', ')
  return [
    stems,
    breakdown.wrap?.name,
    ...breakdown.extras.map((option) => option.name),
  ]
    .filter(Boolean)
    .join(' · ')
}

export function toggleId(ids: readonly string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id]
}

/**
 * The live price of a custom bouquet already in the basket, or null when a
 * flower or option in it has gone or run out. Used to catch stale baskets
 * before payment; the server prices it again independently.
 */
export function priceCustomSpec(
  spec: CustomBouquetSpec,
  types: ReadonlyMap<string, FlowerType>,
  options: ReadonlyMap<string, BouquetOption>,
  rules: CustomBouquetRules,
): number | null {
  const breakdown = priceSelection(
    {
      lines: spec.stems.map((stem) => ({
        id: stem.id,
        quantity: stem.quantity,
        colour: stem.colour ?? '',
      })),
      wrapId: spec.wrapId,
      extraIds: spec.extraIds,
    },
    types,
    options,
    rules,
  )
  if (breakdown.lines.length !== spec.stems.length) return null
  if (spec.wrapId && !breakdown.wrap) return null
  if (breakdown.extras.length !== spec.extraIds.length) return null
  if (selectionProblems(breakdown, rules).length > 0) return null
  return breakdown.unitPrice
}
