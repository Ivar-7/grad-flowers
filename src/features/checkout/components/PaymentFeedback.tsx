import { Smartphone } from 'lucide-react'
import { formatKsh } from '@/shared/utils/currency'

interface PendingOrderLinkProps {
  label: string
  onOpen: () => void
}

export function PendingOrderLink({ label, onOpen }: PendingOrderLinkProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="shrink-0 cursor-pointer font-bold underline"
    >
      {label} →
    </button>
  )
}

interface PaymentAwaitingBannerProps {
  phoneNumber: string
  amount: number
  /** Shown only once an order exists to open. */
  onOpenOrder?: () => void
}

export function PaymentAwaitingBanner({
  phoneNumber,
  amount,
  onOpenOrder,
}: PaymentAwaitingBannerProps) {
  return (
    <div
      role="status"
      className="flex items-center justify-between gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-300"
    >
      <div className="flex items-center gap-2">
        <Smartphone className="h-4 w-4 shrink-0 animate-bounce" />
        <span>
          M-Pesa prompt sent! Enter your PIN on <strong>{phoneNumber}</strong>{' '}
          to pay <strong>{formatKsh(amount)}</strong>.
        </span>
      </div>
      {onOpenOrder && (
        <PendingOrderLink label="Open Pass" onOpen={onOpenOrder} />
      )}
    </div>
  )
}
