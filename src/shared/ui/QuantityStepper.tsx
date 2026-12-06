import { Minus, Plus } from 'lucide-react'
import { cn } from '../utils/cn'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  /** Smallest value the minus button can reach. Defaults to 1. */
  min?: number
  max?: number
  className?: string
}

const stepButtonClass =
  'cursor-pointer p-1 text-neutral-600 transition-colors hover:text-neutral-900 disabled:pointer-events-none disabled:opacity-40 dark:text-neutral-300 dark:hover:text-white'

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = Number.POSITIVE_INFINITY,
  className,
}: QuantityStepperProps) {
  return (
    <div
      className={cn(
        'flex items-center rounded-lg border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-neutral-900',
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        aria-label="Decrease quantity"
        disabled={value <= min}
        className={stepButtonClass}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <output
        aria-live="polite"
        className="w-8 text-center text-xs font-semibold text-neutral-900 dark:text-white"
      >
        {value}
      </output>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        aria-label="Increase quantity"
        disabled={value >= max}
        className={stepButtonClass}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
