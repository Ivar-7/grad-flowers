import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { useSiteContent } from '@/features/content/state/useSiteContent'
import { SectionHeading } from '@/shared/ui/SectionHeading'

const ONE_DAY = 86_400_000

export function JokeSection() {
  const { eyebrow, title, description, jokes } = useSiteContent('jokes')
  const [today] = useState(() => Math.floor(Date.now() / ONE_DAY))
  const [offset, setOffset] = useState(0)
  const index = (today + offset) % jokes.length
  const joke = jokes[index] ?? jokes[0]!

  return (
    <section className="overflow-hidden bg-white py-16 sm:py-24 dark:bg-neutral-950">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          className="lg:col-span-5"
        />

        <div className="lg:col-span-7">
          <button
            type="button"
            onClick={() => setOffset((current) => current + 1)}
            className="block w-full -rotate-1 cursor-pointer rounded-2xl bg-amber-100 p-7 text-left text-neutral-900 shadow-xl transition-transform duration-200 hover:rotate-0 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-4 focus-visible:outline-none sm:p-10 dark:bg-amber-200 dark:focus-visible:ring-offset-neutral-950"
          >
            <span aria-live="polite" className="block min-h-48 sm:min-h-44">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={joke.setup}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="block"
                >
                  <span className="block font-display text-2xl leading-snug font-semibold sm:text-3xl">
                    {joke.setup}
                  </span>
                  <span className="mt-4 block text-lg leading-relaxed text-neutral-800">
                    {joke.punchline}
                  </span>
                </motion.span>
              </AnimatePresence>
            </span>

            <span className="mt-6 flex items-center justify-between gap-4 border-t border-neutral-900/15 pt-4 text-sm font-semibold">
              <span className="text-neutral-600 tabular-nums">
                Card {index + 1} of {jokes.length}
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-700">
                Another one
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </span>
          </button>
        </div>
      </div>
    </section>
  )
}
