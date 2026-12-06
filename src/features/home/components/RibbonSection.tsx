import { useState } from 'react'
import { useCart } from '@/features/cart/state/useCart'
import { useSiteContent } from '@/features/content/state/useSiteContent'
import { Button } from '@/shared/ui/Button'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { cn } from '@/shared/utils/cn'
import { readableTextClass } from '@/shared/utils/color'

export function RibbonSection() {
  const { openQuickOrder } = useCart()
  const copy = useSiteContent('ribbons')
  const { ribbonColours } = useSiteContent('builder')
  const { stations } = useSiteContent('calendar')
  const [selectedName, setSelectedName] = useState(ribbonColours[0]?.name)
  const selected =
    ribbonColours.find((colour) => colour.name === selectedName) ??
    ribbonColours[0]
  if (!selected) return null

  const matchingCampuses = stations
    .filter((station) => station.schoolColors?.includes(selected.name))
    .map((station) => station.campus)

  return (
    <section className="bg-orange-50 py-16 sm:py-24 dark:bg-neutral-900">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-3xl lg:max-w-none">
          <img
            src={copy.image.url}
            alt={copy.image.alt}
            loading="lazy"
            decoding="async"
            className="aspect-square w-full bg-orange-100 object-cover dark:bg-neutral-800"
          />
          <div
            style={{ backgroundColor: selected.hex }}
            className={cn(
              'absolute -inset-x-6 bottom-1/4 -rotate-3 py-3.5 text-center text-sm font-semibold tracking-widest uppercase shadow-lg transition-colors duration-300',
              readableTextClass(selected.hex),
            )}
          >
            {selected.name} ribbon
          </div>
        </div>

        <div>
          <SectionHeading
            eyebrow={copy.eyebrow}
            title={copy.title}
            description={copy.description}
            descriptionClassName="max-w-xl"
          />

          <div
            role="group"
            aria-label="Ribbon colour"
            className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3"
          >
            {ribbonColours.map((ribbon) => {
              const isSelected = ribbon.name === selected.name
              return (
                <button
                  key={ribbon.name}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedName(ribbon.name)}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-neutral-900',
                    isSelected
                      ? 'border-neutral-900 bg-white text-neutral-900 dark:border-white dark:bg-neutral-800 dark:text-white'
                      : 'border-neutral-300 text-neutral-700 hover:border-neutral-500 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-neutral-500',
                  )}
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: ribbon.hex }}
                    className="size-5 shrink-0 rounded-full ring-1 ring-neutral-900/15 dark:ring-white/25"
                  />
                  {ribbon.name}
                </button>
              )
            })}
          </div>

          <p
            aria-live="polite"
            className="mt-5 min-h-10 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400"
          >
            {matchingCampuses.length > 0
              ? `${copy.matchedText} ${matchingCampuses.join(', ')}.`
              : copy.unmatchedText}
          </p>

          <Button
            size="lg"
            onClick={() => openQuickOrder({ schoolColor: selected.name })}
            className="mt-4 w-full rounded-xl px-7 py-3.5 font-semibold sm:w-auto"
          >
            {copy.cta}
          </Button>
        </div>
      </div>
    </section>
  )
}
