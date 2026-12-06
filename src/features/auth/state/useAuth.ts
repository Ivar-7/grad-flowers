import { AuthContext, type AuthContextValue } from './auth.context'
import { useRequiredContext } from '@/shared/hooks/useRequiredContext'

export function useAuth(): AuthContextValue {
  return useRequiredContext(AuthContext, 'useAuth', 'AuthProvider')
}
