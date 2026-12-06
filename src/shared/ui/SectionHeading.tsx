import type { ReactNode } from 'react'
import { cn } from '../utils/cn'

interface SectionHeadingProps {
  eyebrow: string
  title: ReactNode
  /** Use `h1` when this is the main heading of a page. */
  as?: 'h1' | 'h2'
  description?: ReactNode
  descriptionClassName?: string
  /** Use `dark` on dark section backgrounds. */
  tone?: 'light' | 'dark'
  className?: string
}

export function SectionHeading({
  eyebrow,
  title,
  as: Heading = 'h2',
  description,
  descriptionClassName,
  tone = 'light',
  className,
}: SectionHeadingProps) {
  const isDark = tone === 'dark'
  return (
    <div className={className}>
      <p
        className={cn(
          'text-sm font-semibold tracking-widest uppercase',
          isDark ? 'text-amber-300' : 'text-rose-700 dark:text-rose-400',
        )}
      >
        {eyebrow}
      </p>
      <Heading
        className={cn(
          'mt-3 font-display text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl',
          !isDark && 'text-neutral-900 dark:text-white',
        )}
      >
        {title}
      </Heading>
      {description && (
        <p
          className={cn(
            'mt-4 text-base leading-relaxed text-neutral-600 sm:text-lg dark:text-neutral-400',
            descriptionClassName,
          )}
        >
          {description}
        </p>
      )}
    </div>
  )
}
