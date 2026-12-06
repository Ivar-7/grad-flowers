import { useState, type FormEvent } from 'react'
import { motion } from 'motion/react'
import { Mail, ArrowLeft, Send, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../state/useAuth'
import { useAuthRequest } from '../state/useAuthRequest'
import { ForgotPasswordSchema } from '../types/auth.schema'
import { AuthField } from './AuthFields'
import { Button } from '@/shared/ui/Button'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'

interface ForgotPasswordFormProps {
  onBackToSignIn: () => void
}

export function ForgotPasswordForm({
  onBackToSignIn,
}: ForgotPasswordFormProps) {
  const { sendPasswordReset } = useAuth()
  const request = useAuthRequest()
  const [email, setEmail] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void request.run('email', async () => {
      await sendPasswordReset(ForgotPasswordSchema.parse({ email }))
      setIsSuccess(true)
    })
  }

  if (isSuccess) {
    return (
      <div className="w-full text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 mb-4"
        >
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </motion.div>

        <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white mb-2">
          Reset Link Sent
        </h2>

        <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-sm mx-auto mb-6">
          We have sent a secure password reset link to{' '}
          <span className="font-semibold text-neutral-900 dark:text-white">
            {email}
          </span>
          . Please check your inbox (and spam folder) to choose a new password.
        </p>

        <div className="space-y-3">
          <Button
            variant="outline"
            size="md"
            onClick={onBackToSignIn}
            className="w-full"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Return to Sign In
          </Button>

          <button
            type="button"
            onClick={() => {
              setIsSuccess(false)
              request.clearError()
            }}
            className="text-xs text-neutral-500 dark:text-neutral-400 hover:underline cursor-pointer"
          >
            Did not receive the email? Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={onBackToSignIn}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white mb-4 transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to sign in</span>
      </button>

      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Reset Your Password
        </h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
          Enter your registered email address and we will send you a reset link
        </p>
      </div>

      {request.errorMessage && (
        <ErrorAlert message={request.errorMessage} className="mb-5" />
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthField
          id="reset-email"
          label="Email Address"
          icon={Mail}
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="graduate@university.edu"
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={request.isPending}
          className="w-full mt-2"
          leftIcon={<Send className="h-4 w-4" />}
        >
          Send Reset Instructions
        </Button>
      </form>
    </div>
  )
}
