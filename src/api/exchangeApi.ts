import type { ExchangeRates } from '@/shared/types'
import { DEFAULT_BRL_RATES } from '@/shared/utils'
import { fetchJsonWithTimeout, getCached, setCached } from './cache'

const CACHE_KEY = 'exchange-rates-brl'
const CACHE_TTL_MS = 30 * 60 * 1000 // 30 minutes

interface AwesomeApiResponse {
  USDBRL?: { bid: string; create_date?: string }
  EURBRL?: { bid: string; create_date?: string }
}

interface FrankfurterResponse {
  date: string
  rates: {
    USD?: number
    EUR?: number
  }
}

/**
 * Fetches live BRL -> USD/EUR conversion rates.
 * Primary: AwesomeAPI Economia (Brazil commercial FX, CORS-enabled, no key).
 * Secondary: Frankfurter API (ECB reference rates, CORS-enabled, no key).
 * Fallback: Safe static reference rates.
 */
export async function fetchLiveExchangeRates(signal?: AbortSignal): Promise<ExchangeRates> {
  const cached = getCached<ExchangeRates>(CACHE_KEY)
  if (cached) return cached

  // Primary: AwesomeAPI
  try {
    const data = await fetchJsonWithTimeout<AwesomeApiResponse>(
      'https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL',
      { timeoutMs: 3500, signal }
    )
    const usdBid = Number(data.USDBRL?.bid)
    const eurBid = Number(data.EURBRL?.bid)
    if (usdBid > 0 && eurBid > 0) {
      const result: ExchangeRates = {
        base: 'BRL',
        rates: {
          BRL: 1,
          USD: Number((1 / usdBid).toFixed(5)),
          EUR: Number((1 / eurBid).toFixed(5)),
        },
        updatedAt: new Date().toISOString(),
        source: 'awesomeapi',
        isLive: true,
      }
      setCached(CACHE_KEY, result, CACHE_TTL_MS)
      return result
    }
  } catch {
    // Fall through to Frankfurter
  }

  // Secondary: Frankfurter (ECB)
  try {
    const data = await fetchJsonWithTimeout<FrankfurterResponse>(
      'https://api.frankfurter.dev/v1/latest?base=BRL&symbols=USD,EUR',
      { timeoutMs: 3500, signal }
    )
    if (data.rates?.USD && data.rates?.EUR) {
      const result: ExchangeRates = {
        base: 'BRL',
        rates: {
          BRL: 1,
          USD: data.rates.USD,
          EUR: data.rates.EUR,
        },
        updatedAt: data.date,
        source: 'frankfurter',
        isLive: true,
      }
      setCached(CACHE_KEY, result, CACHE_TTL_MS)
      return result
    }
  } catch {
    // Fall through to static fallback
  }

  return {
    base: 'BRL',
    rates: DEFAULT_BRL_RATES,
    updatedAt: new Date().toISOString(),
    source: 'fallback',
    isLive: false,
  }
}
