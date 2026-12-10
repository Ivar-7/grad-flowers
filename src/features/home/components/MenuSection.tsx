import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import {
  usePricing,
  useSiteContent,
} from '@/features/content/state/useSiteContent'
import {
  formatFlowerRange,
  getFlowerImageAlt,
} from '@/features/flowers/api/flower-catalog'
import {
  BouquetPhotoPreview,
  type BouquetPhotoPreviewProps,
} from '@/features/flowers/components/BouquetPhotoPreview'
import { SingleBouquetExamples } from '@/features/flowers/components/SingleBouquetExamples'
import {
  DEFAULT_FILTERS,
  filterDesigns,
  filterProducts,
  listDesigns,
  serializeFilters,
  TIER_LABELS,
  TIERS,
  type DesignListing,
} from '@/features/flowers/state/catalogFilters'
import { useCatalog } from '@/features/flowers/state/useCatalog'
import type { Flower } from '@/features/flowers/types/flower.types'
import { ErrorState } from '@/shared/errors/ErrorState'
import { formatKsh } from '@/shared/utils/currency'

const CATEGORIES = [...TIERS, 'candy'] as const
type Category = (typeof CATEGORIES)[number]

const CATEGORY_LABELS: Record<Category, string> = {
  ...TIER_LABELS,
  candy: 'Candy Bouquets',
}

function getProductPreview(flower: Flower): BouquetPhotoPreviewProps {
  return {
    title: flower.name,
    caption: formatFlowerRange(flower),
    imageUrl: flower.imageUrl,
    imageAlt: getFlowerImageAlt(flower),
    candy: flower.hasCandy,
    to: `/flowers/${flower.id}`,
  }
}

function getTierPreviews(
  product: Flower,
  designs: DesignListing[],
): BouquetPhotoPreviewProps[] {
  const uniquePhotos = new Map<string, BouquetPhotoPreviewProps>()
  for (const { design } of designs) {
    if (uniquePhotos.has(design.imageUrl)) continue
    uniquePhotos.set(design.imageUrl, {
      title: design.nickname,
      caption: formatKsh(design.price),
      imageUrl: design.imageUrl,
      imageAlt: design.imageAlt,
      to: `/flowers/${product.id}?design=${design.id}`,
    })
  }
  if (uniquePhotos.size === 0) {
    uniquePhotos.set(product.imageUrl, getProductPreview(product))
  }
  return [...uniquePhotos.values()].slice(0, 3)
}

export function MenuSection() {
  const menu = useSiteContent('menu')
  const { ranges } = usePricing()
  const { products, designs, error, retry } = useCatalog()
  const listings = listDesigns(products, designs, ranges)

  return (
    <section
      id="menu"
      aria-labelledby="menu-title"
      className="scroll-mt-20 bg-white py-8 dark:bg-neutral-950"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="max-w-2xl">
            <h2
              id="menu-title"
              className="font-display text-3xl leading-tight font-semibold tracking-tight text-neutral-900 sm:text-4xl dark:text-white"
            >
              {menu.title}
            </h2>
            <p className="mt-1.5 text-sm text-neutral-700 dark:text-neutral-300">
              {menu.description}
            </p>
          </div>
          <Link
            to="/flowers"
            className="inline-flex min-h-10 items-center gap-2 rounded-sm text-sm font-semibold text-rose-700 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none dark:text-rose-300"
          >
            {menu.linkLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <nav
          aria-label={menu.eyebrow}
          className="mt-3 flex flex-wrap gap-1.5 border-y border-orange-100 py-2 dark:border-neutral-800"
        >
          {CATEGORIES.map((category) => (
            <a
              key={category}
              href={`#menu-${category}`}
              className="inline-flex min-h-10 items-center rounded-full bg-orange-50 px-3 text-sm font-semibold text-orange-950 transition-colors hover:bg-orange-100 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none dark:bg-orange-950/50 dark:text-orange-100 dark:hover:bg-orange-950"
            >
              {category === 'candy' ? 'Candy' : CATEGORY_LABELS[category]}
            </a>
          ))}
        </nav>

        <div className="divide-y divide-orange-100 dark:divide-neutral-800">
          {CATEGORIES.map((category) => {
            const isCandy = category === 'candy'
            const filters = {
              ...DEFAULT_FILTERS,
              tier: isCandy ? 'all' : category,
              candy: isCandy ? 'with' : 'without',
              view: 'designs',
            } as const
            const group = filterProducts(products, filters, ranges)
            const product = group[0]
            if (!product) return null

            const matching = filterDesigns(listings, filters, ranges)
            const previews = isCandy
              ? group.map(getProductPreview)
              : getTierPreviews(product, matching)

            return (
              <section
                key={category}
                id={`menu-${category}`}
                aria-labelledby={`menu-heading-${category}`}
                className="grid scroll-mt-20 gap-4 py-6 md:grid-cols-12 md:gap-6 md:py-8"
              >
                <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-6 gap-y-3 md:col-span-3 md:flex-col md:justify-start md:gap-5">
                  <div>
                    <h3
                      id={`menu-heading-${category}`}
                      className="font-display text-2xl font-semibold text-neutral-900 dark:text-white"
                    >
                      {CATEGORY_LABELS[category]}
                    </h3>
                    <p className="mt-1 text-sm text-neutral-700 dark:text-neutral-300">
                      {isCandy
                        ? 'Mini, Classic and Premium with added sweets'
                        : product.whatsInIt}
                    </p>
                    {!isCandy && (
                      <p className="mt-1.5 text-sm font-bold text-rose-700 dark:text-rose-300">
                        {formatFlowerRange(product)}
                      </p>
                    )}
                  </div>
                  <Link
                    to={`/flowers?${serializeFilters(filters)}`}
                    className="inline-flex min-h-11 max-w-full shrink-0 items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-1 text-sm font-semibold text-rose-800 transition-colors hover:border-rose-500 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200 dark:hover:border-rose-400 dark:focus-visible:ring-offset-neutral-950"
                  >
                    View all {CATEGORY_LABELS[category]}
                    <ArrowRight
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                  </Link>
                </div>

                <div className="min-w-0 md:col-span-9">
                  {category === 'single' ? (
                    <SingleBouquetExamples />
                  ) : (
                    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                      {previews.map((preview) => (
                        <li key={preview.to ?? preview.imageUrl}>
                          <BouquetPhotoPreview {...preview} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            )
          })}
        </div>

        {error && (
          <ErrorState
            error={error}
            title="We couldn't load all bouquet designs"
            onRetry={retry}
            actionLabel="Try again"
          />
        )}
      </div>
    </section>
  )
}
