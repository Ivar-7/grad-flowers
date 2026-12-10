import { Link } from 'react-router-dom'
import { BouquetPhoto } from './BouquetPhoto'

export interface BouquetPhotoPreviewProps {
  title: string
  caption?: string
  imageUrl: string
  imageAlt: string
  to?: string
  candy?: boolean
}

export function BouquetPhotoPreview({
  title,
  caption,
  imageUrl,
  imageAlt,
  to,
  candy,
}: BouquetPhotoPreviewProps) {
  const photo = (
    <figure className="h-full">
      <BouquetPhoto
        src={imageUrl}
        alt={imageAlt}
        candy={candy}
        className="aspect-square rounded-xl"
      />
      <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-sm">
        <span className="font-semibold text-neutral-900 dark:text-neutral-100">
          {title}
        </span>
        {caption && (
          <span className="text-rose-700 dark:text-rose-300">{caption}</span>
        )}
      </figcaption>
    </figure>
  )

  return to ? (
    <Link
      to={to}
      className="block h-full rounded-xl underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-4 focus-visible:outline-none dark:focus-visible:ring-offset-neutral-950"
    >
      {photo}
    </Link>
  ) : (
    photo
  )
}
