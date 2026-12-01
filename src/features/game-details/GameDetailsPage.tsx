import { useState, useEffect, useMemo } from 'react'
import { useParams, Link } from 'react-router'
import {
  ArrowLeft,
  ShoppingCart,
  Heart,
  Star,
  Calendar,
  Code,
  Building2,
  Share2,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Tag,
  ExternalLink,
  CheckCircle2,
  Library,
  ShieldCheck,
} from 'lucide-react'
import { getGameBySlug, getRelatedGames } from '@/api/gameApi'
import { getGamePriceComparison } from '@/api/cheapSharkApi'
import { fetchGameEnrichment, type SteamEnrichmentResult } from '@/api/enrichmentApi'
import type { Game, GamePriceComparison } from '@/shared/types'
import { useTranslation } from '@/shared/i18n'
import { useDisplayPrice } from '@/shared/hooks'
import { LazyImage, Skeleton, ErrorState, PlatformIcon } from '@/shared/components'
import {
  getDiscountedPrice,
  formatDiscount,
  isFree,
  cn,
  formatReleaseDate,
  classifyHardwareTier,
} from '@/shared/utils'
import { useCartStore } from '@/features/cart/store'
import { useWishlistStore } from '@/features/wishlist/store'
import { useLibraryStore } from '@/features/library/store'
import { useToastStore } from '@/shared/stores/toastStore'
import { GameCard } from '@/features/catalog/components/GameCard'

