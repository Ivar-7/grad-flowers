import { useId, useState } from 'react'
import { CheckCircle2, Tag } from 'lucide-react'
import { Button } from '@/shared/ui/Button'
import { TextInput } from '@/shared/ui/Field'
import { cn } from '@/shared/utils/cn'
import { validateReferralCode } from './referral.api'
import { useReferral } from './useReferral'

type ReferralStatus = 'idle' | 'checking' | 'valid' | 'invalid'

interface ReferralCodeBoxProps {
  className?: string
}

/** Lets a buyer enter and verify an agent/seller referral code. */
export function ReferralCodeBox({ className }: ReferralCodeBoxProps) {
  const inputId = useId()
  const { referrer, setReferrer, clearReferrer } = useReferral()
  const [input, setInput] = useState(referrer ?? '')
  const [status, setStatus] = useState<ReferralStatus>(
    referrer ? 'valid' : 'idle',
  )

  const handleApply = async () => {
    if (!input.trim()) {
      clearReferrer()
      setStatus('idle')
      return
    }
    setStatus('checking')
    const result = await validateReferralCode(input)
    if (result.valid && result.code) {
      setReferrer(result.code)
      setInput(result.code)
      setStatus('valid')
    } else {
      clearReferrer()
      setStatus('invalid')
    }
  }

  return (
    <div
      className={cn(
        'space-y-2 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-neutral-800 dark:bg-neutral-900/50',
        className,
      )}
    >
      <label
        htmlFor={inputId}
        className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
      >
        Agent or Referral Code (Optional — e.g. PETTI)
      </label>
      <div className="flex gap-2">
        <TextInput
          id={inputId}
          icon={Tag}
          wrapperClassName="flex-1"
          value={input}
          onChange={(event) => {
            setInput(event.target.value)
            setStatus('idle')
          }}
          placeholder="Enter seller code (e.g. PETTI)"
          className="font-mono uppercase placeholder:font-sans placeholder:normal-case"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          isLoading={status === 'checking'}
          onClick={handleApply}
        >
          Apply Code
        </Button>
      </div>
      {status === 'valid' && referrer && (
        <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Code @{referrer.toUpperCase()} verified and applied.</span>
        </p>
      )}
      {status === 'invalid' && (
        <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
          Code not found — double-check the spelling with your agent, or leave
          blank to continue.
        </p>
      )}
    </div>
  )
}
