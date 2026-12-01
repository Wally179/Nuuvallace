import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  Trash2,
  ShoppingBag,
  ArrowLeft,
  Ticket,
  X,
  QrCode,
  CreditCard,
  CheckCircle2,
  Loader2,
  Library,
} from 'lucide-react'
import { useCartStore } from './store'
import { useLibraryStore } from '@/features/library/store'
import { useTranslation } from '@/shared/i18n'
import { useDisplayPrice } from '@/shared/hooks'
import { useToastStore } from '@/shared/stores/toastStore'
import { LazyImage, EmptyState } from '@/shared/components'
import { getDiscountedPrice, isFree, cn } from '@/shared/utils'
import type { PaymentMethod, SimulatedOrder } from '@/shared/types'

export function CartPage() {
  const { t } = useTranslation()
  const { formatBrl } = useDisplayPrice()
  const navigate = useNavigate()
  const addToast = useToastStore(s => s.addToast)

  const items = useCartStore(s => s.items)
  const couponCode = useCartStore(s => s.couponCode)
  const couponDiscountPercent = useCartStore(s => s.couponDiscountPercent)
  const removeItem = useCartStore(s => s.removeItem)
  const clearCart = useCartStore(s => s.clearCart)
  const applyCoupon = useCartStore(s => s.applyCoupon)
  const removeCoupon = useCartStore(s => s.removeCoupon)
  const originalSubtotal = useCartStore(s => s.originalSubtotal())
  const discountedSubtotal = useCartStore(s => s.discountedSubtotal())
  const totalPrice = useCartStore(s => s.totalPrice())

  const completeSimulatedCheckout = useLibraryStore(s => s.completeSimulatedCheckout)

  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState<string | null>(null)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix')
  const [email, setEmail] = useState('player@nuuvallace.dev')
  const [processing, setProcessing] = useState(false)
  const [completedOrder, setCompletedOrder] = useState<SimulatedOrder | null>(null)

  useEffect(() => {
    document.title = `Nuuvallace — ${t('cart.title')}`
  }, [t])

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault()
    const res = applyCoupon(couponInput)
    if (res.ok) {
      setCouponError(null)
      setCouponInput('')
      addToast(t('cart.couponApplied', { code: couponInput.trim().toUpperCase(), percent: res.percent }))
    } else {
      setCouponError(t('cart.invalidCoupon'))
    }
  }

  const handleConfirmPurchase = (e: React.FormEvent) => {
    e.preventDefault()
    if (processing || items.length === 0) return
    setProcessing(true)

    setTimeout(() => {
      const order = completeSimulatedCheckout({
        games: items.map(i => i.game),
        paymentMethod,
        email: email.trim() || 'player@nuuvallace.dev',
        couponCode,
        couponDiscountPercent,
      })
      clearCart()
      setProcessing(false)
      setCompletedOrder(order)
    }, 650)
  }

  if (items.length === 0 && !completedOrder) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
        <h1 className="font-display text-2xl font-bold text-surface-100 mb-6">{t('cart.title')}</h1>
        <EmptyState
          title={t('cart.empty')}
          description={t('cart.emptyDesc')}
          icon={<ShoppingBag className="w-8 h-8 text-surface-400" />}
          action={{ label: t('cart.continueShopping'), onClick: () => navigate('/') }}
        />
      </div>
    )
  }

  const discountSavings = Math.max(0, originalSubtotal - discountedSubtotal)
  const couponSavings = Math.max(0, discountedSubtotal - totalPrice)

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-100">{t('cart.title')}</h1>
          <span className="text-sm text-surface-400">{t('cart.items', { count: items.length })}</span>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs text-surface-400 hover:text-accent-rose transition-colors"
          >
            {t('cart.clearCart')}
          </button>
        )}
      </div>

      <div className="space-y-3">
        {items.map(({ game }) => {
          const hasDiscount = game.discountPercent > 0
          const finalPrice = hasDiscount ? getDiscountedPrice(game.price, game.discountPercent) : game.price
          const free = isFree(game.price)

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
                <p className="text-surface-500 text-xs">{game.developer}</p>
              </div>

              <div className="flex items-center gap-4 shrink-0 tabular-nums font-mono">
                <div className="text-right">
                  {hasDiscount && (
                    <span className="text-surface-500 text-xs line-through block">
                      {formatBrl(game.price)}
                    </span>
                  )}
                  <span className={cn('font-semibold text-sm', free ? 'text-accent-emerald' : 'text-surface-100')}>
                    {free ? t('game.free') : formatBrl(finalPrice)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    removeItem(game.id)
                    addToast(t('toast.removedFromCart', { title: game.title }), 'info')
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

      {/* Coupon + Summary */}
      {items.length > 0 && (
        <div className="mt-6 p-5 rounded-xl bg-surface-800 border border-surface-700/50 space-y-4">
          {/* Promo Coupon */}
          <form onSubmit={handleApplyCoupon} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Ticket className="w-4 h-4 text-surface-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={couponInput}
                onChange={e => setCouponInput(e.target.value)}
                placeholder={t('cart.couponPlaceholder')}
                aria-label={t('cart.couponPlaceholder')}
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface-900 border border-surface-700 text-sm text-surface-100 placeholder-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-surface-700 hover:bg-surface-600 text-surface-100 text-sm font-medium transition-colors"
            >
              {t('cart.applyCoupon')}
            </button>
          </form>

          {couponError && <p className="text-xs text-accent-rose">{couponError}</p>}

          {couponCode && (
            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-accent-emerald/10 border border-accent-emerald/30 text-xs">
              <span className="text-accent-emerald font-semibold font-mono">
                {couponCode} (-{couponDiscountPercent}%)
              </span>
              <button
                type="button"
                onClick={removeCoupon}
                className="text-surface-300 hover:text-surface-100 underline"
              >
                {t('cart.removeCoupon')}
              </button>
            </div>
          )}

          {/* Breakdown */}
          <div className="space-y-2 pt-2 border-t border-surface-700/60 text-sm tabular-nums">
            <div className="flex justify-between text-surface-400">
              <span>{t('cart.subtotal')}</span>
              <span className="font-mono">{formatBrl(originalSubtotal)}</span>
            </div>
            {discountSavings > 0 && (
              <div className="flex justify-between text-accent-emerald">
                <span>{t('cart.savings')}</span>
                <span className="font-mono">-{formatBrl(discountSavings)}</span>
              </div>
            )}
            {couponSavings > 0 && (
              <div className="flex justify-between text-accent-emerald">
                <span>{t('cart.couponDiscount')}</span>
                <span className="font-mono">-{formatBrl(couponSavings)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-surface-700">
              <span className="text-surface-200 font-semibold">{t('cart.total')}</span>
              <span className="text-2xl font-bold text-surface-100 font-mono">{formatBrl(totalPrice)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="w-full py-3 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold transition-colors shadow-lg"
          >
            {t('cart.checkout')}
          </button>

          <Link
            to="/"
            className="flex items-center justify-center gap-1 text-sm text-surface-400 hover:text-surface-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('cart.continueShopping')}
          </Link>
        </div>
      )}

      {/* Simulated Checkout Modal */}
      {(checkoutOpen || completedOrder) && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
        >
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => {
              if (!processing) {
                setCheckoutOpen(false)
                setCompletedOrder(null)
              }
            }}
          />

          <div className="relative w-full max-w-md rounded-2xl bg-surface-800 border border-surface-700 p-6 shadow-2xl animate-scale-in">
            {completedOrder ? (
              <div className="text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-accent-emerald/15 text-accent-emerald flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <span className="text-xs font-mono text-brand-400">
                    {t('checkout.orderId', { id: completedOrder.id })}
                  </span>
                  <h2 id="checkout-modal-title" className="font-display text-xl font-bold text-surface-100 mt-1">
                    {t('checkout.successTitle')}
                  </h2>
                  <p className="text-sm text-surface-400 mt-1">{t('checkout.successDesc')}</p>
                </div>

                <div className="p-3 rounded-xl bg-surface-900/70 border border-surface-700 text-left space-y-2 max-h-48 overflow-y-auto">
                  {completedOrder.items.map(entry => (
                    <div key={entry.game.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-surface-200 truncate font-medium">{entry.game.title}</span>
                      <span className="font-mono text-accent-emerald shrink-0">{entry.activationKey}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCompletedOrder(null)
                      setCheckoutOpen(false)
                      navigate('/library')
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm"
                  >
                    <Library className="w-4 h-4" />
                    {t('checkout.goToLibrary')}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmPurchase} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 id="checkout-modal-title" className="font-display text-lg font-bold text-surface-100">
                    {t('checkout.title')}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    className="p-1 rounded-lg text-surface-400 hover:text-surface-100"
                    aria-label={t('common.close')}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div>
                  <label htmlFor="checkout-email" className="block text-xs font-medium text-surface-400 mb-1.5">
                    {t('checkout.emailLabel')}
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-surface-900 border border-surface-700 text-sm text-surface-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div>
                  <p className="text-xs font-medium text-surface-400 mb-2">{t('checkout.paymentMethod')}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('pix')}
                      className={cn(
                        'flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-colors',
                        paymentMethod === 'pix'
                          ? 'bg-brand-600/20 border-brand-500 text-surface-100'
                          : 'bg-surface-900/60 border-surface-700 text-surface-400'
                      )}
                    >
                      <QrCode className="w-4 h-4 text-accent-emerald" />
                      {t('checkout.pix')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('card')}
                      className={cn(
                        'flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-colors',
                        paymentMethod === 'card'
                          ? 'bg-brand-600/20 border-brand-500 text-surface-100'
                          : 'bg-surface-900/60 border-surface-700 text-surface-400'
                      )}
                    >
                      <CreditCard className="w-4 h-4 text-brand-400" />
                      {t('checkout.card')}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-surface-900/70 border border-surface-700 text-sm">
                  <span className="text-surface-400">{t('cart.total')}</span>
                  <span className="font-mono font-bold text-lg text-surface-100">{formatBrl(totalPrice)}</span>
                </div>

                <button
                  type="submit"
                  disabled={processing}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-semibold transition-colors"
                >
                  {processing && <Loader2 className="w-4 h-4 animate-spin" />}
                  {processing ? t('checkout.processing') : t('checkout.confirm')}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
