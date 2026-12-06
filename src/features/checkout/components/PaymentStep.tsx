import { useState, type FormEvent } from 'react'
import { Smartphone, Lock, ArrowLeft, ArrowRight } from 'lucide-react'
import type { PaymentDetails } from '../types/checkout.types'
import { PaymentDetailsSchema } from '../types/checkout.schema'
import { normalizeError } from '@/shared/errors/error-normalizer'
import { Button } from '@/shared/ui/Button'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'
import { TextField } from '@/shared/ui/Field'

interface PaymentStepProps {
  initialValues: PaymentDetails
  onBack: () => void
  onSubmit: (details: PaymentDetails) => void
}

export function PaymentStep({
  initialValues,
  onBack,
  onSubmit,
}: PaymentStepProps) {
  const [phoneNumber, setPhoneNumber] = useState(initialValues.phoneNumber)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    const parsed = PaymentDetailsSchema.safeParse({ phoneNumber })
    if (!parsed.success) {
      setErrorMessage(normalizeError(parsed.error).userMessage)
      return
    }
    onSubmit(parsed.data)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
          2. Pay with M-Pesa
        </h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
          You will receive an M-Pesa prompt on this number to approve the
          payment
        </p>
      </div>

      {errorMessage && <ErrorAlert message={errorMessage} />}

      <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40">
        <TextField
          id="mpesa-phone"
          label="M-Pesa Phone Number *"
          icon={Smartphone}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder="0712345678"
        />
      </div>

      <div className="flex items-center justify-between pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Back to Delivery
        </Button>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          Review Ceremony Order
        </Button>
      </div>

      <div className="flex items-center justify-center gap-1.5 text-xs text-neutral-400 dark:text-neutral-500">
        <Lock className="h-3.5 w-3.5" />
        <span>Secure M-Pesa payments powered by PayHero</span>
      </div>
    </form>
  )
}
