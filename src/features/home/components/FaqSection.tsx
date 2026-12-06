import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Plus } from 'lucide-react'
import { useSiteContent } from '@/features/content/state/useSiteContent'
import { cn } from '@/shared/utils/cn'
import { SectionHeading } from '@/shared/ui/SectionHeading'

export function FaqSection() {
  const { eyebrow, title, items } = useSiteContent('faq')
  const [openId, setOpenId] = useState<string | null>('0')

  return (
    <section className="bg-neutral-50 py-16 sm:py-24 dark:bg-neutral-900">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          className="lg:col-span-4"
        />

        <div className="border-t border-neutral-300 lg:col-span-8 dark:border-neutral-700">
          {items.map((faq, position) => {
            const id = String(position)
            const isOpen = openId === id
            return (
              <div
                key={faq.question}
                className="border-b border-neutral-300 dark:border-neutral-700"
              >
                <h3>
                  <button
                    type="button"
                    id={`faq-${id}-button`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-${id}-panel`}
                    onClick={() => setOpenId(isOpen ? null : id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left text-lg font-semibold text-neutral-900 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none dark:text-white"
                  >
                    {faq.question}
                    <Plus
                      aria-hidden="true"
                      className={cn(
                        'h-5 w-5 shrink-0 text-rose-600 transition-transform duration-200 dark:text-rose-400',
                        isOpen && 'rotate-45',
                      )}
                    />
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-${id}-panel`}
                      role="region"
                      aria-labelledby={`faq-${id}-button`}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-6 leading-relaxed text-neutral-600 dark:text-neutral-400">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
