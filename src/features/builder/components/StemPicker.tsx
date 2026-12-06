import { Link } from 'react-router-dom'
import { FlowerTypeImage } from '@/features/guide/components/FlowerTypeCard'
import type { FlowerType } from '@/features/guide/types/guide.schema'
import { QuantityStepper } from '@/shared/ui/QuantityStepper'
import { inputClass } from '@/shared/ui/Field'
import { cn } from '@/shared/utils/cn'
import { formatKsh } from '@/shared/utils/currency'
import type { CustomBouquetRules } from '../../../../functions/src/app/catalog'
import type { StemLine } from '../state/builderPricing'

interface StemPickerProps {
  types: FlowerType[]
  lines: readonly StemLine[]
  rules: CustomBouquetRules
  stemCount: number
  onQuantityChange: (id: string, quantity: number) => void
  onColourChange: (id: string, colour: string) => void
}

export function StemPicker({
  types,
  lines,
  rules,
  stemCount,
  onQuantityChange,
  onColourChange,
}: StemPickerProps) {
  return (
    <ul className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
      {types.map((type) => {
        const line = lines.find((item) => item.id === type.id)
        const quantity = line?.quantity ?? 0
        const room = rules.maxStems - stemCount + quantity
        const max = Math.max(quantity, Math.min(rules.maxStemsPerType, room))
        const isSoldOut = !type.inStock

        return (
          <li
            key={type.id}
            className={cn(
              'flex flex-wrap items-center gap-4 p-4',
              quantity > 0 && 'bg-rose-50/60 dark:bg-rose-950/20',
              isSoldOut && 'opacity-60',
            )}
          >
            <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800">
              <FlowerTypeImage type={type} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-semibold text-neutral-900 dark:text-white">
                {type.name}
              </p>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                {formatKsh(type.pricePerStemKsh)} per stem ·{' '}
                <Link
                  to={`/guide/${type.id}`}
                  className="underline underline-offset-2 hover:text-rose-700 dark:hover:text-rose-400"
                >
                  About
                </Link>
              </p>
            </div>

            {isSoldOut ? (
              <span className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                Out of stock
              </span>
            ) : (
              <div className="flex items-center gap-3">
                {quantity > 0 && type.colours.length > 1 && (
                  <>
                    <label htmlFor={`colour-${type.id}`} className="sr-only">
                      {type.name} colour
                    </label>
                    <select
                      id={`colour-${type.id}`}
                      value={line?.colour ?? ''}
                      onChange={(event) =>
                        onColourChange(type.id, event.target.value)
                      }
                      className={cn(inputClass, 'w-auto cursor-pointer py-1.5')}
                    >
                      <option value="">Any colour</option>
                      {type.colours.map((colour) => (
                        <option key={colour} value={colour}>
                          {colour}
                        </option>
                      ))}
                    </select>
                  </>
                )}
                <QuantityStepper
                  value={quantity}
                  min={0}
                  max={max}
                  onChange={(next) => onQuantityChange(type.id, next)}
                />
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
