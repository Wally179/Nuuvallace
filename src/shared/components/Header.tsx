import { Link, NavLink, useNavigate } from 'react-router'
import { ShoppingCart, Heart, Search, Sun, Moon, Globe, Gamepad2, Flame, Library } from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'
import { useTranslation } from '@/shared/i18n'
import { useTheme } from '@/shared/theme'
import { useCartStore } from '@/features/cart/store'
import { useWishlistStore } from '@/features/wishlist/store'
import { useLibraryStore } from '@/features/library/store'
import { useCurrencyStore } from '@/shared/stores/currencyStore'
import { SearchPalette } from './SearchPalette'
import { cn } from '@/shared/utils'
import type { CurrencyCode } from '@/shared/types'

const CURRENCY_ORDER: CurrencyCode[] = ['BRL', 'USD', 'EUR']

export function Header() {
  const { t, locale, setLocale } = useTranslation()
  const { theme, toggleTheme } = useTheme()
  const cartItemCount = useCartStore(state => state.items.length)
  const wishlistCount = useWishlistStore(state => state.items.length)
  const libraryCount = useLibraryStore(state => state.entries.length)
  const currency = useCurrencyStore(state => state.currency)
  const setCurrency = useCurrencyStore(state => state.setCurrency)
  const navigate = useNavigate()

  const [paletteOpen, setPaletteOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Ctrl+K / Cmd+K shortcut opens Command Palette
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleDesktopSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      const query = searchQuery.trim()
      if (query) {
        navigate(`/?search=${encodeURIComponent(query)}`)
      } else {
        navigate('/')
      }
    },
    [searchQuery, navigate]
  )

  const cycleCurrency = () => {
    const idx = CURRENCY_ORDER.indexOf(currency)
    setCurrency(CURRENCY_ORDER[(idx + 1) % CURRENCY_ORDER.length])
  }

  return (
    <>
      <header className="sticky top-0 z-50 glass" role="banner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Logo + Nav Links */}
            <div className="flex items-center gap-5 shrink-0">
              <Link
                to="/"
                onClick={() => setSearchQuery('')}
                className="flex items-center gap-2 group"
                aria-label="Nuuvallace Home"
              >
                <Gamepad2 className="w-7 h-7 text-brand-400 group-hover:text-brand-300 transition-colors" />
                <span className="font-display text-xl font-bold gradient-text hidden sm:block">
                  Nuuvallace
                </span>
              </Link>

              <nav className="hidden lg:flex items-center gap-1" aria-label="Primary sections">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    cn(
                      'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                      isActive ? 'bg-brand-600/20 text-brand-400' : 'text-surface-300 hover:text-surface-100 hover:bg-surface-700/60'
                    )
                  }
                >
                  {t('nav.store')}
                </NavLink>
                <NavLink
                  to="/deals"
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                      isActive ? 'bg-accent-emerald/15 text-accent-emerald' : 'text-surface-300 hover:text-surface-100 hover:bg-surface-700/60'
                    )
                  }
                >
                  <Flame className="w-3.5 h-3.5 text-accent-amber" />
                  {t('nav.deals')}
                </NavLink>
              </nav>
            </div>

            {/* Desktop Search */}
            <div className="hidden md:flex flex-1 max-w-md mx-4">
              <form onSubmit={handleDesktopSubmit} className="w-full relative" role="search">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={t('nav.search')}
                  aria-label={t('nav.search')}
                  className="w-full pl-10 pr-20 py-2 rounded-lg bg-surface-800 border border-surface-700 text-surface-100 placeholder-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setPaletteOpen(true)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono text-surface-400 hover:text-surface-100 bg-surface-700 rounded border border-surface-600 transition-colors"
                  title={t('search.title')}
                >
                  {t('nav.searchShortcut')}
                </button>
              </form>
            </div>

            {/* Actions */}
            <nav className="flex items-center gap-1" aria-label="Main navigation">
              {/* Mobile/Command search trigger */}
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="md:hidden p-2 rounded-lg text-surface-300 hover:text-surface-100 hover:bg-surface-700 transition-colors"
                aria-label={t('nav.search')}
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Deals icon on mobile/tablet */}
              <Link
                to="/deals"
                className="lg:hidden p-2 rounded-lg text-surface-300 hover:text-surface-100 hover:bg-surface-700 transition-colors"
                aria-label={t('nav.deals')}
                title={t('nav.deals')}
              >
                <Flame className="w-5 h-5 text-accent-amber" />
              </Link>

              {/* Currency switcher */}
              <button
                type="button"
                onClick={cycleCurrency}
                className="px-2 py-1.5 rounded-lg text-xs font-mono font-semibold text-surface-200 hover:text-brand-400 hover:bg-surface-700/70 border border-surface-700/80 transition-colors"
                aria-label={`${t('currency.label')}: ${currency}`}
                title={`${t('currency.label')}: ${currency}`}
              >
                {currency}
              </button>

              {/* Language toggle */}
              <button
                type="button"
                onClick={() => setLocale(locale === 'en' ? 'pt' : 'en')}
                className="p-2 rounded-lg text-surface-300 hover:text-surface-100 hover:bg-surface-700 transition-colors flex items-center gap-1"
                aria-label={`${t('common.language')}: ${locale === 'en' ? 'Português' : 'English'}`}
                title={locale === 'en' ? 'Português' : 'English'}
              >
                <Globe className="w-4 h-4" />
                <span className="hidden sm:inline text-[11px] font-mono uppercase">{locale}</span>
              </button>

              {/* Theme toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-lg text-surface-300 hover:text-surface-100 hover:bg-surface-700 transition-colors"
                aria-label={theme === 'dark' ? t('common.lightMode') : t('common.darkMode')}
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              {/* Library */}
              <Link
                to="/library"
                className="relative p-2 rounded-lg text-surface-300 hover:text-surface-100 hover:bg-surface-700 transition-colors"
                aria-label={`${t('nav.library')} (${libraryCount})`}
                title={t('nav.library')}
              >
                <Library className="w-5 h-5" />
                {libraryCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-accent-emerald text-white text-[10px] font-bold flex items-center justify-center">
                    {libraryCount}
                  </span>
                )}
              </Link>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className="relative p-2 rounded-lg text-surface-300 hover:text-surface-100 hover:bg-surface-700 transition-colors"
                aria-label={`${t('nav.wishlist')} (${wishlistCount})`}
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-accent-rose text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                className="relative p-2 rounded-lg text-surface-300 hover:text-surface-100 hover:bg-surface-700 transition-colors"
                aria-label={`${t('nav.cart')} (${cartItemCount})`}
              >
                <ShoppingCart className="w-5 h-5" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {cartItemCount}
                  </span>
                )}
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <SearchPalette
        open={paletteOpen}
        initialQuery={searchQuery}
        onClose={() => setPaletteOpen(false)}
      />
    </>
  )
}
