import { CartContext, type CartContextValue } from './cart.context'
import { useRequiredContext } from '@/shared/hooks/useRequiredContext'

export function useCart(): CartContextValue {
  return useRequiredContext(CartContext, 'useCart', 'CartProvider')
}
