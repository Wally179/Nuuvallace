import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Game } from '@/shared/types'
import { getDiscountedPrice } from '@/shared/utils'

interface CartItem {
  game: Game
  addedAt: number
}

const VALID_COUPONS: Record<string, number> = {
  NUUV10: 10,
  GAMER20: 20,
  PRIMEIRACOMPRA: 15,
}

interface CartState {
  items: CartItem[]
  couponCode: string | null
  couponDiscountPercent: number
  addItem: (game: Game) => void
  removeItem: (gameId: string) => void
  clearCart: () => void
  applyCoupon: (code: string) => { ok: boolean; percent: number }
  removeCoupon: () => void
  isInCart: (gameId: string) => boolean
  originalSubtotal: () => number
  discountedSubtotal: () => number
  totalPrice: () => number
  itemCount: () => number
}

/**
 * Cart store with localStorage persistence and promo coupon support.
 */
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      couponDiscountPercent: 0,

      addItem: (game: Game) => {
        const { items } = get()
        if (items.some(item => item.game.id === game.id)) return
        set({ items: [...items, { game, addedAt: Date.now() }] })
      },

      removeItem: (gameId: string) => {
        set({ items: get().items.filter(item => item.game.id !== gameId) })
      },

      clearCart: () => set({ items: [], couponCode: null, couponDiscountPercent: 0 }),

      applyCoupon: (rawCode: string) => {
        const code = rawCode.trim().toUpperCase()
        const percent = VALID_COUPONS[code]
        if (!percent) {
          return { ok: false, percent: 0 }
        }
        set({ couponCode: code, couponDiscountPercent: percent })
        return { ok: true, percent }
      },

      removeCoupon: () => {
        set({ couponCode: null, couponDiscountPercent: 0 })
      },

      isInCart: (gameId: string) => {
        return get().items.some(item => item.game.id === gameId)
      },

      originalSubtotal: () => {
        return get().items.reduce((total, item) => total + item.game.price, 0)
      },

      discountedSubtotal: () => {
        return get().items.reduce((total, item) => {
          const price =
            item.game.discountPercent > 0
              ? getDiscountedPrice(item.game.price, item.game.discountPercent)
              : item.game.price
          return total + price
        }, 0)
      },

      totalPrice: () => {
        const sub = get().discountedSubtotal()
        const coupon = get().couponDiscountPercent
        return coupon > 0 ? getDiscountedPrice(sub, coupon) : sub
      },

      itemCount: () => get().items.length,
    }),
    {
      name: 'nuuvallace-cart',
    }
  )
)
