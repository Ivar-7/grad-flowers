import { useMemo } from 'react'
import { Candy, MapPin, QrCode, Sparkles, Truck, Zap } from 'lucide-react'
import { useCart } from '@/features/cart/state/useCart'
import {
  usePricing,
  useSiteContent,
} from '@/features/content/state/useSiteContent'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { FlowerFilter } from '../components/FlowerFilter'
import { FlowerGrid } from '../components/FlowerGrid'
import { SingleBouquetExamples } from '../components/SingleBouquetExamples'
import {
  countByTier,
  filterDesigns,
  filterProducts,
  listDesigns,
  priceBounds,
  TIER_LABELS,
} from '../state/catalogFilters'
import { useCatalog } from '../state/useCatalog'
import { useCatalogFilters } from '../state/useCatalogFilters'
import { useNavPageTitle } from '@/features/content/state/usePageTitle'

const HIGHLIGHT_ICONS = [Candy, QrCode, MapPin, Truck]

export function FlowersPage() {
  useNavPageTitle('bouquets')
  const { openQuickOrder } = useCart()
  const copy = useSiteContent('catalogPage')
  const { ranges } = usePricing()
  const catalog = useCatalog()
  const { filters, update, clear, activeCount } = useCatalogFilters()

  const allDesigns = useMemo(
    () => listDesigns(catalog.products, catalog.designs, ranges),
    [catalog.products, catalog.designs, ranges],
  )

  const results = useMemo(() => {
    const countFor = (tier: typeof filters.tier) => {
      const scoped = { ...filters, tier }
      return filters.view === 'bouquets'
        ? filterProducts(catalog.products, scoped, ranges).length
        : filterDesigns(allDesigns, scoped, ranges).length
    }
    return {
      flowers: filterProducts(catalog.products, filters, ranges),
      designs: filterDesigns(allDesigns, filters, ranges),
      tierCounts: countByTier(countFor),
    }
  }, [catalog.products, allDesigns, filters, ranges])

  const resultCount =
    filters.view === 'bouquets'
      ? results.flowers.length
      : results.designs.length
  const noun = filters.view === 'bouquets' ? 'bouquet' : 'design'
  let title = copy.title
  if (filters.tier !== 'all') {
    title = `${TIER_LABELS[filters.tier]} ${noun}s`
  } else if (filters.candy === 'with') {
    title = `Candy bouquet ${filters.view === 'designs' ? 'designs' : 'collection'}`
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <Badge variant="purple" className="mb-3 gap-1.5">
            <Sparkles
              className="h-3.5 w-3.5 text-amber-400"
              aria-hidden="true"
            />
            <span>{copy.badge}</span>
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-neutral-600 sm:text-base dark:text-neutral-400">
            {copy.description}
          </p>
        </div>

        <Button
          size="lg"
          variant="primary"
          onClick={() => openQuickOrder()}
          leftIcon={<Zap className="h-5 w-5" aria-hidden="true" />}
          className="shrink-0 bg-rose-600 text-white hover:bg-rose-700"
        >
          Order in 60 Seconds
        </Button>
      </div>

      {copy.highlights.length > 0 && (
        <ul className="mb-8 grid grid-cols-1 gap-3 rounded-2xl border border-rose-100 bg-rose-50/50 p-4 text-xs sm:grid-cols-2 sm:text-sm lg:grid-cols-4 dark:border-rose-950/60 dark:bg-rose-950/20">
          {copy.highlights.map((highlight, index) => {
            const Icon = HIGHLIGHT_ICONS[index % HIGHLIGHT_ICONS.length]!
            return (
              <li
                key={highlight}
                className="flex items-center gap-2 text-rose-900 dark:text-rose-200"
              >
                <Icon
                  className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                  aria-hidden="true"
                />
                <span>{highlight}</span>
              </li>
            )
          })}
        </ul>
      )}

      <FlowerFilter
        filters={filters}
        onChange={update}
        onClear={clear}
        activeCount={activeCount}
        tierCounts={results.tierCounts}
        bounds={priceBounds(catalog.products)}
      />

      {!catalog.isLoading && !catalog.error && (
        <p
          role="status"
          className="mb-4 text-sm text-neutral-600 dark:text-neutral-400"
        >
          {resultCount} {noun}
          {resultCount === 1 ? '' : 's'}
          {activeCount > 0 ? ' match your filters' : ''}
        </p>
      )}

      <FlowerGrid
        view={filters.view}
        flowers={results.flowers}
        designs={results.designs}
        isLoading={catalog.isLoading}
        error={catalog.error}
        hasActiveFilters={activeCount > 0}
        onRetry={catalog.retry}
        onClearFilters={clear}
      />
      {filters.tier === 'single' &&
        filters.candy !== 'with' &&
        filters.view === 'designs' && (
          <section aria-labelledby="single-examples" className="mt-10">
            <h2
              id="single-examples"
              className="mb-4 font-display text-2xl font-semibold"
            >
              Singles examples
            </h2>
            <SingleBouquetExamples />
          </section>
        )}
    </div>
  )
}
