import { cn } from '@/shared/utils/cn'
import {
  BOUQUET_EXAMPLES,
  isExamplePhoto,
  SWEETS_EXAMPLE_URL,
} from '../api/bouquet-photos'

interface BouquetPhotoProps {
  src: string
  alt: string
  candy?: boolean
  className?: string
}

export function BouquetPhoto({
  src,
  alt,
  candy,
  className,
}: BouquetPhotoProps) {
  const isSingle =
    src === BOUQUET_EXAMPLES.singlePink.imageUrl ||
    src === BOUQUET_EXAMPLES.singleRed.imageUrl

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-neutral-100 dark:bg-neutral-800',
        isSingle && 'bg-rose-50 dark:bg-rose-950',
        className,
      )}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={cn(
          'h-full w-full',
          isSingle ? 'object-contain' : 'object-cover',
        )}
      />
      {isExamplePhoto(src) && (
        <span className="absolute bottom-2 left-2 z-10 rounded-md bg-neutral-950/90 px-1.5 py-0.5 text-xs font-semibold text-white">
          AI example
        </span>
      )}
      {candy && (
        <img
          src={SWEETS_EXAMPLE_URL}
          alt="Example of the included chocolates and sweets"
          loading="lazy"
          decoding="async"
          className="absolute right-2 bottom-2 z-10 aspect-square w-1/4 max-w-16 rounded-lg border-2 border-white bg-orange-50 object-cover"
        />
      )}
    </div>
  )
}
