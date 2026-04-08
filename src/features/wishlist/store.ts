import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Game } from '@/shared/types'

interface WishlistState {
  items: Game[]
  addItem: (game: Game) => void
  removeItem: (gameId: string) => void
  isInWishlist: (gameId: string) => boolean
  clearWishlist: () => void
}

/**
 * Wishlist store with localStorage persistence.
 */
export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (game: Game) => {
        const { items } = get()
        if (items.some(item => item.id === game.id)) return
        set({ items: [...items, game] })
      },

      removeItem: (gameId: string) => {
        set({ items: get().items.filter(item => item.id !== gameId) })
      },

      isInWishlist: (gameId: string) => {
        return get().items.some(item => item.id === gameId)
      },

      clearWishlist: () => set({ items: [] }),
    }),
    {
      name: 'nuuvallace-wishlist',
    }
  )
)
