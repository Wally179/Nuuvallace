import { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { Loader2 } from 'lucide-react'
import type { Game, Genre, Platform, FilterState, SortOption } from '@/shared/types'
import { getGames, getGenres, getPlatforms } from '@/api/gameApi'
import { useTranslation } from '@/shared/i18n'
import { GameCardSkeleton, EmptyState, ErrorState } from '@/shared/components'
import { GameCard } from './components/GameCard'
import { FilterPanel } from './components/FilterPanel'
import { SortDropdown } from './components/SortDropdown'

const PAGE_SIZE = 12

const defaultFilters: FilterState = {
  genres: [],
  platforms: [],
  priceRange: [0, 300],
  search: '',
  onSaleOnly: false,
}

export function CatalogPage() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()

  // State
  const [games, setGames] = useState<Game[]>([])
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [availableGenres, setAvailableGenres] = useState<Genre[]>([])
  const [availablePlatforms, setAvailablePlatforms] = useState<Platform[]>([])
  
  const currentRequestId = useRef(0)

  // Initialize filters from URL params
  const [filters, setFilters] = useState<FilterState>(() => ({
    ...defaultFilters,
    search: searchParams.get('search') || '',
    genres: (searchParams.get('genres')?.split(',').filter(Boolean) || []) as Genre[],
    platforms: (searchParams.get('platforms')?.split(',').filter(Boolean) || []) as Platform[],
    onSaleOnly: searchParams.get('sale') === 'true',
  }))

  const [sort, setSort] = useState<SortOption>(
    (searchParams.get('sort') as SortOption) || 'relevance'
  )

  // Sync filters to URL
  useEffect(() => {
    const params = new URLSearchParams()
    if (filters.search) params.set('search', filters.search)
    if (filters.genres.length) params.set('genres', filters.genres.join(','))
    if (filters.platforms.length) params.set('platforms', filters.platforms.join(','))
    if (filters.onSaleOnly) params.set('sale', 'true')
    if (sort !== 'relevance') params.set('sort', sort)
    setSearchParams(params, { replace: true })
  }, [filters.search, filters.genres, filters.platforms, filters.onSaleOnly, sort, setSearchParams])

  // Sync external search URL changes back to filters (e.g. when searching via Header)
  useEffect(() => {
    const urlSearch = searchParams.get('search') || ''
    setFilters(prev => prev.search !== urlSearch ? { ...prev, search: urlSearch } : prev)
  }, [searchParams])

  // Load available filters
  useEffect(() => {
    Promise.all([getGenres(), getPlatforms()]).then(([genres, platforms]) => {
      setAvailableGenres(genres)
      setAvailablePlatforms(platforms)
    })
  }, [])

  // Fetch games
  const fetchGames = useCallback(async (pageNum: number, append = false) => {
    try {
      let currentReqId = 0;
      if (append) {
        setLoadingMore(true)
      } else {
        setLoading(true)
        setError(null)
      }

      currentReqId = ++currentRequestId.current
      const reqId = currentReqId

      const result = await getGames({
        filters,
        sort,
        page: pageNum,
        pageSize: PAGE_SIZE,
      })

      if (reqId !== currentRequestId.current) return

      if (append) {
        setGames(prev => [...prev, ...result.data])
      } else {
        setGames(result.data)
      }
      setTotal(result.total)
      setHasMore(result.hasMore)
      setPage(pageNum)
    } catch {
      // We can't access reqId safely if it wasn't block scoped outside, let's fix it by relying on the currentReqId variable properly scoped or just assume if it failed we use the ref.
      setError('Failed to load games')
    } finally {
        setLoading(false)
        setLoadingMore(false)
    }
  }, [filters, sort])

  // Refetch when filters/sort/search change
  useEffect(() => {
    fetchGames(1)
  }, [fetchGames])

  const handleLoadMore = useCallback(() => {
    fetchGames(page + 1, true)
  }, [fetchGames, page])

  const handleFiltersChange = useCallback((newFilters: FilterState) => {
    setFilters(newFilters)
  }, [])

  const handleClearFilters = useCallback(() => {
    setFilters(defaultFilters)
    setSort('relevance')
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Page Header */}
      <header className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-surface-100">
          {t('catalog.title')}
        </h1>
        <p className="text-surface-400 mt-1">{t('catalog.subtitle')}</p>
      </header>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          {/* Results count */}
          {!loading && (
            <p className="text-sm text-surface-400" aria-live="polite">
              {t('catalog.showing', { count: games.length, total })}
            </p>
          )}
        </div>

        <SortDropdown value={sort} onChange={setSort} />
      </div>

      <div className="flex gap-6">
        {/* Sidebar filter (desktop) — rendered by FilterPanel */}
        <FilterPanel
          filters={filters}
          onFiltersChange={handleFiltersChange}
          availableGenres={availableGenres}
          availablePlatforms={availablePlatforms}
        />

        {/* Game Grid */}
        <section className="flex-1 min-w-0" aria-label="Game listings">
          {/* Error state */}
          {error && <ErrorState message={error} onRetry={() => fetchGames(1)} />}

          {/* Loading skeletons */}
          {loading && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: PAGE_SIZE }).map((_, i) => (
                <GameCardSkeleton key={i} />
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && games.length === 0 && (
            <EmptyState
              action={{
                label: t('catalog.clearFilters'),
                onClick: handleClearFilters,
              }}
            />
          )}

          {/* Game grid */}
          {!loading && !error && games.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {games.map(game => (
                  <GameCard key={game.id} game={game} />
                ))}
              </div>

              {/* Load More */}
              {hasMore && (
                <div className="flex justify-center mt-8">
                  <button
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                  >
                    {loadingMore && <Loader2 className="w-4 h-4 animate-spin" />}
                    {t('catalog.loadMore')}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
