import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CurrencyCode, ExchangeRates } from '@/shared/types'
import { DEFAULT_BRL_RATES } from '@/shared/utils'
import { fetchLiveExchangeRates } from '@/api/exchangeApi'

interface CurrencyState {
  currency: CurrencyCode
  rates: Record<CurrencyCode, number>
  rateSource: ExchangeRates['source']
  isLiveRate: boolean
  loadingRates: boolean
  setCurrency: (currency: CurrencyCode) => void
  loadLiveRates: () => Promise<void>
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set, get) => ({
      currency: 'BRL',
      rates: DEFAULT_BRL_RATES,
      rateSource: 'fallback',
      isLiveRate: false,
      loadingRates: false,

      setCurrency: currency => set({ currency }),

      loadLiveRates: async () => {
        if (get().loadingRates) return
        set({ loadingRates: true })
        try {
          const res = await fetchLiveExchangeRates()
          set({
            rates: res.rates,
            rateSource: res.source,
            isLiveRate: res.isLive,
          })
        } finally {
          set({ loadingRates: false })
        }
      },
    }),
    {
      name: 'nuuvallace-currency',
      partialize: state => ({ currency: state.currency }),
    }
  )
)
