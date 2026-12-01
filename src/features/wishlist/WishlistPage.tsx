import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import { Heart, Trash2, ShoppingCart, Check } from 'lucide-react'
import { useWishlistStore } from './store'
import { useCartStore } from '@/features/cart/store'
import { useTranslation } from '@/shared/i18n'
import { useDisplayPrice } from '@/shared/hooks'
import { useToastStore } from '@/shared/stores/toastStore'
import { LazyImage, EmptyState } from '@/shared/components'
import { getDiscountedPrice, formatDiscount, isFree, cn } from '@/shared/utils'

export function WishlistPage() {
  const { t } = useTranslation()
  const { formatBrl } = useDisplayPrice()
  const navigate = useNavigate()
  const addToast = useToastStore(s => s.addToast)

  const items = useWishlistStore(s => s.items)
  const removeItem = useWishlistStore(s => s.removeItem)
  const cartItems = useCartStore(s => s.items)
  const addToCart = useCartStore(s => s.addItem)

  useEffect(() => {
    document.title = `Nuuvallace — ${t('wishlist.title')}`
  }, [t])

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
        <h1 className="font-display text-2xl font-bold text-surface-100 mb-6">{t('wishlist.title')}</h1>
        <EmptyState
          title={t('wishlist.empty')}
          description={t('wishlist.emptyDesc')}
          icon={<Heart className="w-8 h-8 text-surface-400" />}
          action={{ label: t('cart.continueShopping'), onClick: () => navigate('/') }}
        />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
      <h1 className="font-display text-2xl font-bold text-surface-100 mb-6">{t('wishlist.title')}</h1>

      <div className="space-y-3">
        {items.map(game => {
          const hasDiscount = game.discountPercent > 0
          const finalPrice = hasDiscount ? getDiscountedPrice(game.price, game.discountPercent) : game.price
          const free = isFree(game.price)
          const inCart = cartItems.some(ci => ci.game.id === game.id)

          return (
            <article
              key={game.id}
              className="flex items-center gap-4 p-4 rounded-xl bg-surface-800 border border-surface-700/50 animate-fade-in"
            >
              <Link to={`/game/${game.slug}`} className="shrink-0">
                <LazyImage
                  src={game.coverImage}
                  steamAppId={game.steamAppId}
                  alt={game.title}
                  className="w-24 h-14 rounded-lg"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/game/${game.slug}`}
                  className="text-surface-100 font-medium text-sm hover:text-brand-300 transition-colors truncate block"
                >
                  {game.title}
                </Link>
                <div className="flex items-center gap-2 mt-0.5 tabular-nums font-mono">
                  {hasDiscount && (
                    <span className="px-1.5 py-0.5 rounded bg-accent-emerald text-white text-[10px] font-bold">
                      {formatDiscount(game.discountPercent)}
                    </span>
                  )}
                  <span className={cn('text-sm font-medium', free ? 'text-accent-emerald' : 'text-surface-200')}>
                    {free ? t('game.free') : formatBrl(finalPrice)}
                  </span>
                  {hasDiscount && (
                    <span className="text-surface-500 text-xs line-through">{formatBrl(game.price)}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (!inCart) {
                      addToCart(game)
                      addToast(t('toast.addedToCart', { title: game.title }))
                    }
                  }}
                  disabled={inCart}
                  className={cn(
                    'p-2 rounded-lg transition-colors',
                    inCart
                      ? 'bg-accent-emerald/15 text-accent-emerald cursor-default'
                      : 'text-surface-400 hover:text-brand-400 hover:bg-brand-400/10'
                  )}
                  aria-label={inCart ? t('game.inCart') : t('game.addToCart')}
                  title={inCart ? t('game.inCart') : t('game.addToCart')}
                >
                  {inCart ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    removeItem(game.id)
                    addToast(t('wishlist.removedToast', { title: game.title }), 'info')
                  }}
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
