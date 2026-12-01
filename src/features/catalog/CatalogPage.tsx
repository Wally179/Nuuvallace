import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { Loader2, SlidersHorizontal, LayoutGrid, List, X } from 'lucide-react'
import type { Game, Genre, Platform, FilterState, SortOption } from '@/shared/types'
import { getGames, getGenres, getPlatforms, getFeaturedGames } from '@/api/gameApi'
import { useTranslation } from '@/shared/i18n'
import { useDebounce } from '@/shared/hooks'
import { GameCardSkeleton, EmptyState, ErrorState } from '@/shared/components'
import { GameCard } from './components/GameCard'
import { FilterPanel, MAX_CATALOG_PRICE } from './components/FilterPanel'
import { SortDropdown } from './components/SortDropdown'
import { HeroCarousel } from './components/HeroCarousel'
import { cn } from '@/shared/utils'

const PAGE_SIZE = 12

const defaultFilters: FilterState = {
  genres: [],
  platforms: [],
  priceRange: [0, MAX_CATALOG_PRICE],
  search: '',
  onSaleOnly: false,
  freeOnly: false,
}

export function CatalogPage() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()

  const [games, setGames] = useState<Game[]>([])
  const [featuredGames, setFeaturedGames] = useState<Game[]>([])
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [availableGenres, setAvailableGenres] = useState<Genre[]>([])
  const [availablePlatforms, setAvailablePlatforms] = useState<Platform[]>([])
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  const currentRequestId = useRef(0)

  const [filters, setFilters] = useState<FilterState>(() => {
    const rawMax = Number(searchParams.get('maxPrice'))
    const maxPrice = Number.isFinite(rawMax) && rawMax > 0 && rawMax <= MAX_CATALOG_PRICE ? rawMax : MAX_CATALOG_PRICE
    return {
      ...defaultFilters,
      search: searchParams.get('search') || '',
      genres: (searchParams.get('genres')?.split(',').filter(Boolean) || []) as Genre[],
      platforms: (searchParams.get('platforms')?.split(',').filter(Boolean) || []) as Platform[],
      onSaleOnly: searchParams.get('sale') === 'true',
      freeOnly: searchParams.get('free') === 'true',
      priceRange: searchParams.get('free') === 'true' ? [0, 0] : [0, maxPrice],
    }
  })

  const [sort, setSort] = useState<SortOption>(
    (searchParams.get('sort') as SortOption) || 'relevance'
  )

  const debouncedMaxPrice = useDebounce(filters.priceRange[1], 180)
  const effectiveFilters = useMemo<FilterState>(
    () => ({
      ...filters,
      priceRange: [filters.priceRange[0], debouncedMaxPrice],
    }),
    [filters, debouncedMaxPrice]
  )

  // Document title
  useEffect(() => {
    document.title = `Nuuvallace — ${t('catalog.title')}`
  }, [t])

  // Sync filters to URL
  useEffect(() => {
    const params = new URLSearchParams()
    if (filters.search) params.set('search', filters.search)
    if (filters.genres.length) params.set('genres', filters.genres.join(','))
    if (filters.platforms.length) params.set('platforms', filters.platforms.join(','))
    if (filters.onSaleOnly) params.set('sale', 'true')
    if (filters.freeOnly) params.set('free', 'true')
    if (!filters.freeOnly && debouncedMaxPrice < MAX_CATALOG_PRICE) {
      params.set('maxPrice', String(debouncedMaxPrice))
    }
    if (sort !== 'relevance') params.set('sort', sort)
    setSearchParams(params, { replace: true })
  }, [
    filters.search,
    filters.genres,
    filters.platforms,
    filters.onSaleOnly,
    filters.freeOnly,
    debouncedMaxPrice,
    sort,
    setSearchParams,
  ])

  // Sync external search URL changes back to filters (e.g. Header submit)
  useEffect(() => {
    const urlSearch = searchParams.get('search') || ''
    setFilters(prev => (prev.search !== urlSearch ? { ...prev, search: urlSearch } : prev))
  }, [searchParams])

  // Load metadata & featured spotlight
  useEffect(() => {
    let active = true
    Promise.all([getGenres(), getPlatforms(), getFeaturedGames()]).then(
      ([genres, platforms, featured]) => {
        if (!active) return
        setAvailableGenres(genres)
        setAvailablePlatforms(platforms)
        setFeaturedGames(featured.slice(0, 6))
      }
    )
    return () => {
      active = false
    }
  }, [])

  // Fetch games with strict requestId cancellation guard
  const fetchGames = useCallback(
    async (pageNum: number, append = false) => {
      const reqId = ++currentRequestId.current

      if (append) {
        setLoadingMore(true)
      } else {
        setLoading(true)
        setError(null)
      }

      try {
        const result = await getGames({
          filters: effectiveFilters,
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
        if (reqId !== currentRequestId.current) return
        setError(t('common.error'))
      } finally {
        if (reqId === currentRequestId.current) {
          setLoading(false)
          setLoadingMore(false)
        }
      }
    },
    [effectiveFilters, sort, t]
  )

  useEffect(() => {
    void fetchGames(1)
  }, [fetchGames])

  const handleLoadMore = useCallback(() => {
    void fetchGames(page + 1, true)
  }, [fetchGames, page])

  const handleFiltersChange = useCallback((newFilters: FilterState) => {
    setFilters(newFilters)
  }, [])

  const handleClearFilters = useCallback(() => {
    setFilters(defaultFilters)
    setSort('relevance')
  }, [])

  const activeFilterCount = useMemo(() => {
    let c = filters.genres.length + filters.platforms.length
    if (filters.onSaleOnly) c++
    if (filters.freeOnly) c++
    if (filters.search) c++
    if (filters.priceRange[1] < MAX_CATALOG_PRICE) c++
    return c
  }, [filters])

  const hasActiveFiltering = activeFilterCount > 0 || sort !== 'relevance'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Featured Spotlight Hero (shown on clean landing view) */}
      {!hasActiveFiltering && featuredGames.length > 0 && (
        <HeroCarousel games={featuredGames} />
      )}

      {/* Page Header */}
      <header className="mb-5">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-surface-100">
          {t('catalog.title')}
        </h1>
        <p className="text-surface-400 mt-1">{t('catalog.subtitle')}</p>
      </header>

      {/* Active filter chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {filters.search && (
            <button
              type="button"
              onClick={() => setFilters(prev => ({ ...prev, search: '' }))}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-600/20 text-brand-300 text-xs font-medium hover:bg-brand-600/30"
            >
              “{filters.search}”
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.onSaleOnly && (
            <button
              type="button"
              onClick={() => setFilters(prev => ({ ...prev, onSaleOnly: false }))}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent-emerald/15 text-accent-emerald text-xs font-medium"
            >
              {t('filter.onSale')}
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.freeOnly && (
            <button
              type="button"
              onClick={() => setFilters(prev => ({ ...prev, freeOnly: false, priceRange: [0, MAX_CATALOG_PRICE] }))}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent-emerald/15 text-accent-emerald text-xs font-medium"
            >
              {t('filter.freeOnly')}
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.genres.map(g => (
            <button
              key={g}
              type="button"
              onClick={() => setFilters(prev => ({ ...prev, genres: prev.genres.filter(item => item !== g) }))}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-800 border border-surface-700 text-surface-200 text-xs hover:border-brand-400"
            >
              {t(`genre.${g}`)}
              <X className="w-3 h-3" />
            </button>
          ))}
          {filters.platforms.map(p => (
            <button
              key={p}
              type="button"
              onClick={() => setFilters(prev => ({ ...prev, platforms: prev.platforms.filter(item => item !== p) }))}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-800 border border-surface-700 text-surface-200 text-xs hover:border-brand-400"
            >
              {t(`platform.${p}`)}
              <X className="w-3 h-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={handleClearFilters}
            className="text-xs text-surface-400 hover:text-surface-100 underline ml-1"
          >
            {t('catalog.clearFilters')}
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          {/* Mobile filter trigger placed cleanly in Toolbar */}
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-2 px-3.5 py-2 rounded-lg bg-surface-800 border border-surface-700 text-surface-200 text-sm hover:bg-surface-700 transition-colors"
            aria-label={t('filter.title')}
          >
            <SlidersHorizontal className="w-4 h-4" />
            {t('filter.title')}
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-brand-600 text-white text-[10px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          {!loading && (
            <p className="text-sm text-surface-400" aria-live="polite">
              {t('catalog.showing', { count: games.length, total })}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center rounded-lg bg-surface-800 border border-surface-700 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label={t('catalog.gridView')}
              aria-pressed={viewMode === 'grid'}
              className={cn(
                'p-1.5 rounded-md transition-colors',
                viewMode === 'grid' ? 'bg-brand-600 text-white' : 'text-surface-400 hover:text-surface-100'
              )}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label={t('catalog.listView')}
              aria-pressed={viewMode === 'list'}
              className={cn(
                'p-1.5 rounded-md transition-colors',
                viewMode === 'list' ? 'bg-brand-600 text-white' : 'text-surface-400 hover:text-surface-100'
              )}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <SortDropdown value={sort} onChange={setSort} />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <FilterPanel
          filters={filters}
          onFiltersChange={handleFiltersChange}
          availableGenres={availableGenres}
          availablePlatforms={availablePlatforms}
          mobileOpen={mobileFilterOpen}
          onMobileOpenChange={setMobileFilterOpen}
        />

        {/* Game Grid / List */}
        <section className="flex-1 min-w-0" aria-label="Game listings">
          {error && <ErrorState message={error} onRetry={() => void fetchGames(1)} />}

          {loading && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: PAGE_SIZE }).map((_, i) => (
                <GameCardSkeleton key={i} />
              ))}
            </div>
          )}

          {!loading && !error && games.length === 0 && (
            <EmptyState
              action={{
                label: t('catalog.clearFilters'),
                onClick: handleClearFilters,
              }}
            />
          )}

          {!loading && !error && games.length > 0 && (
            <>
              <div
                className={cn(
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                    : 'flex flex-col gap-3'
                )}
              >
                {games.map(game => (
                  <GameCard key={game.id} game={game} viewMode={viewMode} />
                ))}
              </div>

              {hasMore && (
                <div className="flex justify-center mt-8">
                  <button
                    type="button"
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
