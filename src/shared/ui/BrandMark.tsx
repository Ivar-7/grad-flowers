import { cn } from '../utils/cn'

interface BrandMarkProps {
  className?: string
  iconClassName?: string
}

/** The gradient mortarboard logo used by the header and footer. */
export function BrandMark({ className, iconClassName }: BrandMarkProps) {
  return (
    <span
      className={cn(
        'flex items-center justify-center rounded-xl bg-linear-to-br from-rose-600 via-amber-600 to-rose-800 text-white shadow-rose-500/20 ring-1 ring-white/20',
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={iconClassName}
        aria-hidden="true"
      >
        <path d="M12 3L2.5 7.75L12 12.5L21.5 7.75L12 3Z" fill="currentColor" />
        <path
          d="M19.5 8.75V14.5"
          stroke="#FBBF24"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle cx="19.5" cy="15.25" r="1.25" fill="#FBBF24" />
        <path
          d="M6.5 13.5C6.5 16.8 8.9 19.5 12 20.5C15.1 19.5 17.5 16.8 17.5 13.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="M12 14.5C10.5 14.5 9.25 15.75 9.25 17.25C10.75 17.25 12 16 12 14.5ZM12 14.5C13.5 14.5 14.75 15.75 14.75 17.25C13.25 17.25 12 16 12 14.5Z"
          fill="#FBBF24"
        />
      </svg>
    </span>
  )
}
