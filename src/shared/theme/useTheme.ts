import { ThemeContext } from './theme.context'
import type { ThemeContextValue } from './theme.types'
import { useRequiredContext } from '@/shared/hooks/useRequiredContext'

export function useTheme(): ThemeContextValue {
  return useRequiredContext(ThemeContext, 'useTheme', 'ThemeProvider')
}
