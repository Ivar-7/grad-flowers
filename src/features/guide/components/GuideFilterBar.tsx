import { Search, X } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { inputClass, TextInput } from '@/shared/ui/Field'
import {
  GUIDE_SORT_LABELS,
  type Fragrance,
  type GuideFilters,
  type GuideSort,
} from '../state/guideFilters'
import { FRAGRANCE_LABELS, FRAGRANCES } from '../types/guide.schema'
import { colourSwatchClass } from './colourSwatch'

interface GuideFilterBarProps {
  filters: GuideFilters
  onChange: (patch: Partial<GuideFilters>) => void
  onClear: () => void
  activeCount: number
  colours: string[]
  occasions: string[]
}

function chipClass(isSelected: boolean) {
  return cn(
    'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none',
    isSelected
      ? 'border-rose-600 bg-rose-50 text-rose-700 dark:border-rose-400 dark:bg-rose-950/60 dark:text-rose-300'
      : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:border-neutral-700',
  )
}

export function GuideFilterBar({
  filters,
  onChange,
  onClear,
  activeCount,
  colours,
  occasions,
}: GuideFilterBarProps) {
  return (
    <div className="mb-8 flex flex-col gap-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <TextInput
          icon={Search}
          type="search"
          value={filters.query}
          onChange={(event) => onChange({ query: event.target.value })}
          placeholder="Search by name, meaning or colour: love, red, fragrant…"
          aria-label="Search the flower guide"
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
        <div className="flex items-center gap-2">
          <label
            htmlFor="guide-sort"
            className="text-xs font-semibold whitespace-nowrap text-neutral-500 dark:text-neutral-400"
          >
            Sort by
          </label>
          <select
            id="guide-sort"
            value={filters.sort}
            onChange={(event) =>
              onChange({ sort: event.target.value as GuideSort })
            }
            className={cn(inputClass, 'w-auto cursor-pointer')}
          >
            {Object.entries(GUIDE_SORT_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {colours.length > 0 && (
        <div
          role="group"
          aria-label="Colour"
          className="flex flex-wrap items-center gap-2"
        >
          <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            Colour
          </span>
          {colours.map((colour) => (
            <button
              key={colour}
              type="button"
              aria-pressed={filters.colour === colour}
              onClick={() =>
                onChange({ colour: filters.colour === colour ? '' : colour })
              }
              className={chipClass(filters.colour === colour)}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'size-2.5 rounded-full ring-1 ring-neutral-900/20 dark:ring-white/30',
                  colourSwatchClass(colour),
                )}
              />
              {colour}
            </button>
          ))}
        </div>
      )}

      {occasions.length > 0 && (
        <div
          role="group"
          aria-label="Occasion"
          className="flex flex-wrap items-center gap-2"
        >
          <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            Occasion
          </span>
          {occasions.map((occasion) => (
            <button
              key={occasion}
              type="button"
              aria-pressed={filters.occasion === occasion}
              onClick={() =>
                onChange({
                  occasion: filters.occasion === occasion ? '' : occasion,
                })
              }
              className={chipClass(filters.occasion === occasion)}
            >
              {occasion}
            </button>
          ))}
        </div>
      )}

      <div
        role="group"
        aria-label="Fragrance"
        className="flex flex-wrap items-center gap-2"
      >
        <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
          Fragrance
        </span>
        {FRAGRANCES.map((fragrance: Fragrance) => (
          <button
            key={fragrance}
            type="button"
            aria-pressed={filters.fragrance === fragrance}
            onClick={() =>
              onChange({
                fragrance: filters.fragrance === fragrance ? 'any' : fragrance,
              })
            }
            className={chipClass(filters.fragrance === fragrance)}
          >
            {FRAGRANCE_LABELS[fragrance]}
          </button>
        ))}
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="ml-auto cursor-pointer text-xs font-semibold text-neutral-700 underline underline-offset-4 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
          >
            Clear all filters
          </button>
        )}
      </div>
    </div>
  )
}
