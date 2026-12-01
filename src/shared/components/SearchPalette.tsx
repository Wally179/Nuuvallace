import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router'
import { Search, X, Clock, ArrowRight, Sparkles } from 'lucide-react'
import { searchGamesInstant } from '@/api/gameApi'
import { useDebounce, useDisplayPrice } from '@/shared/hooks'
import { useTranslation } from '@/shared/i18n'
import { getDiscountedPrice, isFree, cn } from '@/shared/utils'
import type { Game } from '@/shared/types'

interface SearchPaletteProps {
  open: boolean
  initialQuery?: string
  onClose: () => void
}

const RECENT_STORAGE_KEY = 'nuuvallace-recent-searches'

function loadRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as string[]).slice(0, 5) : []
  } catch {
    return []
  }
}

export function SearchPalette({ open, initialQuery = '', onClose }: SearchPaletteProps) {
  const { t } = useTranslation()
  const { formatBrl } = useDisplayPrice()
  const navigate = useNavigate()

  const [query, setQuery] = useState(initialQuery)
  const [activeIndex, setActiveIndex] = useState(0)
  const [recentSearches, setRecentSearches] = useState<string[]>(loadRecentSearches)
  const inputRef = useRef<HTMLInputElement>(null)

  const debouncedQuery = useDebounce(query, 120)

  const results: Game[] = useMemo(() => {
    if (!debouncedQuery.trim()) return []
    return searchGamesInstant(debouncedQuery, 7)
  }, [debouncedQuery])

  useEffect(() => {
    if (!open) return
    const timer = setTimeout(() => inputRef.current?.focus(), 30)
    return () => clearTimeout(timer)
  }, [open])

  const saveRecent = useCallback((term: string) => {
    const clean = term.trim()
    if (!clean) return
    setRecentSearches(prev => {
      const updated = [clean, ...prev.filter(item => item.toLowerCase() !== clean.toLowerCase())].slice(0, 5)
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(updated))
      } catch {
        // Ignore storage errors
      }
      return updated
    })
  }, [])

  const clearRecent = useCallback(() => {
    setRecentSearches([])
    try {
      localStorage.removeItem(RECENT_STORAGE_KEY)
    } catch {
      // Ignore
    }
  }, [])

  const goToGame = useCallback(
    (game: Game) => {
      saveRecent(game.title)
      onClose()
      navigate(`/game/${game.slug}`)
    },
    [navigate, onClose, saveRecent]
  )

  const submitCatalogSearch = useCallback(
    (term: string) => {
      const clean = term.trim()
      if (!clean) return
      saveRecent(clean)
      onClose()
      navigate(`/?search=${encodeURIComponent(clean)}`)
    },
    [navigate, onClose, saveRecent]
  )

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
      return
    }

    if (results.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIndex(prev => (prev + 1) % results.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIndex(prev => (prev - 1 + results.length) % results.length)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        const selected = results[activeIndex] ?? results[0]
        if (selected) goToGame(selected)
      }
    } else if (e.key === 'Enter' && query.trim()) {
      e.preventDefault()
      submitCatalogSearch(query)
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center pt-[10vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label={t('search.title')}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div
        className="relative w-full max-w-2xl rounded-2xl bg-surface-800 border border-surface-700 shadow-2xl overflow-hidden animate-scale-in"
        onKeyDown={handleKeyDown}
      >
        {/* Input bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-surface-700">
          <Search className="w-5 h-5 text-brand-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={e => {
              setQuery(e.target.value)
              setActiveIndex(0)
            }}
            placeholder={t('search.placeholder')}
            aria-label={t('search.placeholder')}
            className="flex-1 bg-transparent text-surface-100 placeholder-surface-500 text-sm sm:text-base focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setActiveIndex(0)
                inputRef.current?.focus()
              }}
              className="p-1 rounded-md text-surface-400 hover:text-surface-100"
              aria-label={t('filter.clear')}
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 text-xs font-mono rounded bg-surface-700 text-surface-300 hover:text-surface-100"
          >
            Esc
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[60vh] overflow-y-auto p-3">
          {!debouncedQuery.trim() && recentSearches.length > 0 && (
            <div className="mb-2">
              <div className="flex items-center justify-between px-2 py-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-400">
                  {t('search.recent')}
                </span>
                <button
                  type="button"
                  onClick={clearRecent}
                  className="text-xs text-surface-400 hover:text-brand-400 transition-colors"
                >
                  {t('search.clearRecent')}
                </button>
              </div>
              <div className="space-y-1">
                {recentSearches.map(term => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-surface-200 hover:bg-surface-700/70 transition-colors text-left"
                  >
                    <Clock className="w-4 h-4 text-surface-500 shrink-0" />
                    <span className="truncate flex-1">{term}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-surface-500" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {!debouncedQuery.trim() && recentSearches.length === 0 && (
            <div className="py-8 text-center text-sm text-surface-400 flex flex-col items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-400" />
              <p>{t('search.placeholder')}</p>
            </div>
          )}

          {debouncedQuery.trim() && results.length === 0 && (
            <div className="py-8 text-center text-sm text-surface-400">
              {t('search.noResults', { query: debouncedQuery.trim() })}
            </div>
          )}

          {results.length > 0 && (
            <div className="space-y-1" role="listbox" aria-label={t('search.results')}>
              <div className="flex items-center justify-between px-2 py-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-400">
                  {t('search.results')} ({results.length})
                </span>
                <button
                  type="button"
                  onClick={() => submitCatalogSearch(query)}
                  className="text-xs text-brand-400 hover:underline"
                >
                  {t('hero.explore')} →
                </button>
              </div>

              {results.map((game, index) => {
                const hasDiscount = game.discountPercent > 0
                const finalPrice = hasDiscount ? getDiscountedPrice(game.price, game.discountPercent) : game.price
                const free = isFree(game.price)

                return (
                  <button
                    key={game.id}
                    type="button"
                    role="option"
                    aria-selected={index === activeIndex}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => goToGame(game)}
                    className={cn(
                      'w-full flex items-center gap-3 p-2.5 rounded-xl transition-colors text-left',
                      index === activeIndex ? 'bg-brand-600/20 border border-brand-500/40' : 'hover:bg-surface-700/60 border border-transparent'
                    )}
                  >
                    <img
                      src={game.coverImage}
                      alt={game.title}
                      className="w-16 h-9 object-cover rounded-md shrink-0 bg-surface-900"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-surface-100 truncate">{game.title}</p>
                      <p className="text-xs text-surface-400 truncate">
                        {game.developer} · {game.tags.slice(0, 2).join(', ')}
                      </p>
                    </div>
                    <div className="text-right shrink-0 tabular-nums font-mono text-xs">
                      {free ? (
                        <span className="text-accent-emerald font-bold">{t('game.free')}</span>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          {hasDiscount && (
                            <span className="px-1.5 py-0.5 rounded bg-accent-emerald text-white font-bold">
                              -{game.discountPercent}%
                            </span>
                          )}
                          <span className="text-surface-100 font-semibold">{formatBrl(finalPrice)}</span>
                        </div>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Footer hints */}
        <div className="px-4 py-2 bg-surface-900/80 border-t border-surface-700 text-[11px] text-surface-400 flex items-center justify-between">
          <span>{t('search.hints')}</span>
        </div>
      </div>
    </div>
  )
}
