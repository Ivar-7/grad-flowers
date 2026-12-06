import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react'
import {
  MAX_ITEM_QUANTITY,
  type CartItem,
  type CartSummary,
  type QuickOrderOptions,
} from '../types/cart.types'
import { CartItemListSchema } from '../types/cart.schema'
import { CartContext, type CartContextValue } from './cart.context'
import type { NewCartItem } from './designCartItem'

const CART_STORAGE_KEY = 'grad_flowers_cart_v2'

interface CartProviderProps {
  children: ReactNode
}

/** Two items are the same line when everything the buyer chose matches. */
function isSameLine(item: CartItem, candidate: NewCartItem): boolean {
  return (
    item.flowerId === candidate.flowerId &&
    item.designId === candidate.designId &&
    JSON.stringify(item.custom) === JSON.stringify(candidate.custom) &&
    item.unitPrice === candidate.unitPrice &&
    item.graduandTag === candidate.graduandTag &&
    item.ribbonColor === candidate.ribbonColor &&
    (item.cardMessage ?? '') === (candidate.cardMessage ?? '') &&
    (item.qrMessageId ?? '') === (candidate.qrMessageId ?? '')
  )
}

function withQuantity(item: CartItem, quantity: number): CartItem {
  return { ...item, quantity, totalPrice: item.unitPrice * quantity }
}

export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY)
      if (!stored) return []
      const parsed = JSON.parse(stored)
      const validated = CartItemListSchema.safeParse(parsed)
      return validated.success ? validated.data : []
    } catch {
      return []
    }
  })

  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [quickOrder, setQuickOrder] = useState<
    { isOpen: boolean } & QuickOrderOptions
  >({
    isOpen: false,
  })

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore quota errors
    }
  }, [items])

  const openDrawer = useCallback(() => setIsDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), [])

  const openQuickOrder = useCallback((options?: QuickOrderOptions) => {
    setIsDrawerOpen(false)
    setQuickOrder({
      isOpen: true,
      ...options,
    })
  }, [])

  const closeQuickOrder = useCallback(() => {
    setQuickOrder((prev) => ({ ...prev, isOpen: false }))
  }, [])

  const addItem = useCallback((newItem: NewCartItem) => {
    setItems((prev) => {
      const existing = prev.find((item) => isSameLine(item, newItem))
      if (!existing) {
        return [
          ...prev,
          {
            ...newItem,
            id: crypto.randomUUID(),
            totalPrice: newItem.unitPrice * newItem.quantity,
          },
        ]
      }
      const quantity = Math.min(
        MAX_ITEM_QUANTITY,
        existing.quantity + newItem.quantity,
      )
      return prev.map((item) =>
        item === existing ? withQuantity(item, quantity) : item,
      )
    })

    setIsDrawerOpen(true)
  }, [])

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const updateQuantity = useCallback(
    (id: string, quantity: number) => {
      if (quantity <= 0) {
        removeItem(id)
        return
      }

      const nextQuantity = Math.min(MAX_ITEM_QUANTITY, quantity)
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? withQuantity(item, nextQuantity) : item,
        ),
      )
    },
    [removeItem],
  )

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const summary: CartSummary = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0)
    return {
      subtotal,
      total: subtotal,
    }
  }, [items])

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  )

  const value: CartContextValue = {
    items,
    itemCount,
    isDrawerOpen,
    setIsDrawerOpen,
    openDrawer,
    closeDrawer,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    summary,
    quickOrder,
    openQuickOrder,
    closeQuickOrder,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
