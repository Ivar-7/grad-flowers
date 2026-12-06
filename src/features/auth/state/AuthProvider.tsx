import { useEffect, useState, useCallback, type ReactNode } from 'react'
import type { AuthUser } from '../types/auth.types'
import type {
  AuthCredentials,
  SignUpInput,
  ForgotPasswordInput,
} from '../types/auth.schema'
import {
  loginWithEmail,
  registerWithEmail,
  loginWithGoogle as apiLoginWithGoogle,
  requestPasswordReset,
  logoutUser,
  subscribeToAuthState,
} from '../api/auth.api'
import { AuthContext, type AuthContextValue } from './auth.context'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  // True only while the first session check runs. Signing in must not set it,
  // or the sign-in form is replaced by a spinner and loses its error message.
  const [isLoading, setIsLoading] = useState<boolean>(true)

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((authUser) => {
      setUser(authUser)
      setIsLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const login = useCallback(async (credentials: AuthCredentials) => {
    const authUser = await loginWithEmail(credentials)
    setUser(authUser)
    return authUser
  }, [])

  const register = useCallback(async (input: SignUpInput) => {
    const authUser = await registerWithEmail(input)
    setUser(authUser)
    return authUser
  }, [])

  const loginWithGoogle = useCallback(async () => {
    const authUser = await apiLoginWithGoogle()
    setUser(authUser)
    return authUser
  }, [])

  const sendPasswordReset = useCallback(async (input: ForgotPasswordInput) => {
    await requestPasswordReset(input)
  }, [])

  const logout = useCallback(async () => {
    await logoutUser()
    setUser(null)
  }, [])

  const value: AuthContextValue = {
    user,
    isLoading,
    isAuthenticated: Boolean(user),
    isStaffOrAdmin: user?.role === 'admin' || user?.role === 'staff',
    isAdmin: user?.role === 'admin',
    login,
    register,
    loginWithGoogle,
    sendPasswordReset,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
