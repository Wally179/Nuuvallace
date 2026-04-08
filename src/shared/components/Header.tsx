import { Link, useNavigate } from 'react-router'
import { ShoppingCart, Heart, Search, Sun, Moon, Globe, Gamepad2, X } from 'lucide-react'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useTranslation } from '@/shared/i18n'
import { useTheme } from '@/shared/theme'
import { useCartStore } from '@/features/cart/store'
import { useWishlistStore } from '@/features/wishlist/store'
import { cn } from '@/shared/utils'

export function Header() {
  const { t, locale, setLocale } = useTranslation()
  const { theme, toggleTheme } = useTheme()
  const cartItemCount = useCartStore(state => state.items.length)
  const wishlistCount = useWishlistStore(state => state.items.length)
  const navigate = useNavigate()

  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Ctrl+K shortcut to focus search
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(true)
        setTimeout(() => searchInputRef.current?.focus(), 100)
      }
      if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false)
        setSearchQuery('')
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [searchOpen])

  const handleSearchSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      const query = searchQuery.trim()
      if (query) {
        navigate(`/?search=${encodeURIComponent(query)}`)
      } else {
        navigate(`/`)
      }
      setSearchOpen(false)
    },
    [searchQuery, navigate]
  )

  return (
    <header className="sticky top-0 z-50 glass" role="banner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            onClick={() => {
              setSearchQuery('')
              setSearchOpen(false)
            }}
            className="flex items-center gap-2 group"
            aria-label="Nuuvallace Home"
          >
            <Gamepad2 className="w-7 h-7 text-brand-400 group-hover:text-brand-300 transition-colors" />
            <span className="text-xl font-bold gradient-text hidden sm:block">
              Nuuvallace
            </span>
          </Link>

          {/* Desktop Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <form onSubmit={handleSearchSubmit} className="w-full relative" role="search">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('nav.search')}
                aria-label={t('nav.search')}
                className="w-full pl-10 pr-16 py-2 rounded-lg bg-surface-800 dark:bg-surface-800 border border-surface-700 text-surface-100 placeholder-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all text-sm"
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono text-surface-500 bg-surface-700 rounded border border-surface-600">
                {t('nav.searchShortcut')}
              </kbd>
            </form>
          </div>

          {/* Actions */}
          <nav className="flex items-center gap-1" aria-label="Main navigation">
            {/* Mobile search toggle */}
            <button
              onClick={() => {
                setSearchOpen(!searchOpen)
                if (!searchOpen) setTimeout(() => searchInputRef.current?.focus(), 100)
              }}
              className="md:hidden p-2 rounded-lg text-surface-300 hover:text-surface-100 hover:bg-surface-700 transition-colors"
              aria-label={t('nav.search')}
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Language toggle */}
            <button
              onClick={() => setLocale(locale === 'en' ? 'pt' : 'en')}
              className="p-2 rounded-lg text-surface-300 hover:text-surface-100 hover:bg-surface-700 transition-colors"
              aria-label={`${t('common.language')}: ${locale === 'en' ? 'Português' : 'English'}`}
              title={locale === 'en' ? 'Português' : 'English'}
            >
              <Globe className="w-5 h-5" />
            </button>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-surface-300 hover:text-surface-100 hover:bg-surface-700 transition-colors"
              aria-label={theme === 'dark' ? t('common.lightMode') : t('common.darkMode')}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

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

        {/* Mobile Search Bar (expandable) */}
        {searchOpen && (
          <div className="md:hidden pb-3 animate-slide-up">
            <form onSubmit={handleSearchSubmit} className="relative" role="search">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('nav.search')}
                aria-label={t('nav.search')}
                className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-surface-800 border border-surface-700 text-surface-100 placeholder-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
              />
              <button
                type="button"
                onClick={() => { setSearchOpen(false); setSearchQuery('') }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-200"
                aria-label={t('common.close')}
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </header>
  )
}
