import { useState, useCallback, useMemo } from 'react'
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react'
import type { Genre, Platform, FilterState } from '@/shared/types'
import { useTranslation } from '@/shared/i18n'
import { useDisplayPrice } from '@/shared/hooks'
import { cn } from '@/shared/utils'

interface FilterPanelProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
  availableGenres: Genre[]
  availablePlatforms: Platform[]
  mobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
}

export const MAX_CATALOG_PRICE = 400

export function FilterPanel({
  filters,
  onFiltersChange,
  availableGenres,
  availablePlatforms,
  mobileOpen: controlledMobileOpen,
  onMobileOpenChange,
}: FilterPanelProps) {
  const { t } = useTranslation()
  const { formatBrl } = useDisplayPrice()
  const [internalMobileOpen, setInternalMobileOpen] = useState(false)
  const [genresExpanded, setGenresExpanded] = useState(true)
  const [platformsExpanded, setPlatformsExpanded] = useState(true)

  const mobileOpen = controlledMobileOpen ?? internalMobileOpen
  const setMobileOpen = onMobileOpenChange ?? setInternalMobileOpen

  const activeCount = useMemo(() => {
    let count = 0
    if (filters.genres.length > 0) count += filters.genres.length
    if (filters.platforms.length > 0) count += filters.platforms.length
    if (filters.onSaleOnly) count++
    if (filters.freeOnly) count++
    if (filters.priceRange[0] > 0 || filters.priceRange[1] < MAX_CATALOG_PRICE) count++
    return count
  }, [filters])

  const toggleGenre = useCallback(
    (genre: Genre) => {
      const newGenres = filters.genres.includes(genre)
        ? filters.genres.filter(g => g !== genre)
        : [...filters.genres, genre]
      onFiltersChange({ ...filters, genres: newGenres })
    },
    [filters, onFiltersChange]
  )

  const togglePlatform = useCallback(
    (platform: Platform) => {
      const newPlatforms = filters.platforms.includes(platform)
        ? filters.platforms.filter(p => p !== platform)
        : [...filters.platforms, platform]
      onFiltersChange({ ...filters, platforms: newPlatforms })
    },
    [filters, onFiltersChange]
  )

  const clearAll = useCallback(() => {
    onFiltersChange({
      genres: [],
      platforms: [],
      priceRange: [0, MAX_CATALOG_PRICE],
      search: filters.search,
      onSaleOnly: false,
      freeOnly: false,
    })
  }, [filters.search, onFiltersChange])

  const applyPreset = (maxPrice: number, freeOnly = false) => {
    onFiltersChange({
      ...filters,
      priceRange: [0, maxPrice],
      freeOnly,
    })
  }

  const filterContent = (
    <div className="space-y-5">
      {/* Active filter count + clear */}
      {activeCount > 0 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-brand-400 font-medium">
            {t('filter.active', { count: activeCount })}
          </span>
          <button
            type="button"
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

      {/* Free to Play Toggle */}
      <label className="flex items-center gap-3 cursor-pointer group">
        <div className="relative">
          <input
            type="checkbox"
            checked={Boolean(filters.freeOnly)}
            onChange={() =>
              onFiltersChange({
                ...filters,
                freeOnly: !filters.freeOnly,
                priceRange: !filters.freeOnly ? [0, 0] : [0, MAX_CATALOG_PRICE],
              })
            }
            className="sr-only peer"
          />
          <div className="w-9 h-5 rounded-full bg-surface-700 peer-checked:bg-accent-emerald transition-colors" />
          <div className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
        </div>
        <span className="text-sm text-surface-200 group-hover:text-surface-100">{t('filter.freeOnly')}</span>
      </label>

      {/* Price Range & Presets */}
      <div>
        <h4 className="text-sm font-medium text-surface-200 mb-2">{t('filter.priceRange')}</h4>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {[
            { label: t('filter.presetAll'), max: MAX_CATALOG_PRICE, free: false },
            { label: t('filter.presetFree'), max: 0, free: true },
            { label: t('filter.presetUnder50'), max: 50, free: false },
            { label: t('filter.presetUnder100'), max: 100, free: false },
          ].map(preset => {
            const active =
              preset.free
                ? Boolean(filters.freeOnly)
                : !filters.freeOnly && filters.priceRange[1] === preset.max
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset.max, preset.free)}
                className={cn(
                  'px-2 py-1 rounded-md text-[11px] font-medium transition-colors border',
                  active
                    ? 'bg-brand-600 text-white border-brand-500'
                    : 'bg-surface-900/60 text-surface-300 border-surface-700 hover:border-brand-400'
                )}
              >
                {preset.label}
              </button>
            )
          })}
        </div>

        <div className="space-y-2">
          <input
            type="range"
            min={0}
            max={MAX_CATALOG_PRICE}
            step={10}
            value={filters.priceRange[1]}
            onChange={e =>
              onFiltersChange({
                ...filters,
                freeOnly: false,
                priceRange: [filters.priceRange[0], Number(e.target.value)],
              })
            }
            className="w-full accent-brand-500"
            aria-label={t('filter.priceRange')}
          />
          <div className="flex justify-between text-xs text-surface-400 font-mono tabular-nums">
            <span>{formatBrl(0)}</span>
            <span className="text-brand-400 font-medium">{formatBrl(filters.priceRange[1])}</span>
          </div>
        </div>
      </div>

      {/* Genres */}
      <div>
        <button
          type="button"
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
          type="button"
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
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0" aria-label={t('filter.title')}>
        <div className="sticky top-20 p-4 rounded-xl bg-surface-800 border border-surface-700/50">
          <h3 className="font-display font-semibold text-surface-100 mb-4 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-brand-400" />
            {t('filter.title')}
          </h3>
          {filterContent}
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[75] lg:hidden" role="dialog" aria-modal="true" aria-label={t('filter.title')}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-80 max-w-full bg-surface-900 border-l border-surface-700 p-5 overflow-y-auto animate-slide-in-right">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-semibold text-surface-100 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-brand-400" />
                {t('filter.title')}
              </h3>
              <button
                type="button"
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
