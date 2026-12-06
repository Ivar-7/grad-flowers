import { Link } from 'react-router-dom'
import { Flower2 } from 'lucide-react'
import { Card } from '@/shared/ui/Card'
import { cn } from '@/shared/utils/cn'
import { formatKsh } from '@/shared/utils/currency'
import type { FlowerType } from '../types/guide.schema'
import { colourSwatchClass } from './colourSwatch'

export function FlowerTypeImage({
  type,
  className,
}: {
  type: FlowerType
  className?: string
}) {
  return type.imageUrl ? (
    <img
      src={type.imageUrl}
      alt={type.imageAlt || `${type.name} flowers`}
      loading="lazy"
      decoding="async"
      className={cn('h-full w-full object-cover', className)}
    />
  ) : (
    <div
      role="img"
      aria-label={`${type.name} (no photo yet)`}
      className="flex h-full w-full items-center justify-center bg-linear-to-br from-rose-100 to-amber-100 dark:from-rose-950 dark:to-amber-950"
    >
      <Flower2
        className="size-12 text-rose-400 dark:text-rose-600"
        aria-hidden="true"
      />
    </div>
  )
}

export function ColourDots({ colours }: { colours: string[] }) {
  return (
    <ul className="flex items-center gap-1" aria-label="Colours">
      {colours.slice(0, 8).map((colour) => (
        <li key={colour}>
          <span
            title={colour}
            className={cn(
              'block size-3.5 rounded-full ring-1 ring-neutral-900/20 dark:ring-white/30',
              colourSwatchClass(colour),
            )}
          />
          <span className="sr-only">{colour}</span>
        </li>
      ))}
    </ul>
  )
}

export function FlowerTypeCard({ type }: { type: FlowerType }) {
  return (
    <Card
      hoverable
      className="group flex h-full flex-col overflow-hidden border-neutral-200 p-0 dark:border-neutral-800"
    >
      <Link
        to={`/guide/${type.id}`}
        aria-hidden="true"
        tabIndex={-1}
        className="block aspect-4/3 w-full overflow-hidden bg-neutral-100 dark:bg-neutral-800"
      >
        <FlowerTypeImage
          type={type}
          className="transition-transform duration-300 group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="font-display text-2xl leading-tight font-semibold text-neutral-900 dark:text-white">
            <Link
              to={`/guide/${type.id}`}
              className="transition-colors group-hover:text-rose-600 dark:group-hover:text-rose-400"
            >
              {type.name}
            </Link>
          </h3>
          {type.scientificName && (
            <p className="text-xs text-neutral-500 italic dark:text-neutral-400">
              {type.scientificName}
            </p>
          )}
        </div>
        <p className="flex-1 text-sm text-neutral-600 dark:text-neutral-400">
          {type.tagline}
        </p>
        <div className="flex items-center justify-between gap-2">
          <ColourDots colours={type.colours} />
          <span className="text-sm font-bold text-rose-600 dark:text-rose-400">
            {formatKsh(type.pricePerStemKsh)}
            <span className="font-normal text-neutral-500"> / stem</span>
          </span>
        </div>
      </div>
    </Card>
  )
}
