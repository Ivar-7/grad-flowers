import { useState, type FormEvent } from 'react'
import { Mail, LogIn } from 'lucide-react'
import { useAuth } from '../state/useAuth'
import { useAuthRequest } from '../state/useAuthRequest'
import { AuthCredentialsSchema } from '../types/auth.schema'
import { AuthField, PasswordField } from './AuthFields'
import { GoogleAuthSection } from './GoogleAuthSection'
import { Button } from '@/shared/ui/Button'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'

interface LoginFormProps {
  onSwitchToSignUp: () => void
  onSwitchToForgotPassword: () => void
  onSuccess?: () => void
}

export function LoginForm({
  onSwitchToSignUp,
  onSwitchToForgotPassword,
  onSuccess,
}: LoginFormProps) {
  const { login, loginWithGoogle } = useAuth()
  const request = useAuthRequest(onSuccess)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void request.run('email', () =>
      login(AuthCredentialsSchema.parse({ email, password })),
    )
  }

  return (
    <div className="w-full">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Welcome Back
        </h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
          Sign in to manage your commencement bouquets & ceremony orders
        </p>
      </div>

      {request.errorMessage && (
        <ErrorAlert message={request.errorMessage} className="mb-5" />
      )}

      <GoogleAuthSection
        label="Continue with Google"
        pendingLabel="Signing in with Google..."
        isPending={request.isGooglePending}
        disabled={request.isPending}
        onClick={() => void request.run('google', loginWithGoogle)}
      />

      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthField
          id="login-email"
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
          id="login-password"
          label="Password"
          labelAction={
            <button
              type="button"
              onClick={onSwitchToForgotPassword}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Forgot password?
            </button>
          }
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={request.isEmailPending}
          disabled={request.isGooglePending}
          className="w-full mt-2"
          leftIcon={<LogIn className="h-4 w-4" />}
        >
          Sign In
        </Button>
      </form>

      <div className="mt-6 text-center text-xs text-neutral-500 dark:text-neutral-400">
        <span>Do not have an account yet? </span>
        <button
          type="button"
          onClick={onSwitchToSignUp}
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
        >
          Create graduate account
        </button>
      </div>
    </div>
  )
}
