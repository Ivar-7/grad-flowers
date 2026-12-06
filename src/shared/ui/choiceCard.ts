import { cn } from '../utils/cn'

/** Border/background styling for a selectable card, e.g. a bouquet or time slot. */
export function choiceCardClass(isSelected: boolean, className?: string) {
  return cn(
    'cursor-pointer rounded-2xl border text-left transition-all',
    isSelected
      ? 'border-rose-600 bg-rose-50/70 ring-2 ring-rose-500/20 dark:border-rose-500 dark:bg-rose-950/50'
      : 'border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900',
    className,
  )
}
