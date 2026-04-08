import { useState, useCallback, useMemo } from 'react'
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react'
import type { Genre, Platform, FilterState } from '@/shared/types'
import { useTranslation } from '@/shared/i18n'
import { cn } from '@/shared/utils'

interface FilterPanelProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
  availableGenres: Genre[]
  availablePlatforms: Platform[]
}

const MAX_PRICE = 300

export function FilterPanel({ filters, onFiltersChange, availableGenres, availablePlatforms }: FilterPanelProps) {
  const { t } = useTranslation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [genresExpanded, setGenresExpanded] = useState(true)
  const [platformsExpanded, setPlatformsExpanded] = useState(true)

  const activeCount = useMemo(() => {
    let count = 0
    if (filters.genres.length > 0) count += filters.genres.length
    if (filters.platforms.length > 0) count += filters.platforms.length
    if (filters.onSaleOnly) count++
    if (filters.priceRange[0] > 0 || filters.priceRange[1] < MAX_PRICE) count++
    return count
  }, [filters])

  const toggleGenre = useCallback((genre: Genre) => {
    const newGenres = filters.genres.includes(genre)
      ? filters.genres.filter(g => g !== genre)
      : [...filters.genres, genre]
    onFiltersChange({ ...filters, genres: newGenres })
  }, [filters, onFiltersChange])

  const togglePlatform = useCallback((platform: Platform) => {
    const newPlatforms = filters.platforms.includes(platform)
      ? filters.platforms.filter(p => p !== platform)
      : [...filters.platforms, platform]
    onFiltersChange({ ...filters, platforms: newPlatforms })
  }, [filters, onFiltersChange])

  const clearAll = useCallback(() => {
    onFiltersChange({
      genres: [],
      platforms: [],
      priceRange: [0, MAX_PRICE],
      search: filters.search,
      onSaleOnly: false,
    })
  }, [filters.search, onFiltersChange])

  const filterContent = (
    <div className="space-y-5">
      {/* Active filter count + clear */}
      {activeCount > 0 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-brand-400 font-medium">
            {t('filter.active', { count: activeCount })}
          </span>
          <button
            onClick={clearAll}
            className="text-xs text-surface-400 hover:text-surface-200 transition-colors"
          >
            {t('filter.clear')}
          </button>
        </div>
      )}

      {/* On Sale Toggle */}
      <label className="flex items-center gap-3 cursor-pointer group">
        <div className="relative">
          <input
            type="checkbox"
            checked={filters.onSaleOnly}
            onChange={() => onFiltersChange({ ...filters, onSaleOnly: !filters.onSaleOnly })}
            className="sr-only peer"
          />
          <div className="w-9 h-5 rounded-full bg-surface-700 peer-checked:bg-brand-600 transition-colors" />
          <div className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
        </div>
        <span className="text-sm text-surface-200 group-hover:text-surface-100">{t('filter.onSale')}</span>
      </label>

      {/* Price Range */}
      <div>
        <h4 className="text-sm font-medium text-surface-200 mb-2">{t('filter.priceRange')}</h4>
        <div className="space-y-2">
          <input
            type="range"
            min={0}
            max={MAX_PRICE}
            value={filters.priceRange[1]}
            onChange={(e) => onFiltersChange({ ...filters, priceRange: [filters.priceRange[0], Number(e.target.value)] })}
            className="w-full accent-brand-500"
            aria-label={t('filter.priceRange')}
          />
          <div className="flex justify-between text-xs text-surface-400">
            <span>R$ 0</span>
            <span className="text-brand-400 font-medium">R$ {filters.priceRange[1]}</span>
          </div>
        </div>
      </div>

      {/* Genres */}
      <div>
        <button
          onClick={() => setGenresExpanded(!genresExpanded)}
          className="flex items-center justify-between w-full text-sm font-medium text-surface-200 mb-2 hover:text-surface-100"
        >
          {t('filter.genres')}
          {genresExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {genresExpanded && (
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {availableGenres.map(genre => (
              <label key={genre} className="flex items-center gap-2 cursor-pointer group/item">
                <input
                  type="checkbox"
                  checked={filters.genres.includes(genre)}
                  onChange={() => toggleGenre(genre)}
                  className="w-4 h-4 rounded border-surface-600 bg-surface-700 text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
                />
                <span className="text-sm text-surface-300 group-hover/item:text-surface-100 transition-colors">
                  {t(`genre.${genre}`)}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Platforms */}
      <div>
        <button
          onClick={() => setPlatformsExpanded(!platformsExpanded)}
          className="flex items-center justify-between w-full text-sm font-medium text-surface-200 mb-2 hover:text-surface-100"
        >
          {t('filter.platforms')}
          {platformsExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {platformsExpanded && (
          <div className="space-y-1.5">
            {availablePlatforms.map(platform => (
              <label key={platform} className="flex items-center gap-2 cursor-pointer group/item">
                <input
                  type="checkbox"
                  checked={filters.platforms.includes(platform)}
                  onChange={() => togglePlatform(platform)}
                  className="w-4 h-4 rounded border-surface-600 bg-surface-700 text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
                />
                <span className="text-sm text-surface-300 group-hover/item:text-surface-100 transition-colors">
                  {t(`platform.${platform}`)}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile filter button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-800 border border-surface-700 text-surface-200 text-sm hover:bg-surface-700 transition-colors"
        aria-label={t('filter.title')}
      >
        <SlidersHorizontal className="w-4 h-4" />
        {t('filter.title')}
        {activeCount > 0 && (
          <span className="w-5 h-5 rounded-full bg-brand-600 text-white text-[10px] font-bold flex items-center justify-center">
            {activeCount}
          </span>
        )}
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0" aria-label={t('filter.title')}>
        <div className="sticky top-20 p-4 rounded-xl bg-surface-800 border border-surface-700/50">
          <h3 className="font-semibold text-surface-100 mb-4 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-brand-400" />
            {t('filter.title')}
          </h3>
          {filterContent}
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-80 max-w-full bg-surface-900 p-5 overflow-y-auto animate-slide-in-right">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-surface-100 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-brand-400" />
                {t('filter.title')}
              </h3>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1 rounded text-surface-400 hover:text-surface-200"
                aria-label={t('common.close')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterContent}
          </div>
        </div>
      )}
    </>
  )
}
