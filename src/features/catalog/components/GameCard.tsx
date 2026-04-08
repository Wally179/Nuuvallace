import { memo } from 'react'
import { Link } from 'react-router'
import { Heart, Monitor, Gamepad, Apple, Terminal } from 'lucide-react'
import type { Game, Platform } from '@/shared/types'
import { LazyImage } from '@/shared/components'
import { cn, formatPrice, getDiscountedPrice, formatDiscount, isFree } from '@/shared/utils'
import { useTranslation } from '@/shared/i18n'
import { useWishlistStore } from '@/features/wishlist/store'

interface GameCardProps {
  game: Game
}

const platformIcons: Record<Platform, React.ReactNode> = {
  pc: <Monitor className="w-3.5 h-3.5" aria-label="PC" />,
  playstation: <Gamepad className="w-3.5 h-3.5" aria-label="PlayStation" />,
  xbox: <Gamepad className="w-3.5 h-3.5" aria-label="Xbox" />,
  nintendo: <Gamepad className="w-3.5 h-3.5" aria-label="Nintendo" />,
  mac: <Apple className="w-3.5 h-3.5" aria-label="Mac" />,
  linux: <Terminal className="w-3.5 h-3.5" aria-label="Linux" />,
}

/**
 * Game card component — memoized to prevent unnecessary re-renders.
 * Each card in the grid re-renders only if its own game data changes,
 * not when sibling cards or parent state changes.
 */
export const GameCard = memo(function GameCard({ game }: GameCardProps) {
  const { t } = useTranslation()
  const isInWishlist = useWishlistStore(state => state.isInWishlist(game.id))
  const addToWishlist = useWishlistStore(state => state.addItem)
  const removeFromWishlist = useWishlistStore(state => state.removeItem)

  const hasDiscount = game.discountPercent > 0
  const finalPrice = hasDiscount ? getDiscountedPrice(game.price, game.discountPercent) : game.price
  const free = isFree(game.price)

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isInWishlist) {
      removeFromWishlist(game.id)
    } else {
      addToWishlist(game)
    }
  }

  return (
    <article className="group relative rounded-xl overflow-hidden bg-surface-800 dark:bg-surface-800 card-hover animate-fade-in">
      <Link
        to={`/game/${game.slug}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-inset rounded-xl"
        aria-label={`${game.title} — ${free ? t('game.free') : formatPrice(finalPrice)}`}
      >
        {/* Cover Image */}
        <div className="relative aspect-video overflow-hidden">
          <LazyImage
            src={game.coverImage}
            alt={`${game.title} cover art`}
            className="w-full h-full"
          />

          {/* Discount Badge */}
          {hasDiscount && (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-accent-emerald text-white text-xs font-bold shadow-lg">
              {formatDiscount(game.discountPercent)}
            </span>
          )}

          {/* Metacritic Badge */}
          {game.metacriticScore && (
            <span
              className={cn(
                'absolute top-2 right-2 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shadow-lg',
                game.metacriticScore >= 85
                  ? 'bg-accent-emerald text-white'
                  : game.metacriticScore >= 70
                    ? 'bg-accent-amber text-surface-900'
                    : 'bg-accent-rose text-white'
              )}
            >
              {game.metacriticScore}
            </span>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-surface-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-semibold text-surface-100 text-sm leading-tight truncate group-hover:text-brand-300 transition-colors">
            {game.title}
          </h3>

          <p className="text-surface-400 text-xs mt-1 line-clamp-1">
            {game.developer}
          </p>

          {/* Platform icons */}
          <div className="flex items-center gap-1.5 mt-2 text-surface-500">
            {game.platforms.slice(0, 4).map(platform => (
              <span key={platform} title={t(`platform.${platform}`)}>
                {platformIcons[platform]}
              </span>
            ))}
            {game.platforms.length > 4 && (
              <span className="text-[10px] text-surface-500">+{game.platforms.length - 4}</span>
            )}
          </div>

          {/* Price */}
          <div className="flex items-center gap-2 mt-3">
            {free ? (
              <span className="text-accent-emerald font-bold text-sm">{t('game.free')}</span>
            ) : (
              <>
                {hasDiscount && (
                  <span className="text-surface-500 text-xs line-through">
                    {formatPrice(game.price)}
                  </span>
                )}
                <span className="text-surface-100 font-bold text-sm">
                  {formatPrice(finalPrice)}
                </span>
              </>
            )}
          </div>
        </div>
      </Link>

      {/* Wishlist button (floating) */}
      <button
        onClick={handleWishlistToggle}
        className={cn(
          'absolute bottom-4 right-4 p-2 rounded-full transition-all duration-200 z-10',
          'opacity-0 group-hover:opacity-100 focus-visible:opacity-100',
          isInWishlist
            ? 'bg-accent-rose/20 text-accent-rose hover:bg-accent-rose/30'
            : 'bg-surface-700/80 text-surface-300 hover:text-accent-rose hover:bg-surface-600/80'
        )}
        aria-label={isInWishlist ? t('game.removeFromWishlist') : t('game.addToWishlist')}
      >
        <Heart className={cn('w-4 h-4', isInWishlist && 'fill-current')} />
      </button>
    </article>
  )
})
