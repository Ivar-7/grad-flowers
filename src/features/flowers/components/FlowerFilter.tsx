import { useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { formatKsh } from '@/shared/utils/currency'
import { Field, inputClass, TextInput } from '@/shared/ui/Field'
import {
  SORT_LABELS,
  TIERS,
  TIER_LABELS,
  type CandyFilter,
  type CatalogFilters,
  type CatalogSort,
  type CatalogView,
  type Tier,
} from '../state/catalogFilters'

interface FlowerFilterProps {
  filters: CatalogFilters
  onChange: (patch: Partial<CatalogFilters>) => void
  onClear: () => void
  activeCount: number
  tierCounts: Record<Tier | 'all', number>
  bounds: { min: number; max: number }
}

interface RemovableFilter {
  key: string
  label: string
  clear: () => void
}

const VIEWS: { id: CatalogView; label: string }[] = [
  { id: 'bouquets', label: 'Bouquets' },
  { id: 'designs', label: 'Designs' },
]

const CANDY_OPTIONS: { id: CandyFilter; label: string }[] = [
  { id: 'any', label: 'Any' },
  { id: 'with', label: 'With candy' },
  { id: 'without', label: 'No candy' },
]

function chipClass(isSelected: boolean) {
  return cn(
    'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none',
    isSelected
      ? 'bg-rose-600 text-white shadow-xs'
      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700',
  )
}

function CheckOption({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 cursor-pointer rounded border-neutral-300 accent-rose-600"
      />
      {label}
    </label>
  )
}

function priceValue(raw: string): number | null {
  const parsed = Number(raw)
  return raw !== '' && Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

export function FlowerFilter({
  filters,
  onChange,
  onClear,
  activeCount,
  tierCounts,
  bounds,
}: FlowerFilterProps) {
  const [showMore, setShowMore] = useState(false)
  const rangeIsEmpty =
    filters.minPrice !== null &&
    filters.maxPrice !== null &&
    filters.minPrice > filters.maxPrice

  const removable: RemovableFilter[] = []
  if (filters.query.trim())
    removable.push({
      key: 'query',
      label: `“${filters.query.trim()}”`,
      clear: () => onChange({ query: '' }),
    })
  if (filters.tier !== 'all') {
    removable.push({
      key: 'tier',
      label: TIER_LABELS[filters.tier],
      clear: () => onChange({ tier: 'all' }),
    })
  }
  if (filters.candy !== 'any')
    removable.push({
      key: 'candy',
      label: filters.candy === 'with' ? 'With candy' : 'No candy',
      clear: () => onChange({ candy: 'any' }),
    })
  if (filters.minPrice !== null)
    removable.push({
      key: 'min',
      label: `From ${formatKsh(filters.minPrice)}`,
      clear: () => onChange({ minPrice: null }),
    })
  if (filters.maxPrice !== null)
    removable.push({
      key: 'max',
      label: `Up to ${formatKsh(filters.maxPrice)}`,
      clear: () => onChange({ maxPrice: null }),
    })
  if (filters.inStockOnly)
    removable.push({
      key: 'stock',
      label: 'In stock',
      clear: () => onChange({ inStockOnly: false }),
    })
  if (filters.qrOnly)
    removable.push({
      key: 'qr',
      label: 'QR card included',
      clear: () => onChange({ qrOnly: false }),
    })

  return (
    <div className="mb-8 flex flex-col gap-4">
      <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
        <TextInput
          icon={Search}
          type="search"
          value={filters.query}
          onChange={(event) => onChange({ query: event.target.value })}
          placeholder="Search bouquets and designs: roses, mini, candy, QR card…"
          aria-label="Search bouquets and designs"
          wrapperClassName="flex-1"
          className="py-2.5"
          trailing={
            filters.query && (
              <button
                type="button"
                onClick={() => onChange({ query: '' })}
                aria-label="Clear search"
                className="cursor-pointer text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )
          }
        />

        <div
          role="group"
          aria-label="What to show"
          className="flex shrink-0 rounded-xl bg-neutral-100 p-1 dark:bg-neutral-800"
        >
          {VIEWS.map((view) => (
            <button
              key={view.id}
              type="button"
              aria-pressed={filters.view === view.id}
              onClick={() => onChange({ view: view.id })}
              className={cn(
                'flex-1 cursor-pointer rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none',
                filters.view === view.id
                  ? 'bg-white text-neutral-900 shadow-xs dark:bg-neutral-950 dark:text-white'
                  : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white',
              )}
            >
              {view.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="catalog-sort"
            className="text-xs font-semibold whitespace-nowrap text-neutral-500 dark:text-neutral-400"
          >
            Sort by
          </label>
          <select
            id="catalog-sort"
            value={filters.sort}
            onChange={(event) =>
              onChange({ sort: event.target.value as CatalogSort })
            }
            className={cn(inputClass, 'w-auto cursor-pointer')}
          >
            {Object.entries(SORT_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div
        role="group"
        aria-label="Bouquet size"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        <button
          type="button"
          aria-pressed={filters.tier === 'all'}
          onClick={() => onChange({ tier: 'all' })}
          className={chipClass(filters.tier === 'all')}
        >
          All ({tierCounts.all})
        </button>
        {TIERS.map((tier) => (
          <button
            key={tier}
            type="button"
            aria-pressed={filters.tier === tier}
            onClick={() => onChange({ tier })}
            className={chipClass(filters.tier === tier)}
          >
            {TIER_LABELS[tier]} ({tierCounts[tier]})
          </button>
        ))}
        <button
          type="button"
          aria-expanded={showMore}
          onClick={() => setShowMore((open) => !open)}
          className="ml-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-neutral-300 px-3.5 py-1.5 text-xs font-semibold text-neutral-700 transition-colors hover:border-neutral-500 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none md:hidden dark:border-neutral-700 dark:text-neutral-300"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          More filters
        </button>
      </div>

      <div
        className={cn(
          'gap-4 rounded-2xl border border-neutral-200 p-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-neutral-800',
          showMore ? 'grid' : 'hidden md:grid',
        )}
      >
        <Field label="Candy">
          <div
            role="group"
            aria-label="Candy"
            className="flex rounded-xl bg-neutral-100 p-1 dark:bg-neutral-800"
          >
            {CANDY_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={filters.candy === option.id}
                onClick={() => onChange({ candy: option.id })}
                className={cn(
                  'flex-1 cursor-pointer rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none',
                  filters.candy === option.id
                    ? 'bg-white text-neutral-900 shadow-xs dark:bg-neutral-950 dark:text-white'
                    : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Price (KSh)" className="sm:col-span-1 lg:col-span-2">
          <div className="flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              step={50}
              value={filters.minPrice ?? ''}
              onChange={(event) =>
                onChange({ minPrice: priceValue(event.target.value) })
              }
              placeholder={`From ${bounds.min}`}
              aria-label="Lowest price"
              aria-invalid={rangeIsEmpty}
              className={inputClass}
            />
            <span aria-hidden="true" className="text-neutral-400">
              –
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              step={50}
              value={filters.maxPrice ?? ''}
              onChange={(event) =>
                onChange({ maxPrice: priceValue(event.target.value) })
              }
              placeholder={`Up to ${bounds.max}`}
              aria-label="Highest price"
              aria-invalid={rangeIsEmpty}
              className={inputClass}
            />
          </div>
          {rangeIsEmpty && (
            <p
              role="alert"
              className="mt-1.5 text-xs text-rose-700 dark:text-rose-400"
            >
              The lowest price is above the highest. Swap them to see results.
            </p>
          )}
        </Field>

        <Field label="Only show">
          <div className="flex flex-col gap-2">
            <CheckOption
              label="In stock"
              checked={filters.inStockOnly}
              onChange={(inStockOnly) => onChange({ inStockOnly })}
            />
            <CheckOption
              label="Includes a QR message card"
              checked={filters.qrOnly}
              onChange={(qrOnly) => onChange({ qrOnly })}
            />
          </div>
        </Field>
      </div>

      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            Filters:
          </span>
          {removable.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={item.clear}
              aria-label={`Remove filter ${item.label}`}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-800 transition-colors hover:bg-rose-100 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200 dark:hover:bg-rose-950/70"
            >
              {item.label}
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={onClear}
            className="cursor-pointer text-xs font-semibold text-neutral-700 underline underline-offset-4 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  )
}
