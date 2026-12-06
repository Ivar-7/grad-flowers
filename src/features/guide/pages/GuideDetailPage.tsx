import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Droplets, Sparkles } from 'lucide-react'
import { useBrand } from '@/features/content/state/useSiteContent'
import { SITE_CONFIG } from '@/shared/config/site.config'
import { ErrorState } from '@/shared/errors/ErrorState'
import { LoadingState } from '@/shared/ui/LoadingState'
import { NotFoundPage } from '@/shared/ui/NotFoundPage'
import { formatKsh } from '@/shared/utils/currency'
import { ColourDots, FlowerTypeImage } from '../components/FlowerTypeCard'
import { useFlowerTypes } from '../state/useFlowerTypes'
import { FRAGRANCE_LABELS } from '../types/guide.schema'

function Fact({ label, value }: { label: string; value: string }) {
  if (!value) return null
  return (
    <div>
      <dt className="text-xs font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
        {label}
      </dt>
      <dd className="mt-1 text-neutral-900 dark:text-white">{value}</dd>
    </div>
  )
}

export function GuideDetailPage() {
  const { id } = useParams()
  const { items, isLoading, error, retry } = useFlowerTypes()
  const brand = useBrand()
  const type = items.find((item) => item.id === id)
  const name = type?.name

  useEffect(() => {
    if (!name) return
    document.title = `${name}: flower guide | ${brand.name}`
    return () => {
      document.title = SITE_CONFIG.siteTitle
    }
  }, [name, brand.name])

  if (isLoading) return <LoadingState message="Opening the flower guide..." />
  if (error)
    return (
      <ErrorState
        error={error}
        title="Could not load this flower"
        onRetry={retry}
        actionLabel="Try again"
      />
    )
  if (!type) return <NotFoundPage />

  const related = items
    .filter(
      (other) =>
        other.id !== type.id &&
        other.colours.some((colour) => type.colours.includes(colour)),
    )
    .slice(0, 3)

  return (
    <article className="mx-auto w-full max-w-5xl space-y-10 px-4 py-8 sm:px-6 sm:py-12">
      <Link
        to="/guide"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 underline underline-offset-4 dark:text-rose-400"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All flowers
      </Link>

      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="aspect-square w-full overflow-hidden rounded-3xl bg-neutral-100 shadow-xl dark:bg-neutral-800">
          <FlowerTypeImage type={type} />
        </div>

        <div className="space-y-5">
          <header>
            <h1 className="font-display text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
              {type.name}
            </h1>
            {type.scientificName && (
              <p className="mt-1 text-neutral-500 italic dark:text-neutral-400">
                {type.scientificName}
              </p>
            )}
            <p className="mt-3 text-lg text-neutral-700 dark:text-neutral-300">
              {type.tagline}
            </p>
          </header>

          <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">
            {type.description}
          </p>

          <p className="flex items-center gap-2 text-sm font-semibold text-rose-700 dark:text-rose-400">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Means: {type.meaning}
          </p>

          <div className="flex items-center gap-3">
            <ColourDots colours={type.colours} />
            <span className="text-sm text-neutral-600 dark:text-neutral-400">
              {type.colours.join(', ')}
            </span>
          </div>

          <p className="text-lg font-bold text-rose-600 dark:text-rose-400">
            {formatKsh(type.pricePerStemKsh)}
            <span className="text-sm font-normal text-neutral-500">
              {' '}
              per stem in a custom bouquet
            </span>
          </p>

          {type.inStock ? (
            <Link
              to={`/build?add=${type.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-600/20 transition-colors hover:bg-rose-700 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-neutral-950"
            >
              Add to a custom bouquet
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">
              Out of stock right now. Check back soon.
            </p>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-6 rounded-2xl border border-neutral-200 p-6 sm:grid-cols-4 dark:border-neutral-800">
        <Fact label="Fragrance" value={FRAGRANCE_LABELS[type.fragrance]} />
        <Fact label="Vase life" value={type.vaseLife} />
        <Fact label="Season" value={type.season} />
        <Fact label="Great for" value={type.occasions.join(', ')} />
      </dl>

      {type.careTips.length > 0 && (
        <section aria-labelledby="care-heading" className="space-y-3">
          <h2
            id="care-heading"
            className="flex items-center gap-2 font-display text-2xl font-semibold"
          >
            <Droplets className="h-5 w-5 text-sky-600" aria-hidden="true" />
            Keeping them fresh
          </h2>
          <ul className="list-inside list-disc space-y-2 text-neutral-700 dark:text-neutral-300">
            {type.careTips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="space-y-3">
          <h2
            id="related-heading"
            className="font-display text-2xl font-semibold"
          >
            Also in these colours
          </h2>
          <ul className="flex flex-wrap gap-3">
            {related.map((other) => (
              <li key={other.id}>
                <Link
                  to={`/guide/${other.id}`}
                  className="inline-flex rounded-full border border-neutral-300 px-4 py-1.5 text-sm font-medium text-neutral-800 transition-colors hover:border-rose-600 hover:text-rose-700 dark:border-neutral-700 dark:text-neutral-200 dark:hover:border-rose-400 dark:hover:text-rose-400"
                >
                  {other.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}
