import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router'
import { ArrowLeft, ShoppingCart, Heart, Star, Calendar, Code, Building2, Monitor, Gamepad, Apple, Terminal } from 'lucide-react'
import { getGameBySlug } from '@/api/gameApi'
import type { Game, Platform } from '@/shared/types'
import { useTranslation } from '@/shared/i18n'
import { LazyImage, Skeleton, ErrorState } from '@/shared/components'
import { formatPrice, getDiscountedPrice, formatDiscount, isFree, cn } from '@/shared/utils'
import { useCartStore } from '@/features/cart/store'
import { useWishlistStore } from '@/features/wishlist/store'

const platformIcons: Record<Platform, React.ReactNode> = {
  pc: <Monitor className="w-4 h-4" />,
  playstation: <Gamepad className="w-4 h-4" />,
  xbox: <Gamepad className="w-4 h-4" />,
  nintendo: <Gamepad className="w-4 h-4" />,
  mac: <Apple className="w-4 h-4" />,
  linux: <Terminal className="w-4 h-4" />,
}

export function GameDetailsPage() {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useTranslation()
  const [game, setGame] = useState<Game | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'minimum' | 'recommended'>('minimum')
  const [selectedScreenshot, setSelectedScreenshot] = useState(0)

  const addToCart = useCartStore(s => s.addItem)
  const isInCart = useCartStore(s => slug ? s.items.some(i => i.game.slug === slug) : false)
  const addToWishlist = useWishlistStore(s => s.addItem)
  const removeFromWishlist = useWishlistStore(s => s.removeItem)
  const isInWishlist = useWishlistStore(s => game ? s.isInWishlist(game.id) : false)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    setError(null)
    getGameBySlug(slug)
      .then(result => {
        if (!result) setError('Game not found')
        else setGame(result)
      })
      .catch(() => setError('Failed to load game'))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64 sm:h-96 w-full rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton variant="text" lines={4} />
          </div>
          <Skeleton className="h-48 rounded-xl" />
        </div>
      </div>
    )
  }

  if (error || !game) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <ErrorState message={error || 'Game not found'} onRetry={() => window.location.reload()} />
      </div>
    )
  }

  const hasDiscount = game.discountPercent > 0
  const finalPrice = hasDiscount ? getDiscountedPrice(game.price, game.discountPercent) : game.price
  const free = isFree(game.price)

  const reqFields = [
    { key: 'os', label: t('game.os') },
    { key: 'processor', label: t('game.processor') },
    { key: 'memory', label: t('game.memory') },
    { key: 'graphics', label: t('game.graphics') },
    { key: 'storage', label: t('game.storage') },
  ] as const

  return (
    <div className="animate-fade-in">
      {/* Sticky Back Navigation */}
      <div className="sticky top-16 z-40 bg-surface-950/80 backdrop-blur-md border-b border-surface-800 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-surface-300 hover:text-brand-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('game.backToCatalog')}
          </Link>
        </div>
      </div>

      {/* Hero */}
      <section className="relative h-64 sm:h-80 lg:h-96 overflow-hidden">
        <LazyImage
          src={game.headerImage}
          alt={`${game.title} header`}
          className="w-full h-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface-950 via-surface-950/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 max-w-7xl mx-auto">
          <h1 className="text-2xl sm:text-4xl font-bold text-white">{game.title}</h1>
          <p className="text-surface-300 mt-1">{game.developer}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Screenshots */}
            {game.screenshots.length > 0 && (
              <section aria-labelledby="screenshots-heading">
                <h2 id="screenshots-heading" className="text-lg font-semibold text-surface-100 mb-3">
                  {t('game.screenshots')}
                </h2>
                <div className="rounded-xl overflow-hidden">
                  <LazyImage
                    src={game.screenshots[selectedScreenshot].url}
                    alt={game.screenshots[selectedScreenshot].alt}
                    className="w-full aspect-video"
                  />
                </div>
                {game.screenshots.length > 1 && (
                  <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
                    {game.screenshots.map((ss, i) => (
                      <button
                        key={ss.id}
                        onClick={() => setSelectedScreenshot(i)}
                        className={cn(
                          'shrink-0 w-24 h-14 rounded-md overflow-hidden border-2 transition-all',
                          i === selectedScreenshot
                            ? 'border-brand-500 opacity-100'
                            : 'border-transparent opacity-60 hover:opacity-80'
                        )}
                        aria-label={`Screenshot ${i + 1}`}
                      >
                        <img src={ss.url} alt={ss.alt} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Description */}
            <section aria-labelledby="description-heading">
              <h2 id="description-heading" className="text-lg font-semibold text-surface-100 mb-3">
                {t('game.description')}
              </h2>
              <p className="text-surface-300 leading-relaxed">{game.description}</p>
            </section>

            {/* System Requirements */}
            <section aria-labelledby="sysreq-heading">
              <h2 id="sysreq-heading" className="text-lg font-semibold text-surface-100 mb-3">
                {t('game.systemRequirements')}
              </h2>
              <div className="flex gap-1 mb-4" role="tablist">
                {(['minimum', 'recommended'] as const).map(tab => (
                  <button
                    key={tab}
                    role="tab"
                    aria-selected={activeTab === tab}
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                      activeTab === tab
                        ? 'bg-brand-600 text-white'
                        : 'bg-surface-800 text-surface-400 hover:text-surface-200'
                    )}
                  >
                    {t(`game.${tab}`)}
                  </button>
                ))}
              </div>
              <div
                role="tabpanel"
                className="bg-surface-800 rounded-xl p-4 space-y-3"
              >
                {reqFields.map(({ key, label }) => (
                  <div key={key} className="flex flex-col sm:flex-row sm:gap-4">
                    <span className="text-surface-400 text-sm font-medium sm:w-28 shrink-0">{label}</span>
                    <span className="text-surface-200 text-sm">
                      {game.systemRequirements[activeTab][key]}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            {/* Price Card */}
            <div className="sticky top-20 bg-surface-800 rounded-xl p-5 border border-surface-700/50 space-y-4">
              {/* Cover */}
              <LazyImage
                src={game.coverImage}
                alt={game.title}
                className="w-full aspect-video rounded-lg"
              />

              {/* Price */}
              <div className="flex items-center gap-3">
                {hasDiscount && (
                  <span className="px-2 py-0.5 rounded bg-accent-emerald text-white text-sm font-bold">
                    {formatDiscount(game.discountPercent)}
                  </span>
                )}
                <div className="flex items-baseline gap-2">
                  {hasDiscount && (
                    <span className="text-surface-500 line-through text-sm">{formatPrice(game.price)}</span>
                  )}
                  <span className="text-2xl font-bold text-surface-100">
                    {free ? t('game.free') : formatPrice(finalPrice)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <button
                  onClick={() => !isInCart && addToCart(game)}
                  disabled={isInCart}
                  className={cn(
                    'w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold transition-colors',
                    isInCart
                      ? 'bg-surface-700 text-surface-400 cursor-default'
                      : 'bg-brand-600 hover:bg-brand-700 text-white'
                  )}
                >
                  <ShoppingCart className="w-5 h-5" />
                  {isInCart ? t('game.inCart') : t('game.addToCart')}
                </button>

                <button
                  onClick={() => isInWishlist ? removeFromWishlist(game.id) : addToWishlist(game)}
                  className={cn(
                    'w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors border',
                    isInWishlist
                      ? 'border-accent-rose/30 text-accent-rose bg-accent-rose/10 hover:bg-accent-rose/20'
                      : 'border-surface-600 text-surface-200 hover:bg-surface-700'
                  )}
                >
                  <Heart className={cn('w-5 h-5', isInWishlist && 'fill-current')} />
                  {isInWishlist ? t('game.removeFromWishlist') : t('game.addToWishlist')}
                </button>
              </div>

              {/* Meta info */}
              <div className="space-y-3 pt-3 border-t border-surface-700">
                {game.metacriticScore && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-surface-400 flex items-center gap-1">
                      <Star className="w-4 h-4" />
                      {t('game.metacritic')}
                    </span>
                    <span className={cn(
                      'font-bold',
                      game.metacriticScore >= 85 ? 'text-accent-emerald' :
                      game.metacriticScore >= 70 ? 'text-accent-amber' : 'text-accent-rose'
                    )}>
                      {game.metacriticScore}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between text-sm">
                  <span className="text-surface-400 flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {t('game.releaseDate')}
                  </span>
                  <span className="text-surface-200">
                    {new Date(game.releaseDate).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-surface-400 flex items-center gap-1">
                    <Code className="w-4 h-4" />
                    {t('game.developer')}
                  </span>
                  <span className="text-surface-200">{game.developer}</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-surface-400 flex items-center gap-1">
                    <Building2 className="w-4 h-4" />
                    {t('game.publisher')}
                  </span>
                  <span className="text-surface-200">{game.publisher}</span>
                </div>
              </div>

              {/* Platforms */}
              <div className="pt-3 border-t border-surface-700">
                <h4 className="text-sm text-surface-400 mb-2">{t('game.platforms')}</h4>
                <div className="flex flex-wrap gap-2">
                  {game.platforms.map(p => (
                    <span
                      key={p}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-700 text-surface-200 text-xs"
                    >
                      {platformIcons[p]}
                      {t(`platform.${p}`)}
                    </span>
                  ))}
                </div>
              </div>

              {/* Genres */}
              <div className="pt-3 border-t border-surface-700">
                <h4 className="text-sm text-surface-400 mb-2">{t('game.genres')}</h4>
                <div className="flex flex-wrap gap-1.5">
                  {game.genres.map(g => (
                    <Link
                      key={g}
                      to={`/?genres=${g}`}
                      className="px-2.5 py-1 rounded-full bg-brand-600/20 text-brand-300 text-xs hover:bg-brand-600/30 transition-colors"
                    >
                      {t(`genre.${g}`)}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div className="pt-3 border-t border-surface-700">
                <div className="flex flex-wrap gap-1.5">
                  {game.tags.map(tag => (
                    <span key={tag} className="px-2 py-0.5 rounded bg-surface-700/50 text-surface-400 text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
