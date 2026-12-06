import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useSiteContent } from '@/features/content/state/useSiteContent'
import { ErrorState } from '@/shared/errors/ErrorState'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { FlowerTypeCard } from '../components/FlowerTypeCard'
import { GuideFilterBar } from '../components/GuideFilterBar'
import { collectValues, filterFlowerTypes } from '../state/guideFilters'
import { useFlowerTypes } from '../state/useFlowerTypes'
import { useGuideFilters } from '../state/useGuideFilters'
import { useNavPageTitle } from '@/features/content/state/usePageTitle'

export function GuidePage() {
  useNavPageTitle('guide')
  const copy = useSiteContent('guide')
  const { items, isLoading, error, retry } = useFlowerTypes()
  const { filters, update, clear, activeCount } = useGuideFilters()

  const results = useMemo(
    () => filterFlowerTypes(items, filters),
    [items, filters],
  )

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHeading
          as="h1"
          eyebrow={copy.eyebrow}
          title={copy.title}
          description={copy.description}
          descriptionClassName="max-w-2xl"
        />
        <Link
          to="/build"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-600/20 transition-colors hover:bg-rose-700 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-neutral-950"
        >
          Build your own bouquet
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {isLoading && <LoadingState message="Opening the flower guide..." />}

      {!isLoading && error && (
        <ErrorState
          error={error}
          title="Could not load the flower guide"
          onRetry={retry}
          actionLabel="Try again"
        />
      )}

      {!isLoading && !error && (
        <>
          <GuideFilterBar
            filters={filters}
            onChange={update}
            onClear={clear}
            activeCount={activeCount}
            colours={collectValues(items, 'colours')}
            occasions={collectValues(items, 'occasions')}
          />

          <p
            role="status"
            className="mb-4 text-sm text-neutral-600 dark:text-neutral-400"
          >
            {results.length} flower{results.length === 1 ? '' : 's'}
            {activeCount > 0 ? ' match your filters' : ''}
          </p>

          {results.length === 0 ? (
            <EmptyState
              title="No flowers match your search"
              description={
                items.length === 0
                  ? 'The guide is being written. Check back soon.'
                  : 'Try removing a filter or searching for something broader.'
              }
              action={
                activeCount > 0 ? (
                  <Button variant="outline" size="sm" onClick={clear}>
                    Clear all filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((type) => (
                <FlowerTypeCard key={type.id} type={type} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
