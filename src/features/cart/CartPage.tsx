import { Link } from 'react-router'
import { Trash2, ShoppingBag, ArrowLeft } from 'lucide-react'
import { useCartStore } from './store'
import { useTranslation } from '@/shared/i18n'
import { LazyImage, EmptyState } from '@/shared/components'
import { formatPrice, getDiscountedPrice, formatDiscount } from '@/shared/utils'

export function CartPage() {
  const { t } = useTranslation()
  const items = useCartStore(s => s.items)
  const removeItem = useCartStore(s => s.removeItem)
  const clearCart = useCartStore(s => s.clearCart)
  const totalPrice = useCartStore(s => s.totalPrice())

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
        <h1 className="text-2xl font-bold text-surface-100 mb-6">{t('cart.title')}</h1>
        <EmptyState
          title={t('cart.empty')}
          description={t('cart.emptyDesc')}
          icon={<ShoppingBag className="w-8 h-8 text-surface-400" />}
          action={{ label: t('cart.continueShopping'), onClick: () => window.location.href = '/' }}
        />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-surface-100">{t('cart.title')}</h1>
        <span className="text-sm text-surface-400">{t('cart.items', { count: items.length })}</span>
      </div>

      <div className="space-y-3">
        {items.map(({ game }) => {
          const hasDiscount = game.discountPercent > 0
          const finalPrice = hasDiscount ? getDiscountedPrice(game.price, game.discountPercent) : game.price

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
                <p className="text-surface-500 text-xs">{game.developer}</p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right">
                  {hasDiscount && (
                    <span className="text-surface-500 text-xs line-through block">
                      {formatPrice(game.price)}
                    </span>
                  )}
                  <span className="text-surface-100 font-semibold text-sm">
                    {formatPrice(finalPrice)}
                  </span>
                </div>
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

      {/* Total */}
      <div className="mt-6 p-4 rounded-xl bg-surface-800 border border-surface-700/50">
        <div className="flex items-center justify-between mb-4">
          <span className="text-surface-400 font-medium">{t('cart.total')}</span>
          <span className="text-2xl font-bold text-surface-100">{formatPrice(totalPrice)}</span>
        </div>
        <button className="w-full py-3 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold transition-colors">
          {t('cart.checkout')}
        </button>
        <Link
          to="/"
          className="flex items-center justify-center gap-1 mt-3 text-sm text-surface-400 hover:text-surface-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('cart.continueShopping')}
        </Link>
      </div>
    </div>
  )
}