function GameDetailsContent({ slug }: { slug: string }) {
  const { t, locale } = useTranslation()
  const { formatBrl, formatUsd } = useDisplayPrice()
  const addToast = useToastStore(s => s.addToast)

  const [game, setGame] = useState<Game | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'minimum' | 'recommended'>('minimum')
  const [selectedScreenshot, setSelectedScreenshot] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const [comparison, setComparison] = useState<GamePriceComparison | null>(null)
  const [loadingDeals, setLoadingDeals] = useState(false)
  const [enrichment, setEnrichment] = useState<SteamEnrichmentResult | null>(null)

  const addToCart = useCartStore(s => s.addItem)
  const isInCart = useCartStore(s => s.items.some(i => i.game.slug === slug))
  const addToWishlist = useWishlistStore(s => s.addItem)
  const removeFromWishlist = useWishlistStore(s => s.removeItem)
  const isInWishlist = useWishlistStore(s => (game ? s.items.some(i => i.id === game.id) : false))
  const ownsGame = useLibraryStore(s => (game ? s.entries.some(e => e.game.id === game.id) : false))

  useEffect(() => {
    let active = true
    const controller = new AbortController()

    getGameBySlug(slug)
      .then(result => {
        if (!active) return
        if (!result) {
          setError(t('game.notFound'))
          return
        }
        setGame(result)
        document.title = `Nuuvallace — ${result.title}`

        // Trigger live CheapShark price comparison + optional Steam/ProtonDB enrichment
        setLoadingDeals(true)
        getGamePriceComparison(result.title, result.steamAppId, controller.signal)
          .then(cmp => {
            if (active) setComparison(cmp)
          })
          .finally(() => {
            if (active) setLoadingDeals(false)
          })

        fetchGameEnrichment(result.steamAppId, controller.signal).then(enrich => {
          if (active && enrich) setEnrichment(enrich)
        })
      })
      .catch(() => {
        if (active) setError(t('game.loadError'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [slug, t])

  const screenshots = useMemo(() => {
    if (!game) return []
    if (enrichment?.screenshots && enrichment.screenshots.length > 0) {
      return enrichment.screenshots
    }
    return game.screenshots
  }, [game, enrichment])

  const relatedGames = useMemo(() => (game ? getRelatedGames(game, 4) : []), [game])

  // Keyboard navigation inside screenshot Lightbox
  useEffect(() => {
    if (!lightboxOpen || screenshots.length === 0) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowRight') setSelectedScreenshot(prev => (prev + 1) % screenshots.length)
      if (e.key === 'ArrowLeft') setSelectedScreenshot(prev => (prev - 1 + screenshots.length) % screenshots.length)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxOpen, screenshots.length])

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
        <ErrorState message={error || t('game.notFound')} onRetry={() => window.location.reload()} />
      </div>
    )
  }

  const hasDiscount = game.discountPercent > 0
  const finalPrice = hasDiscount ? getDiscountedPrice(game.price, game.discountPercent) : game.price
  const free = isFree(game.price)
  const safeIndex = screenshots.length > 0 ? selectedScreenshot % screenshots.length : 0
  const hardwareTier = classifyHardwareTier(game.systemRequirements.recommended)
  const localizedDescription =
    locale === 'en' && game.descriptionEn ? game.descriptionEn : game.description

  const reqFields = [
    { key: 'os', label: t('game.os') },
    { key: 'processor', label: t('game.processor') },
    { key: 'memory', label: t('game.memory') },
    { key: 'graphics', label: t('game.graphics') },
    { key: 'storage', label: t('game.storage') },
  ] as const

  const handleShare = async () => {
    const shareUrl = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: game.title, url: shareUrl })
        return
      }
    } catch {
      // User cancelled native share or unavailable; fall through to clipboard
    }
    try {
      await navigator.clipboard.writeText(shareUrl)
      addToast(t('game.linkCopied'), 'info')
    } catch {
      addToast(shareUrl, 'info')
    }
  }

  return (
    <div className="animate-fade-in">
      {/* Sticky Back Navigation */}
      <div className="sticky top-16 z-40 glass py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-surface-300 hover:text-brand-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('game.backToCatalog')}
          </Link>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-surface-800 border border-surface-700 text-surface-200 hover:border-brand-400 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            {t('game.share')}
          </button>
        </div>
      </div>

      {/* Hero (always dark scrim for text contrast in both Dark & Light mode) */}
      <section className="relative h-64 sm:h-80 lg:h-96 overflow-hidden bg-slate-950">
        <LazyImage
          src={game.headerImage}
          steamAppId={game.steamAppId}
          alt={`${game.title} header`}
          className="w-full h-full"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/65 to-slate-950/20" />
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 max-w-7xl mx-auto">
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-white">{game.title}</h1>
          <p className="text-slate-300 mt-1">{game.developer}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Screenshots */}
            {screenshots.length > 0 && (
              <section aria-labelledby="screenshots-heading">
                <div className="flex items-center justify-between mb-3">
                  <h2 id="screenshots-heading" className="font-display text-lg font-semibold text-surface-100">
                    {t('game.screenshots')}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs text-surface-400 hover:text-brand-400 transition-colors"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    {t('game.openLightbox')}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="block w-full rounded-xl overflow-hidden border border-surface-700/50 group relative text-left"
                  aria-label={t('game.openLightbox')}
                >
                  <LazyImage
                    src={screenshots[safeIndex].url}
                    steamAppId={game.steamAppId}
                    alt={screenshots[safeIndex].alt}
                    className="w-full aspect-video"
                  />
                  <span className="absolute bottom-3 right-3 p-2 rounded-lg bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-4 h-4" />
                  </span>
                </button>

                {screenshots.length > 1 && (
                  <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
                    {screenshots.map((ss, i) => (
                      <button
                        key={ss.id}
                        type="button"
                        onClick={() => setSelectedScreenshot(i)}
                        className={cn(
                          'shrink-0 w-24 h-14 rounded-md overflow-hidden border-2 transition-all bg-surface-800',
                          i === safeIndex
                            ? 'border-brand-500 opacity-100'
                            : 'border-transparent opacity-60 hover:opacity-90'
                        )}
                        aria-label={`Screenshot ${i + 1}`}
                      >
                        <LazyImage
                          src={ss.url}
                          steamAppId={game.steamAppId}
                          alt={ss.alt}
                          className="w-full h-full"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Description */}
            <section aria-labelledby="description-heading">
              <h2 id="description-heading" className="font-display text-lg font-semibold text-surface-100 mb-3">
                {t('game.description')}
              </h2>
              <p className="text-surface-300 leading-relaxed">{localizedDescription}</p>
            </section>

            {/* Live Store Price Comparator (CheapShark API) */}
            <section
              aria-labelledby="comparator-heading"
              className="rounded-2xl bg-surface-800 border border-surface-700/60 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 id="comparator-heading" className="font-display text-lg font-semibold text-surface-100 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-brand-400" />
                  {t('game.priceComparator')}
                </h2>
                {comparison?.cheapestEverUsd !== null && comparison?.cheapestEverUsd !== undefined && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent-emerald/15 text-accent-emerald text-xs font-mono font-semibold">
                    {t('game.historicalLow')}: {formatUsd(comparison.cheapestEverUsd)}
                  </span>
                )}
              </div>

              {loadingDeals && (
                <div className="space-y-2">
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                </div>
              )}

              {!loadingDeals && comparison && comparison.offers.length > 0 && (
                <div className="space-y-2">
                  {comparison.offers.slice(0, 5).map((offer, idx) => (
                    <a
                      key={offer.dealID}
                      href={offer.dealUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-900/60 border border-surface-700/60 hover:border-brand-400 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {idx === 0 && (
                          <span className="px-2 py-0.5 rounded bg-accent-emerald text-white text-[10px] font-bold uppercase shrink-0">
                            {t('game.cheapestStore')}
                          </span>
                        )}
                        <span className="font-medium text-sm text-surface-100 truncate">
                          {offer.storeName}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums">
                        {offer.savingsPercent > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-accent-emerald/15 text-accent-emerald text-xs font-bold">
                            -{offer.savingsPercent}%
                          </span>
                        )}
                        <span className="text-sm font-bold text-surface-100">
                          {formatUsd(offer.priceUsd)}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-surface-400" />
                      </div>
                    </a>
                  ))}
                </div>
              )}

              {!loadingDeals && (!comparison || comparison.offers.length === 0) && (
                <p className="text-sm text-surface-400">{t('game.noLiveDeals')}</p>
              )}
            </section>

            {/* System Requirements */}
            <section aria-labelledby="sysreq-heading">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 id="sysreq-heading" className="font-display text-lg font-semibold text-surface-100">
                  {t('game.systemRequirements')}
                </h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-800 border border-surface-700 text-xs text-surface-300">
                  <Cpu className="w-3.5 h-3.5 text-brand-400" />
                  {t('game.hardwareTier')}:{' '}
                  <strong className="text-surface-100">
                    {hardwareTier === 'light'
                      ? t('game.tierLight')
                      : hardwareTier === 'mid'
                        ? t('game.tierMid')
                        : t('game.tierHigh')}
                  </strong>
                </span>
              </div>

              <div className="flex gap-1 mb-4" role="tablist">
                {(['minimum', 'recommended'] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab}
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                      activeTab === tab
                        ? 'bg-brand-600 text-white'
                        : 'bg-surface-800 text-surface-400 hover:text-surface-200 border border-surface-700/60'
                    )}
                  >
                    {t(`game.${tab}`)}
                  </button>
                ))}
              </div>
              <div role="tabpanel" className="bg-surface-800 border border-surface-700/50 rounded-xl p-4 space-y-3">
                {reqFields.map(({ key, label }) => (
                  <div key={key} className="flex flex-col sm:flex-row sm:gap-4">
                    <span className="text-surface-400 text-sm font-medium sm:w-36 shrink-0">{label}</span>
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
            <div className="sticky top-32 bg-surface-800 rounded-xl p-5 border border-surface-700/50 space-y-4">
              <LazyImage
                src={game.coverImage}
                steamAppId={game.steamAppId}
                alt={game.title}
                className="w-full aspect-video rounded-lg"
              />

              {/* Price */}
              <div className="flex items-center gap-3 tabular-nums">
                {hasDiscount && (
                  <span className="px-2 py-0.5 rounded bg-accent-emerald text-white text-sm font-bold font-mono">
                    {formatDiscount(game.discountPercent)}
                  </span>
                )}
                <div className="flex items-baseline gap-2">
                  {hasDiscount && (
                    <span className="text-surface-500 line-through text-sm font-mono">
                      {formatBrl(game.price)}
                    </span>
                  )}
                  <span className="text-2xl font-bold text-surface-100 font-mono">
                    {free ? t('game.free') : formatBrl(finalPrice)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                {ownsGame ? (
                  <Link
                    to="/library"
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold bg-accent-emerald/15 text-accent-emerald border border-accent-emerald/30 hover:bg-accent-emerald/25 transition-colors"
                  >
                    <Library className="w-5 h-5" />
                    {t('nav.library')}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (!isInCart) {
                        addToCart(game)
                        addToast(t('toast.addedToCart', { title: game.title }))
                      }
                    }}
                    disabled={isInCart}
                    className={cn(
                      'w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold transition-colors',
                      isInCart
                        ? 'bg-surface-700 text-surface-300 cursor-default'
                        : 'bg-brand-600 hover:bg-brand-700 text-white'
                    )}
                  >
                    {isInCart ? <CheckCircle2 className="w-5 h-5 text-accent-emerald" /> : <ShoppingCart className="w-5 h-5" />}
                    {isInCart ? t('game.inCart') : t('game.addToCart')}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (isInWishlist) {
                      removeFromWishlist(game.id)
                      addToast(t('wishlist.removedToast', { title: game.title }), 'info')
                    } else {
                      addToWishlist(game)
                      addToast(t('wishlist.addedToast', { title: game.title }), 'success')
                    }
                  }}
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

              {/* Steam Deck / ProtonDB Badges (when proxy enrichment succeeds) */}
              {enrichment && (enrichment.compatibility.steamDeck !== 'unknown' || enrichment.compatibility.protonDbTier) && (
                <div className="pt-3 border-t border-surface-700 flex flex-wrap gap-2">
                  {enrichment.compatibility.steamDeck !== 'unknown' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-600/15 text-brand-300 text-xs font-medium">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {t('game.compatDeck')}: {enrichment.compatibility.steamDeck}
                    </span>
                  )}
                  {enrichment.compatibility.protonDbTier && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-accent-emerald/15 text-accent-emerald text-xs font-medium capitalize">
                      {t('game.compatProton')}: {enrichment.compatibility.protonDbTier}
                    </span>
                  )}
                </div>
              )}

              {/* Meta info */}
              <div className="space-y-3 pt-3 border-t border-surface-700">
                {game.metacriticScore && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-surface-400 flex items-center gap-1">
                      <Star className="w-4 h-4" />
                      {t('game.metacritic')}
                    </span>
                    <span
                      className={cn(
                        'font-bold font-mono',
                        game.metacriticScore >= 85
                          ? 'text-accent-emerald'
                          : game.metacriticScore >= 70
                            ? 'text-accent-amber'
                            : 'text-accent-rose'
                      )}
                    >
                      {game.metacriticScore}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between text-sm">
                  <span className="text-surface-400 flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {t('game.releaseDate')}
                  </span>
                  <span className="text-surface-200">{formatReleaseDate(game.releaseDate, locale)}</span>
                </div>

                <div className="flex items-center justify-between text-sm gap-2">
                  <span className="text-surface-400 flex items-center gap-1 shrink-0">
                    <Code className="w-4 h-4" />
                    {t('game.developer')}
                  </span>
                  <span className="text-surface-200 text-right truncate">{game.developer}</span>
                </div>

                <div className="flex items-center justify-between text-sm gap-2">
                  <span className="text-surface-400 flex items-center gap-1 shrink-0">
                    <Building2 className="w-4 h-4" />
                    {t('game.publisher')}
                  </span>
                  <span className="text-surface-200 text-right truncate">{game.publisher}</span>
                </div>
              </div>

              {/* Platforms */}
              <div className="pt-3 border-t border-surface-700">
                <h4 className="text-sm text-surface-400 mb-2">{t('game.platforms')}</h4>
                <div className="flex flex-wrap gap-2">
                  {game.platforms.map(p => (
                    <span
                      key={p}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-700/70 text-surface-200 text-xs"
                    >
                      <PlatformIcon platform={p} className="w-3.5 h-3.5" label={t(`platform.${p}`)} />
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
                    <Link
                      key={tag}
                      to={`/?search=${encodeURIComponent(tag)}`}
                      className="px-2 py-0.5 rounded bg-surface-700/50 text-surface-300 hover:text-brand-300 text-xs transition-colors"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Games */}
        {relatedGames.length > 0 && (
          <section className="mt-12 pt-8 border-t border-surface-800" aria-labelledby="related-heading">
            <h2 id="related-heading" className="font-display text-xl font-bold text-surface-100 mb-5">
              {t('game.related')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedGames.map(related => (
                <GameCard key={related.id} game={related} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && screenshots.length > 0 && (
        <div
          className="fixed inset-0 z-[95] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t('game.screenshots')}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
            aria-label={t('common.close')}
          >
            <X className="w-6 h-6" />
          </button>

          {screenshots.length > 1 && (
            <button
              type="button"
              onClick={() => setSelectedScreenshot(prev => (prev - 1 + screenshots.length) % screenshots.length)}
              className="absolute left-4 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white"
              aria-label={t('common.previous')}
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            src={screenshots[safeIndex].url}
            alt={screenshots[safeIndex].alt}
            className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain shadow-2xl"
          />

          {screenshots.length > 1 && (
            <button
              type="button"
              onClick={() => setSelectedScreenshot(prev => (prev + 1) % screenshots.length)}
              className="absolute right-4 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white"
              aria-label={t('common.next')}
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export function GameDetailsPage() {
  const { slug = '' } = useParams<{ slug: string }>()
  return <GameDetailsContent key={slug} slug={slug} />
}
