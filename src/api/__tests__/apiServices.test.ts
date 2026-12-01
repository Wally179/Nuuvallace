import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { games } from '@/data/games'
import { getGames, getRelatedGames, searchGamesInstant } from '@/api/gameApi'
import { fetchLiveExchangeRates } from '@/api/exchangeApi'
import { getLiveDeals, getGamePriceComparison } from '@/api/cheapSharkApi'
import { clearApiCache } from '@/api/cache'
import { MAX_CATALOG_PRICE } from '@/features/catalog/components/FilterPanel'

describe('Catalog Data Integrity & APIs', () => {
  beforeEach(() => {
    clearApiCache()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('has unique IDs, unique slugs, valid steamAppIds, and fixed Persona 5 Royal ID', () => {
    expect(games.length).toBeGreaterThanOrEqual(44)
    const ids = new Set(games.map(g => g.id))
    const slugs = new Set(games.map(g => g.slug))
    expect(ids.size).toBe(games.length)
    expect(slugs.size).toBe(games.length)

    const p5r = games.find(g => g.slug === 'persona-5-royal')
    expect(p5r?.steamAppId).toBe(1687950)

    const f2p = games.filter(g => g.price === 0)
    expect(f2p.length).toBeGreaterThanOrEqual(4)
  })

  it('does not hide Persona 3 Reload under default MAX_CATALOG_PRICE', async () => {
    const res = await getGames({
      filters: {
        genres: [],
        platforms: [],
        priceRange: [0, MAX_CATALOG_PRICE],
        search: 'Persona 3 Reload',
        onSaleOnly: false,
      },
      sort: 'relevance',
      page: 1,
      pageSize: 12,
    })
    expect(res.total).toBe(1)
    expect(res.data[0].slug).toBe('persona-3-reload')
  })

  it('filters freeOnly games and searches by developer and tags', async () => {
    const freeRes = await getGames({
      filters: {
        genres: [],
        platforms: [],
        priceRange: [0, MAX_CATALOG_PRICE],
        search: '',
        onSaleOnly: false,
        freeOnly: true,
      },
      sort: 'name',
      page: 1,
      pageSize: 12,
    })
    expect(freeRes.total).toBeGreaterThanOrEqual(4)
    expect(freeRes.data.every(g => g.price === 0)).toBe(true)

    const devMatches = searchGamesInstant('FromSoftware', 10)
    expect(devMatches.length).toBeGreaterThanOrEqual(3)
  })

  it('returns scored related games excluding the target game', () => {
    const witcher = games.find(g => g.slug === 'the-witcher-3')!
    const related = getRelatedGames(witcher, 4)
    expect(related).toHaveLength(4)
    expect(related.some(g => g.id === witcher.id)).toBe(false)
  })

  it('fetches exchange rates from AwesomeAPI and falls back to Frankfurter and static', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        USDBRL: { bid: '5.00' },
        EURBRL: { bid: '6.00' },
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const live = await fetchLiveExchangeRates()
    expect(live.isLive).toBe(true)
    expect(live.source).toBe('awesomeapi')
    expect(live.rates.USD).toBeCloseTo(0.2, 4)

    clearApiCache()
    fetchMock
      .mockRejectedValueOnce(new Error('AwesomeAPI down'))
      .mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          date: '2026-12-01',
          rates: { USD: 0.18, EUR: 0.17 },
        }),
      })

    const secondary = await fetchLiveExchangeRates()
    expect(secondary.isLive).toBe(true)
    expect(secondary.source).toBe('frankfurter')

    clearApiCache()
    fetchMock.mockRejectedValue(new Error('Offline'))
    const fallback = await fetchLiveExchangeRates()
    expect(fallback.isLive).toBe(false)
    expect(fallback.source).toBe('fallback')
  })

  it('handles CheapShark live deals and offline catalog fallback', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('Network offline'))
    vi.stubGlobal('fetch', fetchMock)

    const fallbackDeals = await getLiveDeals({ minDiscount: 50 })
    expect(fallbackDeals.isLive).toBe(false)
    expect(fallbackDeals.deals.length).toBeGreaterThan(0)
    expect(fallbackDeals.deals.every(d => d.savings >= 50)).toBe(true)

    const unavailableCompare = await getGamePriceComparison('Hades', 1145360)
    expect(unavailableCompare.source).toBe('unavailable')
    expect(unavailableCompare.offers).toHaveLength(0)
  })
})
