import { memo } from 'react'
import { Link } from 'react-router'
import { Heart, ShoppingCart, Check } from 'lucide-react'
import type { Game } from '@/shared/types'
import { LazyImage, PlatformIcon } from '@/shared/components'
import { cn, getDiscountedPrice, formatDiscount, isFree } from '@/shared/utils'
import { useTranslation } from '@/shared/i18n'
import { useDisplayPrice } from '@/shared/hooks'
import { useWishlistStore } from '@/features/wishlist/store'
import { useCartStore } from '@/features/cart/store'
import { useToastStore } from '@/shared/stores/toastStore'

interface GameCardProps {
  game: Game
  viewMode?: 'grid' | 'list'
}

/**
 * Game card component — memoized to prevent unnecessary re-renders.
 */
export const GameCard = memo(function GameCard({ game, viewMode = 'grid' }: GameCardProps) {
  const { t, locale } = useTranslation()
  const { formatBrl } = useDisplayPrice()
  const isInWishlist = useWishlistStore(state => state.items.some(item => item.id === game.id))
  const addToWishlist = useWishlistStore(state => state.addItem)
  const removeFromWishlist = useWishlistStore(state => state.removeItem)

  const isInCart = useCartStore(state => state.items.some(item => item.game.id === game.id))
  const addToCart = useCartStore(state => state.addItem)
  const addToast = useToastStore(state => state.addToast)

  const hasDiscount = game.discountPercent > 0
  const finalPrice = hasDiscount ? getDiscountedPrice(game.price, game.discountPercent) : game.price
  const free = isFree(game.price)

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isInWishlist) {
      removeFromWishlist(game.id)
      addToast(t('wishlist.removedToast', { title: game.title }), 'info')
    } else {
      addToWishlist(game)
      addToast(t('wishlist.addedToast', { title: game.title }), 'success')
    }
  }

  const handleQuickCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isInCart) return
    addToCart(game)
    addToast(t('toast.addedToCart', { title: game.title }), 'success')
  }

  const shortDesc = locale === 'en' && game.shortDescriptionEn ? game.shortDescriptionEn : game.shortDescription

  if (viewMode === 'list') {
    return (
      <article className="group relative flex flex-col sm:flex-row items-stretch rounded-xl overflow-hidden bg-surface-800 border border-surface-700/50 card-hover animate-fade-in">
        <Link
          to={`/game/${game.slug}`}
          className="sm:w-56 shrink-0 relative aspect-video overflow-hidden"
          aria-label={`${game.title} — ${free ? t('game.free') : formatBrl(finalPrice)}`}
        >
          <LazyImage
            src={game.coverImage}
            steamAppId={game.steamAppId}
            alt={`${game.title} cover art`}
            className="w-full h-full"
          />
          {hasDiscount && (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-accent-emerald text-white text-xs font-bold font-mono shadow-lg">
              {formatDiscount(game.discountPercent)}
            </span>
          )}
        </Link>

        <div className="flex-1 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Link
                to={`/game/${game.slug}`}
                className="font-display font-semibold text-surface-100 text-base hover:text-brand-300 transition-colors truncate"
              >
                {game.title}
              </Link>
              {game.metacriticScore && (
                <span
                  className={cn(
                    'px-1.5 py-0.5 rounded text-[11px] font-bold font-mono shrink-0',
                    game.metacriticScore >= 85
                      ? 'bg-accent-emerald text-white'
                      : game.metacriticScore >= 70
                        ? 'bg-accent-amber text-slate-900'
                        : 'bg-accent-rose text-white'
                  )}
                >
                  {game.metacriticScore}
                </span>
              )}
            </div>
            <p className="text-surface-400 text-xs mt-0.5">{game.developer}</p>
            <p className="text-surface-300 text-xs mt-1.5 line-clamp-1">{shortDesc}</p>
            <div className="flex items-center gap-2 mt-2 text-surface-500">
              {game.platforms.slice(0, 5).map(platform => (
                <span key={platform} title={t(`platform.${platform}`)}>
                  <PlatformIcon platform={platform} label={t(`platform.${platform}`)} />
                </span>
              ))}
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 tabular-nums">
              {free ? (
                <span className="text-accent-emerald font-bold text-sm font-mono">{t('game.free')}</span>
              ) : (
                <>
                  {hasDiscount && (
                    <span className="text-surface-500 text-xs line-through font-mono">
                      {formatBrl(game.price)}
                    </span>
                  )}
                  <span className="text-surface-100 font-bold text-base font-mono">
                    {formatBrl(finalPrice)}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleQuickCart}
                disabled={isInCart}
                className={cn(
                  'p-2 rounded-lg transition-colors',
                  isInCart
                    ? 'bg-accent-emerald/15 text-accent-emerald cursor-default'
                    : 'bg-brand-600/15 text-brand-400 hover:bg-brand-600 hover:text-white'
                )}
                aria-label={isInCart ? t('game.inCart') : t('game.addToCart')}
                title={isInCart ? t('game.inCart') : t('game.addToCart')}
              >
                {isInCart ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={handleWishlistToggle}
                className={cn(
                  'p-2 rounded-lg transition-colors',
                  isInWishlist
                    ? 'bg-accent-rose/20 text-accent-rose'
                    : 'bg-surface-700/70 text-surface-300 hover:text-accent-rose'
                )}
                aria-label={isInWishlist ? t('game.removeFromWishlist') : t('game.addToWishlist')}
              >
                <Heart className={cn('w-4 h-4', isInWishlist && 'fill-current')} />
              </button>
            </div>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="group relative rounded-xl overflow-hidden bg-surface-800 border border-surface-700/40 card-hover animate-fade-in">
      <Link
        to={`/game/${game.slug}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-inset rounded-xl"
        aria-label={`${game.title} — ${free ? t('game.free') : formatBrl(finalPrice)}`}
      >
        {/* Cover Image */}
        <div className="relative aspect-video overflow-hidden">
          <LazyImage
            src={game.coverImage}
            steamAppId={game.steamAppId}
            alt={`${game.title} cover art`}
            className="w-full h-full"
          />

          {/* Discount Badge */}
          {hasDiscount && (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-accent-emerald text-white text-xs font-bold font-mono shadow-lg">
              {formatDiscount(game.discountPercent)}
            </span>
          )}

          {/* Metacritic Badge */}
          {game.metacriticScore && (
            <span
              className={cn(
                'absolute top-2 right-2 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold font-mono shadow-lg',
                game.metacriticScore >= 85
                  ? 'bg-accent-emerald text-white'
                  : game.metacriticScore >= 70
                    ? 'bg-accent-amber text-slate-900'
                    : 'bg-accent-rose text-white'
              )}
            >
              {game.metacriticScore}
            </span>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-display font-semibold text-surface-100 text-sm leading-tight truncate group-hover:text-brand-300 transition-colors">
            {game.title}
          </h3>

          <p className="text-surface-400 text-xs mt-1 line-clamp-1">
            {game.developer}
          </p>

          {/* Platform icons */}
          <div className="flex items-center gap-1.5 mt-2 text-surface-500">
            {game.platforms.slice(0, 4).map(platform => (
              <span key={platform} title={t(`platform.${platform}`)}>
                <PlatformIcon platform={platform} label={t(`platform.${platform}`)} />
              </span>
            ))}
            {game.platforms.length > 4 && (
              <span className="text-[10px] text-surface-500">+{game.platforms.length - 4}</span>
            )}
          </div>

          {/* Price */}
          <div className="flex items-center gap-2 mt-3 pr-16 tabular-nums">
            {free ? (
              <span className="text-accent-emerald font-bold text-sm font-mono">{t('game.free')}</span>
            ) : (
              <>
                {hasDiscount && (
                  <span className="text-surface-500 text-xs line-through font-mono">
                    {formatBrl(game.price)}
                  </span>
                )}
                <span className="text-surface-100 font-bold text-sm font-mono">
                  {formatBrl(finalPrice)}
                </span>
              </>
            )}
          </div>
        </div>
      </Link>

      {/* Floating Quick Actions (Always accessible on touch; animated on hover on desktop) */}
      <div className="absolute bottom-3.5 right-3.5 flex items-center gap-1.5 z-10">
        <button
          type="button"
          onClick={handleQuickCart}
          disabled={isInCart}
          className={cn(
            'p-2 rounded-full transition-all duration-200',
            isInCart
              ? 'bg-accent-emerald/20 text-accent-emerald opacity-100 cursor-default'
              : 'bg-surface-700/85 text-surface-200 hover:bg-brand-600 hover:text-white opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100'
          )}
          aria-label={isInCart ? t('game.inCart') : t('game.addToCart')}
          title={isInCart ? t('game.inCart') : t('game.addToCart')}
        >
          {isInCart ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={handleWishlistToggle}
          className={cn(
            'p-2 rounded-full transition-all duration-200',
            isInWishlist
              ? 'bg-accent-rose/20 text-accent-rose opacity-100 hover:bg-accent-rose/30'
              : 'bg-surface-700/85 text-surface-300 hover:text-accent-rose hover:bg-surface-600/85 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100'
          )}
          aria-label={isInWishlist ? t('game.removeFromWishlist') : t('game.addToWishlist')}
        >
          <Heart className={cn('w-4 h-4', isInWishlist && 'fill-current')} />
        </button>
      </div>
    </article>
  )
})
