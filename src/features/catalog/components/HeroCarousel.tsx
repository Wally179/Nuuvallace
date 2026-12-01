import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router'
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles, Star, ShoppingCart } from 'lucide-react'
import type { Game } from '@/shared/types'
import { LazyImage } from '@/shared/components'
import { useTranslation } from '@/shared/i18n'
import { useDisplayPrice } from '@/shared/hooks'
import { useCartStore } from '@/features/cart/store'
import { useToastStore } from '@/shared/stores/toastStore'
import { cn, formatDiscount, getDiscountedPrice, isFree } from '@/shared/utils'

interface HeroCarouselProps {
  games: Game[]
}

export function HeroCarousel({ games }: HeroCarouselProps) {
  const { t, locale } = useTranslation()
  const { formatBrl } = useDisplayPrice()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const cartItems = useCartStore(s => s.items)
  const addToCart = useCartStore(s => s.addItem)
  const addToast = useToastStore(s => s.addToast)

  const count = games.length
  const safeIndex = count > 0 ? index % count : 0

  const nextSlide = useCallback(() => {
    if (count <= 1) return
    setIndex(prev => (prev + 1) % count)
  }, [count])

  const prevSlide = useCallback(() => {
    if (count <= 1) return
    setIndex(prev => (prev - 1 + count) % count)
  }, [count])

  useEffect(() => {
    if (paused || count <= 1) return
    const timer = setInterval(nextSlide, 6500)
    return () => clearInterval(timer)
  }, [paused, count, nextSlide])

  if (count === 0) return null

  const activeGame = games[safeIndex]
  const hasDiscount = activeGame.discountPercent > 0
  const finalPrice = hasDiscount
    ? getDiscountedPrice(activeGame.price, activeGame.discountPercent)
    : activeGame.price
  const free = isFree(activeGame.price)
  const inCart = cartItems.some(i => i.game.id === activeGame.id)
  const shortDesc =
    locale === 'en' && activeGame.shortDescriptionEn
      ? activeGame.shortDescriptionEn
      : activeGame.shortDescription

  return (
    <section
      className="relative rounded-2xl overflow-hidden border border-surface-700/60 bg-surface-900 mb-8 shadow-xl"
      aria-roledescription="carousel"
      aria-label={t('hero.featured')}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative h-64 sm:h-80 lg:h-[380px]">
        <LazyImage
          src={activeGame.headerImage}
          steamAppId={activeGame.steamAppId}
          alt={`${activeGame.title} spotlight`}
          className="w-full h-full"
          priority
        />

        {/* Dedicated dark scrim for guaranteed WCAG contrast regardless of Light/Dark mode */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/75 to-slate-950/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />

        {/* Content */}
        <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8 lg:p-10 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-600/90 text-white text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              {t('hero.featured')}
            </span>
            {activeGame.metacriticScore && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/60 text-accent-emerald text-xs font-bold font-mono border border-white/10">
                <Star className="w-3 h-3 fill-current" />
                {activeGame.metacriticScore}
              </span>
            )}
            {hasDiscount && (
              <span className="px-2 py-1 rounded-full bg-accent-emerald text-white text-xs font-bold font-mono">
                {formatDiscount(activeGame.discountPercent)}
              </span>
            )}
          </div>

          <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight mb-2">
            {activeGame.title}
          </h2>
          <p className="text-slate-200 text-sm sm:text-base line-clamp-2 mb-5">
            {shortDesc}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/game/${activeGame.slug}`}
              className="px-5 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm transition-colors shadow-lg"
            >
              {t('hero.viewGame')}
            </Link>

            <button
              type="button"
              onClick={() => {
                if (!inCart) {
                  addToCart(activeGame)
                  addToast(t('toast.addedToCart', { title: activeGame.title }))
                }
              }}
              disabled={inCart}
              className={cn(
                'inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors border',
                inCart
                  ? 'bg-white/10 border-white/20 text-slate-300 cursor-default'
                  : 'bg-white/15 hover:bg-white/25 border-white/25 text-white backdrop-blur-sm'
              )}
            >
              <ShoppingCart className="w-4 h-4" />
              {inCart ? t('game.inCart') : free ? t('game.free') : formatBrl(finalPrice)}
            </button>
          </div>
        </div>

        {/* Controls */}
        {count > 1 && (
          <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused(p => !p)}
              className="p-2 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/15 transition-colors"
              aria-label={paused ? t('hero.playAutoplay') : t('hero.pauseAutoplay')}
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={prevSlide}
              className="p-2 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/15 transition-colors"
              aria-label={t('hero.prevSlide')}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              className="p-2 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/15 transition-colors"
              aria-label={t('hero.nextSlide')}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Dots */}
      {count > 1 && (
        <div className="flex items-center justify-center gap-1.5 py-2.5 bg-surface-900/95 border-t border-surface-800">
          {games.map((g, i) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={g.title}
              aria-current={i === safeIndex ? 'true' : undefined}
              className={cn(
                'h-1.5 rounded-full transition-all',
                i === safeIndex ? 'w-6 bg-brand-400' : 'w-1.5 bg-surface-600 hover:bg-surface-400'
              )}
            />
          ))}
        </div>
      )}
    </section>
  )
}
