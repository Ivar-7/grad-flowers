import type { ReactNode } from 'react'
import { ThemeProvider } from '@/shared/theme/ThemeProvider'
import { ReferralProvider } from '@/shared/referral/ReferralProvider'
import { AuthProvider } from '@/features/auth/state/AuthProvider'
import { ContentProvider } from '@/features/content/state/ContentProvider'
import { CatalogProvider } from '@/features/flowers/state/CatalogProvider'
import { CartProvider } from '@/features/cart/state/CartProvider'
import { ErrorBoundary } from '@/shared/errors/ErrorBoundary'

interface AppProvidersProps {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <ContentProvider>
          <CatalogProvider>
            <ReferralProvider>
              <AuthProvider>
                <CartProvider>{children}</CartProvider>
              </AuthProvider>
            </ReferralProvider>
          </CatalogProvider>
        </ContentProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}
