import { games } from '@/data/games'
import type { CheapSharkDeal, CheapSharkStore, GamePriceComparison, GamePriceOffer } from '@/shared/types'
import { fetchJsonWithTimeout, getCached, setCached } from './cache'

const CHEAPSHARK_BASE = 'https://www.cheapshark.com/api/1.0'
const STORES_TTL_MS = 6 * 60 * 60 * 1000 // 6 hours
const DEALS_TTL_MS = 5 * 60 * 1000 // 5 minutes

interface RawStore {
  storeID: string
  storeName: string
  isActive: number
  images: { icon: string }
}

interface RawDeal {
  dealID: string
  title: string
  gameID: string
  storeID: string
  salePrice: string
  normalPrice: string
  savings: string
  metacriticScore: string
  steamAppID: string | null
  steamRatingPercent: string | null
  dealRating: string
  thumb: string
}

interface RawGameSearchItem {
  gameID: string
  steamAppID: string | null
  cheapest: string
  external: string
}

interface RawGameLookup {
  info: { title: string; steamAppID: string | null }
  cheapestPriceEver: { price: string; date: number }
  deals: Array<{
    storeID: string
    dealID: string
    price: string
    retailPrice: string
    savings: string
  }>
}

const FALLBACK_STORES: CheapSharkStore[] = [
  { storeID: '1', storeName: 'Steam', isActive: true, icon: 'https://www.cheapshark.com/img/stores/icons/0.png' },
  { storeID: '7', storeName: 'GOG', isActive: true, icon: 'https://www.cheapshark.com/img/stores/icons/6.png' },
  { storeID: '11', storeName: 'Humble Store', isActive: true, icon: 'https://www.cheapshark.com/img/stores/icons/10.png' },
  { storeID: '15', storeName: 'Fanatical', isActive: true, icon: 'https://www.cheapshark.com/img/stores/icons/14.png' },
  { storeID: '25', storeName: 'Epic Games Store', isActive: true, icon: 'https://www.cheapshark.com/img/stores/icons/24.png' },
  { storeID: '3', storeName: 'GreenManGaming', isActive: true, icon: 'https://www.cheapshark.com/img/stores/icons/2.png' },
]

export async function getCheapSharkStores(signal?: AbortSignal): Promise<CheapSharkStore[]> {
  const cached = getCached<CheapSharkStore[]>('cs-stores')
  if (cached) return cached

  try {
    const raw = await fetchJsonWithTimeout<RawStore[]>(`${CHEAPSHARK_BASE}/stores`, {
      timeoutMs: 4000,
      signal,
    })
    const stores: CheapSharkStore[] = raw
      .filter(s => s.isActive === 1)
      .map(s => ({
        storeID: s.storeID,
        storeName: s.storeName,
        isActive: true,
        icon: `https://www.cheapshark.com${s.images.icon}`,
      }))
    setCached('cs-stores', stores, STORES_TTL_MS)
    return stores
  } catch {
    return FALLBACK_STORES
  }
}

export type DealSortBy = 'DealRating' | 'Savings' | 'Price' | 'Metacritic'

export interface LiveDealsResult {
  deals: CheapSharkDeal[]
  isLive: boolean
}

function buildFallbackDeals(): CheapSharkDeal[] {
  return games
    .filter(g => g.discountPercent > 0 && g.price > 0)
    .sort((a, b) => b.discountPercent - a.discountPercent)
    .slice(0, 18)
    .map(g => {
      const normalUsd = Number((g.price * 0.18).toFixed(2))
      const saleUsd = Number((normalUsd * (1 - g.discountPercent / 100)).toFixed(2))
      return {
        dealID: `local-${g.id}`,
        title: g.title,
        gameID: g.id,
        storeID: '1',
        salePrice: saleUsd,
        normalPrice: normalUsd,
        savings: g.discountPercent,
        metacriticScore: g.metacriticScore,
        steamAppID: g.steamAppId ? String(g.steamAppId) : null,
        steamRatingPercent: null,
        dealRating: Number((7.5 + (g.discountPercent / 100) * 2.5).toFixed(1)),
        thumb: g.coverImage,
        dealUrl: `/game/${g.slug}`,
      }
    })
}

