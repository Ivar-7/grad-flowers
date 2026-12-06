import { formatKsh } from '@/shared/utils/currency'
import type { PriceBreakdown } from '../state/builderPricing'

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-sm">
      <dt className="text-neutral-600 dark:text-neutral-400">{label}</dt>
      <dd className="font-medium whitespace-nowrap text-neutral-900 tabular-nums dark:text-white">
        {value}
      </dd>
    </div>
  )
}

export function PriceSummary({
  breakdown,
  quantity,
}: {
  breakdown: PriceBreakdown
  quantity: number
}) {
  return (
    <dl className="space-y-2 rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
      {breakdown.lines.map(({ line, type, subtotal }) => (
        <Row
          key={line.id}
          label={`${line.quantity} × ${type.name}`}
          value={formatKsh(subtotal)}
        />
      ))}
      {breakdown.lines.length > 0 && (
        <Row label="Arranging" value={formatKsh(breakdown.arrangementFee)} />
      )}
      {breakdown.wrap && (
        <Row
          label={breakdown.wrap.name}
          value={
            breakdown.wrap.priceKsh === 0
              ? 'Included'
              : formatKsh(breakdown.wrap.priceKsh)
          }
        />
      )}
      {breakdown.extras.map((option) => (
        <Row
          key={option.id}
          label={option.name}
          value={formatKsh(option.priceKsh)}
        />
      ))}

      <div className="border-t border-neutral-200 pt-3 dark:border-neutral-800">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="font-semibold text-neutral-900 dark:text-white">
            {quantity > 1 ? `${quantity} bouquets` : 'Total'}
          </dt>
          <dd
            aria-live="polite"
            className="font-display text-3xl font-semibold text-rose-600 tabular-nums dark:text-rose-400"
          >
            {formatKsh(breakdown.unitPrice * quantity)}
          </dd>
        </div>
        {quantity > 1 && (
          <p className="mt-1 text-right text-xs text-neutral-500 dark:text-neutral-400">
            {formatKsh(breakdown.unitPrice)} each
          </p>
        )}
      </div>
    </dl>
  )
}
