import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useSiteContent } from '@/features/content/state/useSiteContent'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { useFlowerTypes } from '../state/useFlowerTypes'
import { FlowerTypeCard } from './FlowerTypeCard'

const TEASER_COUNT = 3

/** Home page preview of the flower guide. Renders nothing until there is something to show. */
export function GuideTeaser() {
  const copy = useSiteContent('guide')
  const { items } = useFlowerTypes()
  if (items.length === 0) return null

  return (
    <section className="bg-white py-16 sm:py-24 dark:bg-neutral-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 sm:mb-14 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow={copy.eyebrow}
            title={copy.title}
            description={copy.description}
            className="max-w-2xl"
          />
          <Link
            to="/guide"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-rose-600 dark:text-white dark:decoration-neutral-700 dark:hover:decoration-rose-400"
          >
            Explore every flower
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {items.slice(0, TEASER_COUNT).map((type) => (
            <FlowerTypeCard key={type.id} type={type} />
          ))}
        </div>
      </div>
    </section>
  )
}
