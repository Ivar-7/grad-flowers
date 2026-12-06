import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useSiteContent } from '@/features/content/state/useSiteContent'
import { SectionHeading } from '@/shared/ui/SectionHeading'

/** Home page invitation to the bouquet builder. */
export function BuilderPromoSection() {
  const promo = useSiteContent('builderPromo')

  return (
    <section
      id="custom-bouquet"
      className="scroll-mt-20 bg-orange-50 py-16 sm:py-24 dark:bg-neutral-900"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div>
          <SectionHeading
            eyebrow={promo.eyebrow}
            title={promo.title}
            description={promo.description}
            descriptionClassName="max-w-xl"
          />
          <Link
            to="/build"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-rose-600/20 transition-colors hover:bg-rose-700 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-neutral-900"
          >
            {promo.cta}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
        <img
          src={promo.image.url}
          alt={promo.image.alt}
          loading="lazy"
          decoding="async"
          className="aspect-4/3 w-full rounded-3xl bg-orange-100 object-cover shadow-xl dark:bg-neutral-800"
        />
      </div>
    </section>
  )
}
