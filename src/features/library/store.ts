import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Game, LibraryEntry, PaymentMethod, SimulatedOrder } from '@/shared/types'
import { getDiscountedPrice } from '@/shared/utils'

function generateActivationKey(seed: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const segment = (offset: number) =>
    Array.from({ length: 5 }, (_, i) => {
      const code = seed.charCodeAt((i + offset) % seed.length) + i * 13 + offset * 7 + Math.floor(Math.random() * 31)
      return chars[code % chars.length]
    }).join('')
  return `${segment(1)}-${segment(7)}-${segment(13)}`
}

interface LibraryState {
  entries: LibraryEntry[]
  orders: SimulatedOrder[]
  completeSimulatedCheckout: (params: {
    games: Game[]
    paymentMethod: PaymentMethod
    email: string
    couponCode: string | null
    couponDiscountPercent: number
  }) => SimulatedOrder
  ownsGame: (gameId: string) => boolean
  clearLibrary: () => void
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      entries: [],
      orders: [],

      completeSimulatedCheckout: ({ games, paymentMethod, email, couponCode, couponDiscountPercent }) => {
        const now = new Date().toISOString()
        const orderId = `NV-${Date.now().toString(36).toUpperCase()}`
        const existingIds = new Set(get().entries.map(e => e.game.id))

        let totalBrl = 0
        const newEntries: LibraryEntry[] = games.map(game => {
          const base = game.discountPercent > 0 ? getDiscountedPrice(game.price, game.discountPercent) : game.price
          const paid = couponDiscountPercent > 0 ? getDiscountedPrice(base, couponDiscountPercent) : base
          totalBrl += paid
          return {
            game,
            activationKey: generateActivationKey(`${orderId}-${game.slug}`),
            purchasedAt: now,
            orderId,
            paidPriceBrl: paid,
          }
        })

        const order: SimulatedOrder = {
          id: orderId,
          createdAt: now,
          paymentMethod,
          email,
          couponCode,
          totalBrl,
          items: newEntries,
        }

        const uniqueNewEntries = newEntries.filter(entry => !existingIds.has(entry.game.id))

        set({
          entries: [...uniqueNewEntries, ...get().entries],
          orders: [order, ...get().orders],
        })

        return order
      },

      ownsGame: (gameId: string) => get().entries.some(e => e.game.id === gameId),

      clearLibrary: () => set({ entries: [], orders: [] }),
    }),
    {
      name: 'nuuvallace-library',
    }
  )
)
