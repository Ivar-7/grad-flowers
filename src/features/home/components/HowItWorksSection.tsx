import { QrCode } from 'lucide-react'
import { useSiteContent } from '@/features/content/state/useSiteContent'
import type { Flower } from '@/features/flowers/types/flower.types'
import { formatKsh } from '@/shared/utils/currency'
import { SectionHeading } from '@/shared/ui/SectionHeading'

interface CandyUpgrade {
  id: string
  from: string
  to: string
  contents: string
  extra: number
}

function getCandyUpgrades(flowers: Flower[]): CandyUpgrade[] {
  return flowers.flatMap((flower) => {
    const target = flowers.find(
      (candidate) => candidate.id === flower.candyUpgradeTargetId,
    )
    if (!target) return []
    return [
      {
        id: flower.id,
        from: flower.name,
        to: target.name,
        contents: target.whatsInIt,
        extra: flower.candyUpgradePriceDiff ?? target.price - flower.price,
      },
    ]
  })
}

interface HowItWorksSectionProps {
  flowers: Flower[]
}

export function HowItWorksSection({ flowers }: HowItWorksSectionProps) {
  const copy = useSiteContent('howItWorks')
  const candyUpgrades = getCandyUpgrades(flowers)
  const qrBouquets = flowers
    .filter((flower) => flower.includesQrCard)
    .map((flower) => flower.name)

  return (
    <section className="bg-emerald-950 py-16 text-emerald-50 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={copy.eyebrow}
          title={copy.title}
          tone="dark"
          className="max-w-3xl"
        />

        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {copy.steps.map((step, index) => (
            <li
              key={step.title}
              className="border-t border-emerald-800 pt-6 md:pr-6"
            >
              <span
                aria-hidden="true"
                className="font-display text-6xl leading-none font-medium text-amber-300"
              >
                {index + 1}
              </span>
              <h3 className="mt-4 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-emerald-100/80">
                {step.body}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-6 lg:grid-cols-2 lg:gap-8">
          <article className="flex flex-col gap-8 rounded-3xl bg-emerald-900 p-7 sm:flex-row sm:items-center sm:p-10">
            <div
              aria-hidden="true"
              className="flex w-36 shrink-0 -rotate-3 flex-col items-center gap-2 rounded-xl bg-orange-50 px-4 py-5 text-neutral-900 shadow-xl"
            >
              <QrCode className="size-20" strokeWidth={1.5} />
              <span className="font-display text-sm font-medium italic">
                Scan to play
              </span>
            </div>
            <div>
              <h3 className="font-display text-3xl leading-tight font-semibold">
                {copy.qrTitle}
              </h3>
              <p className="mt-3 leading-relaxed text-emerald-100/80">
                {copy.qrBody}
              </p>
              {qrBouquets.length > 0 && (
                <p className="mt-4 text-sm font-medium text-amber-200">
                  Comes with {qrBouquets.join(', ')}.
                </p>
              )}
            </div>
          </article>

          <article className="rounded-3xl bg-emerald-900 p-7 sm:p-10">
            <h3 className="font-display text-3xl leading-tight font-semibold">
              {copy.candyTitle}
            </h3>
            <p className="mt-3 leading-relaxed text-emerald-100/80">
              {copy.candyBody}
            </p>
            {candyUpgrades.length > 0 && (
              <ul className="mt-6 divide-y divide-emerald-800 border-y border-emerald-800">
                {candyUpgrades.map((upgrade) => (
                  <li
                    key={upgrade.id}
                    className="flex items-baseline justify-between gap-4 py-3"
                  >
                    <span>
                      <span className="block font-display text-lg font-medium">
                        {upgrade.from} → {upgrade.to}
                      </span>
                      <span className="block text-sm text-emerald-100/70">
                        {upgrade.contents}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-semibold whitespace-nowrap text-amber-200 tabular-nums">
                      +{formatKsh(upgrade.extra)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </article>
        </div>
      </div>
    </section>
  )
}
