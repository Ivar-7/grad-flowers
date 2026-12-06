import { Check } from 'lucide-react'
import { choiceCardClass } from '@/shared/ui/choiceCard'
import { formatKsh } from '@/shared/utils/currency'
import type { BouquetOption } from '../types/builder.schema'

interface OptionPickerProps {
  options: BouquetOption[]
  selectedIds: readonly string[]
  onToggle: (id: string) => void
  /** Shown first for single-choice pickers so the buyer can pick nothing. */
  noneLabel?: string
  label: string
}

function priceLabel(option: BouquetOption): string {
  return option.priceKsh === 0 ? 'Included' : `+${formatKsh(option.priceKsh)}`
}

/** Wraps (choose one, or none) and extras (choose any), as selectable cards. */
export function OptionPicker({
  options,
  selectedIds,
  onToggle,
  noneLabel,
  label,
}: OptionPickerProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      {noneLabel && (
        <button
          type="button"
          aria-pressed={selectedIds.length === 0}
          onClick={() => selectedIds[0] && onToggle(selectedIds[0])}
          className={choiceCardClass(selectedIds.length === 0, 'p-4')}
        >
          <span className="font-semibold text-neutral-900 dark:text-white">
            {noneLabel}
          </span>
        </button>
      )}
      {options.map((option) => {
        const isSelected = selectedIds.includes(option.id)
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onToggle(option.id)}
            className={choiceCardClass(isSelected, 'flex gap-3 p-4')}
          >
            {option.imageUrl && (
              <img
                src={option.imageUrl}
                alt={option.imageAlt}
                loading="lazy"
                className="size-14 shrink-0 rounded-lg bg-neutral-100 object-cover dark:bg-neutral-800"
              />
            )}
            <span className="min-w-0 flex-1">
              <span className="flex items-start justify-between gap-2">
                <span className="font-semibold text-neutral-900 dark:text-white">
                  {option.name}
                </span>
                {isSelected && (
                  <Check
                    className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                    aria-hidden="true"
                  />
                )}
              </span>
              {option.description && (
                <span className="mt-0.5 block text-sm text-neutral-600 dark:text-neutral-400">
                  {option.description}
                </span>
              )}
              <span className="mt-1 block text-sm font-bold text-rose-600 dark:text-rose-400">
                {priceLabel(option)}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
