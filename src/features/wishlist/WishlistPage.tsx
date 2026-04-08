import { Link } from 'react-router'
import { Heart, Trash2, ShoppingCart } from 'lucide-react'
import { useWishlistStore } from './store'
import { useCartStore } from '@/features/cart/store'
import { useTranslation } from '@/shared/i18n'
import { LazyImage, EmptyState } from '@/shared/components'
import { formatPrice, getDiscountedPrice, formatDiscount, isFree, cn } from '@/shared/utils'

export function WishlistPage() {
  const { t } = useTranslation()
  const items = useWishlistStore(s => s.items)
  const removeItem = useWishlistStore(s => s.removeItem)
  const addToCart = useCartStore(s => s.addItem)
  const isInCart = useCartStore(s => s.isInCart)

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
        <h1 className="text-2xl font-bold text-surface-100 mb-6">{t('wishlist.title')}</h1>
        <EmptyState
          title={t('wishlist.empty')}
          description={t('wishlist.emptyDesc')}
          icon={<Heart className="w-8 h-8 text-surface-400" />}
          action={{ label: t('cart.continueShopping'), onClick: () => window.location.href = '/' }}
        />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-surface-100 mb-6">{t('wishlist.title')}</h1>

      <div className="space-y-3">
        {items.map(game => {
          const hasDiscount = game.discountPercent > 0
          const finalPrice = hasDiscount ? getDiscountedPrice(game.price, game.discountPercent) : game.price
          const free = isFree(game.price)
          const inCart = isInCart(game.id)

          return (
            <article
              key={game.id}
              className="flex items-center gap-4 p-4 rounded-xl bg-surface-800 border border-surface-700/50 animate-fade-in"
            >
              <Link to={`/game/${game.slug}`} className="shrink-0">
                <LazyImage src={game.coverImage} alt={game.title} className="w-24 h-14 rounded-lg" />
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/game/${game.slug}`}
                  className="text-surface-100 font-medium text-sm hover:text-brand-300 transition-colors truncate block"
                >
                  {game.title}
                </Link>
                <div className="flex items-center gap-2 mt-0.5">
                  {hasDiscount && (
                    <span className="px-1.5 py-0.5 rounded bg-accent-emerald text-white text-[10px] font-bold">
                      {formatDiscount(game.discountPercent)}
                    </span>
                  )}
                  <span className="text-surface-200 text-sm font-medium">
                    {free ? t('game.free') : formatPrice(finalPrice)}
                  </span>
                  {hasDiscount && (
                    <span className="text-surface-500 text-xs line-through">{formatPrice(game.price)}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => !inCart && addToCart(game)}
                  disabled={inCart}
                  className={cn(
                    'p-2 rounded-lg transition-colors',
                    inCart
                      ? 'text-surface-600 cursor-default'
                      : 'text-surface-400 hover:text-brand-400 hover:bg-brand-400/10'
                  )}
                  aria-label={inCart ? t('game.inCart') : t('game.addToCart')}
                  title={inCart ? t('game.inCart') : t('game.addToCart')}
                >
                  <ShoppingCart className="w-4 h-4" />
                </button>
                <button
                  onClick={() => removeItem(game.id)}
                  className="p-2 rounded-lg text-surface-500 hover:text-accent-rose hover:bg-accent-rose/10 transition-colors"
                  aria-label={`${t('cart.remove')} ${game.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
