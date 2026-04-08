import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Game } from '@/shared/types'
import { getDiscountedPrice } from '@/shared/utils'

interface CartItem {
  game: Game
  addedAt: number
}

interface CartState {
  items: CartItem[]
  addItem: (game: Game) => void
  removeItem: (gameId: string) => void
  clearCart: () => void
  isInCart: (gameId: string) => boolean
  totalPrice: () => number
  itemCount: () => number
}

/**
 * Cart store with localStorage persistence.
 * 
 * Uses Zustand's `persist` middleware for automatic serialization.
 * Selectors are used in components for fine-grained re-render control.
 */
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (game: Game) => {
        const { items } = get()
        if (items.some(item => item.game.id === game.id)) return
        set({ items: [...items, { game, addedAt: Date.now() }] })
      },

      removeItem: (gameId: string) => {
        set({ items: get().items.filter(item => item.game.id !== gameId) })
      },

      clearCart: () => set({ items: [] }),

      isInCart: (gameId: string) => {
        return get().items.some(item => item.game.id === gameId)
      },

      totalPrice: () => {
        return get().items.reduce((total, item) => {
          const price = item.game.discountPercent > 0
            ? getDiscountedPrice(item.game.price, item.game.discountPercent)
            : item.game.price
          return total + price
        }, 0)
      },

      itemCount: () => get().items.length,
    }),
    {
      name: 'nuuvallace-cart',
    }
  )
)
