import { useContext, type Context } from 'react'
import { AppError } from '@/shared/errors/app-error'

/**
 * Reads a context that must be supplied by a provider, throwing a normalized
 * error when the provider is missing.
 */
export function useRequiredContext<T>(
  context: Context<T | null>,
  hookName: string,
  providerName: string,
): T {
  const value = useContext(context)
  if (!value) {
    throw new AppError({
      code: `${providerName.toUpperCase()}_CONTEXT_MISSING`,
      userMessage: 'This part of the app is temporarily unavailable.',
      technicalMessage: `${hookName} must be used within a ${providerName}`,
      statusCode: 500,
      severity: 'fatal',
    })
  }
  return value
}
