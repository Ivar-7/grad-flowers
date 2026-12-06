import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useAuth } from '@/features/auth/state/useAuth'
import { useReferral } from '@/shared/referral/useReferral'
import { logError } from '@/shared/errors/error-logger'
import { normalizeError } from '@/shared/errors/error-normalizer'
import { createOrder, saveSessionReceipt } from '../api/orders.api'
import type { Order } from '../types/checkout.types'
import { usePayheroCheckout } from './usePayheroCheckout'

/** The order fields a checkout surface decides; the hook adds the rest. */
type OrderDraft = Omit<
  Parameters<typeof createOrder>[0],
  'userId' | 'referrer' | 'paymentMethod'
>

interface SubmitOrderPaymentOptions {
  draft: OrderDraft
  phoneNumber: string
  describe: (orderId: string) => string
  failureMessage: string
  action: string
}

/**
 * Creates (or reuses) a pending order and starts its M-Pesa payment, then
 * calls `onPaid` once the payment is confirmed. Shared by the quick-order
 * modal and the multi-step checkout.
 */
export function useOrderPayment(onPaid: (orderId: string) => void) {
  const { user } = useAuth()
  const { referrer } = useReferral()
  const checkout = usePayheroCheckout()
  const [pendingOrder, setPendingOrder] = useState<Order | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const submitting = useRef(false)
  const pendingOrderRef = useRef<Order | null>(null)
  const pendingInput = useRef<string | null>(null)

  const { phase } = checkout
  const isBusy = isSubmitting || phase === 'initiating' || phase === 'awaiting'

  const handlePaid = useEffectEvent((order: Order) => {
    saveSessionReceipt({ ...order, status: 'confirmed' })
    onPaid(order.id)
  })

  useEffect(() => {
    if (phase === 'paid' && pendingOrderRef.current) {
      handlePaid(pendingOrderRef.current)
    }
  }, [phase])

  /** Forget the pending order so the next submit creates a fresh one. */
  const discardPendingOrder = () => {
    pendingOrderRef.current = null
    setPendingOrder(null)
  }

  const submit = async ({
    draft,
    phoneNumber,
    describe,
    failureMessage,
    action,
  }: SubmitOrderPaymentOptions) => {
    setSubmitError(null)
    if (submitting.current || isBusy) return

    submitting.current = true
    setIsSubmitting(true)
    try {
      const input = {
        ...draft,
        userId: user ? user.uid : null,
        referrer,
        paymentMethod: 'mpesa' as const,
      }
      const fingerprint = JSON.stringify(input)
      if (!pendingOrderRef.current || pendingInput.current !== fingerprint) {
        const created = await createOrder(input)
        pendingInput.current = fingerprint
        pendingOrderRef.current = created
        setPendingOrder(created)
      }

      const order = pendingOrderRef.current
      await checkout.start({
        amount: input.summary.total,
        phoneNumber,
        description: describe(order.id),
        orderId: order.id,
        userId: input.userId,
      })
    } catch (err) {
      const normalized = normalizeError(err, failureMessage)
      logError(normalized, { feature: 'checkout', action })
      setSubmitError(normalized.userMessage)
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
  }

  return {
    phase,
    isBusy,
    pendingOrder,
    errorMessage: submitError ?? checkout.errorMessage,
    submit,
    discardPendingOrder,
  }
}