export async function getLiveDeals(params: {
  storeId?: string
  minDiscount?: number
  sortBy?: DealSortBy
  pageNumber?: number
  pageSize?: number
  signal?: AbortSignal
}): Promise<LiveDealsResult> {
  const {
    storeId = '',
    minDiscount = 0,
    sortBy = 'DealRating',
    pageNumber = 0,
    pageSize = 24,
    signal,
  } = params

  const cacheKey = `cs-deals:${storeId}:${minDiscount}:${sortBy}:${pageNumber}:${pageSize}`
  const cached = getCached<LiveDealsResult>(cacheKey)
  if (cached) return cached

  const searchParams = new URLSearchParams({
    sortBy,
    pageNumber: String(pageNumber),
    pageSize: String(pageSize),
    onSale: '1',
  })
  if (storeId) searchParams.set('storeID', storeId)

  try {
    const raw = await fetchJsonWithTimeout<RawDeal[]>(
      `${CHEAPSHARK_BASE}/deals?${searchParams.toString()}`,
      { timeoutMs: 5000, signal }
    )
    const deals: CheapSharkDeal[] = raw
      .map(d => ({
        dealID: d.dealID,
        title: d.title,
        gameID: d.gameID,
        storeID: d.storeID,
        salePrice: Number(d.salePrice),
        normalPrice: Number(d.normalPrice),
        savings: Math.round(Number(d.savings)),
        metacriticScore: Number(d.metacriticScore) > 0 ? Number(d.metacriticScore) : null,
        steamAppID: d.steamAppID,
        steamRatingPercent: d.steamRatingPercent,
        dealRating: Number(d.dealRating),
        thumb: d.thumb,
        dealUrl: `https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(d.dealID)}`,
      }))
      .filter(d => d.savings >= minDiscount)

    const result: LiveDealsResult = { deals, isLive: true }
    setCached(cacheKey, result, DEALS_TTL_MS)
    return result
  } catch {
    let fallback = buildFallbackDeals()
    if (minDiscount > 0) fallback = fallback.filter(d => d.savings >= minDiscount)
    if (sortBy === 'Price') fallback.sort((a, b) => a.salePrice - b.salePrice)
    else if (sortBy === 'Metacritic') fallback.sort((a, b) => (b.metacriticScore ?? 0) - (a.metacriticScore ?? 0))
    return { deals: fallback, isLive: false }
  }
}

export async function getGamePriceComparison(
  title: string,
  steamAppId?: number,
  signal?: AbortSignal
): Promise<GamePriceComparison> {
  const cacheKey = `cs-compare:${steamAppId ?? title.toLowerCase()}`
  const cached = getCached<GamePriceComparison>(cacheKey)
  if (cached) return cached

  try {
    const stores = await getCheapSharkStores(signal)
    const storeMap = new Map(stores.map(s => [s.storeID, s.storeName]))

    const searchUrl = steamAppId
      ? `${CHEAPSHARK_BASE}/games?steamAppID=${steamAppId}&limit=5`
      : `${CHEAPSHARK_BASE}/games?title=${encodeURIComponent(title)}&limit=5`

    let matches = await fetchJsonWithTimeout<RawGameSearchItem[]>(searchUrl, {
      timeoutMs: 4000,
      signal,
    })

    // If steamAppID yielded nothing, retry by title
    if (matches.length === 0 && steamAppId) {
      matches = await fetchJsonWithTimeout<RawGameSearchItem[]>(
        `${CHEAPSHARK_BASE}/games?title=${encodeURIComponent(title)}&limit=5`,
        { timeoutMs: 4000, signal }
      )
    }

    if (matches.length === 0) {
      return {
        cheapSharkGameId: null,
        cheapestEverUsd: null,
        cheapestEverDate: null,
        offers: [],
        source: 'unavailable',
      }
    }

    const bestMatch =
      (steamAppId ? matches.find(m => m.steamAppID === String(steamAppId)) : undefined) ?? matches[0]

    const lookup = await fetchJsonWithTimeout<RawGameLookup>(
      `${CHEAPSHARK_BASE}/games?id=${encodeURIComponent(bestMatch.gameID)}`,
      { timeoutMs: 4000, signal }
    )

    const offers: GamePriceOffer[] = lookup.deals
      .map(d => ({
        storeID: d.storeID,
        storeName: storeMap.get(d.storeID) ?? `Store #${d.storeID}`,
        dealID: d.dealID,
        priceUsd: Number(d.price),
        retailPriceUsd: Number(d.retailPrice),
        savingsPercent: Math.round(Number(d.savings)),
        dealUrl: `https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(d.dealID)}`,
      }))
      .sort((a, b) => a.priceUsd - b.priceUsd)

    const cheapestUsd = lookup.cheapestPriceEver?.price ? Number(lookup.cheapestPriceEver.price) : null
    const cheapestDate = lookup.cheapestPriceEver?.date
      ? new Date(lookup.cheapestPriceEver.date * 1000).toISOString()
      : null

    const result: GamePriceComparison = {
      cheapSharkGameId: bestMatch.gameID,
      cheapestEverUsd: cheapestUsd,
      cheapestEverDate: cheapestDate,
      offers,
      source: 'cheapshark',
    }
    setCached(cacheKey, result, DEALS_TTL_MS)
    return result
  } catch {
    return {
      cheapSharkGameId: null,
      cheapestEverUsd: null,
      cheapestEverDate: null,
      offers: [],
      source: 'unavailable',
    }
  }
}
