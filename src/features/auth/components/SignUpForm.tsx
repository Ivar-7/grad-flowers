import { useState, type FormEvent } from 'react'
import { Mail, User, UserPlus } from 'lucide-react'
import { useAuth } from '../state/useAuth'
import { useAuthRequest } from '../state/useAuthRequest'
import { SignUpSchema } from '../types/auth.schema'
import { AuthField, PasswordField } from './AuthFields'
import { GoogleAuthSection } from './GoogleAuthSection'
import { Button } from '@/shared/ui/Button'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'

interface SignUpFormProps {
  onSwitchToSignIn: () => void
  onSuccess?: () => void
}

export function SignUpForm({ onSwitchToSignIn, onSuccess }: SignUpFormProps) {
  const { register, loginWithGoogle } = useAuth()
  const request = useAuthRequest(onSuccess)
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void request.run('email', () =>
      register(
        SignUpSchema.parse({ displayName, email, password, confirmPassword }),
      ),
    )
  }

  return (
    <div className="w-full">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Create Graduate Account
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
          Reserve personalized bouquets, commemorative ribbons, and campus
          delivery
        </p>
      </div>

      {request.errorMessage && (
        <ErrorAlert message={request.errorMessage} className="mb-5" />
      )}

      <GoogleAuthSection
        label="Sign up with Google"
        pendingLabel="Connecting with Google..."
        isPending={request.isGooglePending}
        disabled={request.isPending}
        onClick={() => void request.run('google', loginWithGoogle)}
      />

      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthField
          id="signup-name"
          label="Full Name"
          icon={User}
          type="text"
          autoComplete="name"
          required
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="e.g. Jordan Miller"
        />

        <AuthField
          id="signup-email"
          label="Email Address"
          icon={Mail}
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="graduate@university.edu"
        />

        <PasswordField
          id="signup-password"
          label="Password (min 6 characters)"
          autoComplete="new-password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <PasswordField
          id="signup-confirm-password"
          label="Confirm Password"
          autoComplete="new-password"
          required
          minLength={6}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={request.isEmailPending}
          disabled={request.isGooglePending}
          className="w-full mt-2"
          leftIcon={<UserPlus className="h-4 w-4" />}
        >
          Create Graduate Account
        </Button>
      </form>

      <div className="mt-6 text-center text-xs text-neutral-500 dark:text-neutral-400">
        <span>Already have an account? </span>
        <button
          type="button"
          onClick={onSwitchToSignIn}
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
        >
          Sign in instead
        </button>
      </div>
    </div>
  )
}
