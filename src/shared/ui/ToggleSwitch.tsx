import { cn } from '../utils/cn'

const TRACK_SIZES = {
  md: { track: 'h-6 w-11', thumb: 'h-5 w-5' },
  sm: { track: 'h-5 w-9', thumb: 'h-4 w-4' },
} as const

interface SwitchTrackProps {
  checked: boolean
  size?: keyof typeof TRACK_SIZES
}

/** Decorative switch graphic, for use inside a control that is already a button. */
export function SwitchTrack({ checked, size = 'md' }: SwitchTrackProps) {
  const sizes = TRACK_SIZES[size]
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center rounded-full p-0.5 transition-colors',
        sizes.track,
        checked
          ? 'justify-end bg-amber-500'
          : 'justify-start bg-neutral-300 dark:bg-neutral-700',
      )}
    >
      <span className={cn('rounded-full bg-white shadow-2xs', sizes.thumb)} />
    </span>
  )
}

interface ToggleSwitchProps extends SwitchTrackProps {
  onChange: () => void
  label: string
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
  size,
}: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className="cursor-pointer rounded-full"
    >
      <SwitchTrack checked={checked} size={size} />
    </button>
  )
}
