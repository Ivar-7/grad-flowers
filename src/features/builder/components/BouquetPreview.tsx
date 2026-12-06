import { AnimatePresence, motion } from 'motion/react'
import { Flower2 } from 'lucide-react'
import { colourSwatchClass } from '@/features/guide/components/colourSwatch'
import { cn } from '@/shared/utils/cn'
import { readableTextClass } from '@/shared/utils/color'
import type { PriceBreakdown } from '../state/builderPricing'

/** Roughly the angle between neighbouring seeds on a sunflower head, which packs blooms evenly. */
const GOLDEN_ANGLE = 137.508 * (Math.PI / 180)

interface Bloom {
  key: string
  swatch: string
}

/** One bloom per stem, mixing flowers instead of grouping them. */
function listBlooms(breakdown: PriceBreakdown): Bloom[] {
  const queues = breakdown.lines.map(({ line, type }) => ({
    swatch: colourSwatchClass(line.colour || type.colours[0] || ''),
    id: type.id,
    left: line.quantity,
  }))
  const blooms: Bloom[] = []
  let position = 0
  while (queues.some((queue) => queue.left > 0)) {
    for (const queue of queues) {
      if (queue.left === 0) continue
      queue.left -= 1
      blooms.push({ key: `${queue.id}-${position}`, swatch: queue.swatch })
      position += 1
    }
  }
  return blooms
}

interface BouquetPreviewProps {
  breakdown: PriceBreakdown
  ribbon?: { name: string; hex: string }
}

export function BouquetPreview({ breakdown, ribbon }: BouquetPreviewProps) {
  const blooms = listBlooms(breakdown)
  const count = blooms.length
  // Shrink and tighten the blooms as the bouquet grows so it always fits.
  const size = Math.min(24, 46 / (0.75 * Math.sqrt(Math.max(count, 1)) + 0.5))
  const spread = size * 0.75

  return (
    <div className="space-y-3">
      <div
        role="img"
        aria-label={`Preview of your bouquet with ${count} stem${count === 1 ? '' : 's'}`}
        className="relative aspect-square w-full overflow-hidden rounded-3xl bg-linear-to-br from-orange-50 to-rose-100 shadow-inner dark:from-neutral-800 dark:to-neutral-900"
      >
        {count === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-neutral-500 dark:text-neutral-400">
            <Flower2 className="size-12" aria-hidden="true" />
            <p className="text-sm">Add flowers to see your bouquet</p>
          </div>
        )}
        <AnimatePresence>
          {blooms.map((bloom, index) => {
            const radius = spread * Math.sqrt(index)
            return (
              <motion.span
                key={bloom.key}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ duration: 0.2 }}
                style={{
                  left: `${50 + radius * Math.cos(index * GOLDEN_ANGLE)}%`,
                  top: `${50 + radius * Math.sin(index * GOLDEN_ANGLE)}%`,
                  width: `${size}%`,
                  height: `${size}%`,
                }}
                className={cn(
                  'absolute -translate-x-1/2 -translate-y-1/2 rounded-full shadow-sm ring-2 ring-white/70 transition-all duration-300 dark:ring-neutral-900/60',
                  bloom.swatch,
                )}
              />
            )
          })}
        </AnimatePresence>
        {ribbon && count > 0 && (
          <span
            style={{ backgroundColor: ribbon.hex }}
            className={cn(
              'absolute inset-x-0 bottom-6 -rotate-3 py-1.5 text-center text-xs font-semibold tracking-widest uppercase shadow-md',
              readableTextClass(ribbon.hex),
            )}
          >
            {ribbon.name}
          </span>
        )}
      </div>
      {(breakdown.wrap || breakdown.extras.length > 0) && (
        <ul className="flex flex-wrap gap-2">
          {[breakdown.wrap, ...breakdown.extras].map(
            (option) =>
              option && (
                <li
                  key={option.id}
                  className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
                >
                  {option.name}
                </li>
              ),
          )}
        </ul>
      )}
    </div>
  )
}
