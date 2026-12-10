import { motion } from 'motion/react'
import { ArrowDown, Check } from 'lucide-react'
import { useCart } from '@/features/cart/state/useCart'
import { useSiteContent } from '@/features/content/state/useSiteContent'
import { Button } from '@/shared/ui/Button'

export function HeroSection() {
  const { openQuickOrder } = useCart()
  const hero = useSiteContent('hero')

  return (
    <section className="bg-orange-50 dark:bg-neutral-950">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid items-center gap-8 md:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="md:col-span-7 lg:pr-8"
          >
            <p className="flex items-center gap-3 text-sm font-semibold tracking-widest text-rose-700 uppercase dark:text-rose-400">
              <span aria-hidden="true" className="h-px w-8 bg-current" />
              {hero.eyebrow}
            </p>

            <h1 className="mt-3 font-display text-4xl leading-none font-semibold tracking-tight text-balance text-neutral-900 sm:text-5xl lg:text-6xl dark:text-white">
              {hero.headlineLead}{' '}
              <em className="block text-rose-600 dark:text-rose-400">
                {hero.headlineEmphasis}
              </em>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-neutral-700 sm:text-lg dark:text-neutral-300">
              {hero.body}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#menu"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-700 bg-rose-700 px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-rose-800 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-neutral-950"
              >
                {hero.secondaryCta}
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <Button
                variant="outline"
                onClick={() => openQuickOrder()}
                className="rounded-xl px-5 py-3 text-base font-semibold"
              >
                {hero.primaryCta}
              </Button>
            </div>

            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-neutral-600 dark:text-neutral-400">
              {hero.promises.map((promise) => (
                <li key={promise} className="flex items-center gap-2">
                  <Check
                    className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  {promise}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
            className="hidden gap-3 md:col-span-5 md:flex md:items-center"
          >
            <img
              src={hero.mainImage.url}
              alt={hero.mainImage.alt}
              fetchPriority="high"
              className="aspect-4/3 min-w-0 flex-1 rounded-2xl bg-orange-100 object-cover dark:bg-neutral-900"
            />
            {hero.thumbnails.length > 0 && (
              <div className="grid w-1/5 shrink-0 gap-2">
                {hero.thumbnails.map((thumb) => (
                  <img
                    key={thumb.url}
                    src={thumb.url}
                    alt={thumb.alt}
                    decoding="async"
                    className="aspect-square w-full rounded-xl bg-orange-100 object-cover dark:bg-neutral-900"
                  />
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
