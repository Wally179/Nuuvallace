import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router'
import { Flame, ExternalLink, Radio, Star, Gift, AlertCircle } from 'lucide-react'
import { getCheapSharkStores, getLiveDeals, type DealSortBy } from '@/api/cheapSharkApi'
import { fetchLiveGiveaways, type GiveawayItem } from '@/api/enrichmentApi'
import { games as catalogGames } from '@/data/games'
import type { CheapSharkDeal, CheapSharkStore } from '@/shared/types'
import { useTranslation } from '@/shared/i18n'
import { useDisplayPrice } from '@/shared/hooks'
import { Skeleton } from '@/shared/components'
import { cn } from '@/shared/utils'

export function DealsPage() {
  const { t } = useTranslation()
  const { formatUsd } = useDisplayPrice()

  const [deals, setDeals] = useState<CheapSharkDeal[]>([])
  const [stores, setStores] = useState<CheapSharkStore[]>([])
  const [giveaways, setGiveaways] = useState<GiveawayItem[]>([])
  const [isLive, setIsLive] = useState(true)
  const [loading, setLoading] = useState(true)

  const [storeId, setStoreId] = useState('')
  const [minDiscount, setMinDiscount] = useState(0)
  const [sortBy, setSortBy] = useState<DealSortBy>('DealRating')

  useEffect(() => {
    document.title = `Nuuvallace — ${t('deals.title')}`
  }, [t])

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([
      getCheapSharkStores(controller.signal),
      fetchLiveGiveaways(controller.signal),
    ]).then(([storeList, liveGiveaways]) => {
      if (controller.signal.aborted) return
      setStores(storeList)
      setGiveaways(liveGiveaways)
    })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    getLiveDeals({
      storeId,
      minDiscount,
      sortBy,
      pageSize: 24,
      signal: controller.signal,
    }).then(res => {
      if (!active) return
      setDeals(res.deals)
      setIsLive(res.isLive)
      setLoading(false)
    })

    return () => {
      active = false
      controller.abort()
    }
  }, [storeId, minDiscount, sortBy])

  const storeMap = useMemo(() => new Map(stores.map(s => [s.storeID, s])), [stores])
  const freeCatalogHighlights = useMemo(
    () => catalogGames.filter(g => g.price === 0).slice(0, 4),
    []
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-amber/15 text-accent-amber text-xs font-semibold mb-3">
            <Flame className="w-3.5 h-3.5" />
            {t('deals.liveSource')}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-surface-100">
            {t('deals.title')}
          </h1>
          <p className="text-surface-400 mt-1">{t('deals.subtitle')}</p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-800 border border-surface-700 text-xs font-mono text-surface-300">
          <Radio className={cn('w-3.5 h-3.5', isLive ? 'text-accent-emerald' : 'text-accent-amber')} />
          {isLive ? 'CheapShark Online' : 'Catalog Fallback'}
        </div>
      </header>

      {!isLive && !loading && (
        <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-accent-amber/10 border border-accent-amber/30 text-surface-200 text-sm mb-6">
          <AlertCircle className="w-4 h-4 text-accent-amber shrink-0" />
          <span>{t('deals.fallbackNotice')}</span>
        </div>
      )}

      {/* Giveaways / Free Highlights */}
      <section className="mb-8 p-4 sm:p-5 rounded-2xl bg-surface-800 border border-surface-700/60">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-accent-emerald" />
            <div>
              <h2 className="font-display font-semibold text-surface-100 text-base">
                {t('deals.freeGiveaways')}
              </h2>
              <p className="text-xs text-surface-400">{t('deals.freeGiveawaysDesc')}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {giveaways.length > 0
            ? giveaways.map(item => (
                <a
                  key={item.id}
                  href={item.openUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 p-2.5 rounded-xl bg-surface-900/60 border border-surface-700/50 hover:border-accent-emerald/50 transition-colors"
                >
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="w-16 h-11 rounded-lg object-cover shrink-0 bg-surface-800"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-surface-100 truncate group-hover:text-accent-emerald transition-colors">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-surface-400 truncate">{item.platforms}</p>
                    <span className="inline-block mt-0.5 text-[10px] font-mono font-bold text-accent-emerald">
                      FREE ({item.worth})
                    </span>
                  </div>
                </a>
              ))
            : freeCatalogHighlights.map(game => (
                <Link
                  key={game.id}
                  to={`/game/${game.slug}`}
                  className="group flex items-center gap-3 p-2.5 rounded-xl bg-surface-900/60 border border-surface-700/50 hover:border-accent-emerald/50 transition-colors"
                >
                  <img
                    src={game.coverImage}
                    alt={game.title}
                    className="w-16 h-11 rounded-lg object-cover shrink-0 bg-surface-800"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-surface-100 truncate group-hover:text-accent-emerald transition-colors">
                      {game.title}
                    </p>
                    <p className="text-[11px] text-surface-400 truncate">{game.developer}</p>
                    <span className="inline-block mt-0.5 text-[10px] font-mono font-bold text-accent-emerald">
                      {t('game.free')}
                    </span>
                  </div>
                </Link>
              ))}
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 mb-6 p-4 rounded-xl bg-surface-800 border border-surface-700/50">
        <div className="flex items-center gap-2">
          <label htmlFor="deal-store" className="text-xs text-surface-400 font-medium">
            {t('deals.storeFilter')}
          </label>
          <select
            id="deal-store"
            value={storeId}
            onChange={e => {
              setLoading(true)
              setStoreId(e.target.value)
            }}
            className="bg-surface-900 border border-surface-700 text-surface-200 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">{t('deals.allStores')}</option>
            {stores.slice(0, 12).map(s => (
              <option key={s.storeID} value={s.storeID}>
                {s.storeName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="deal-discount" className="text-xs text-surface-400 font-medium">
            {t('deals.minDiscount')}
          </label>
          <select
            id="deal-discount"
            value={minDiscount}
            onChange={e => {
              setLoading(true)
              setMinDiscount(Number(e.target.value))
            }}
            className="bg-surface-900 border border-surface-700 text-surface-200 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value={0}>0%+</option>
            <option value={50}>50%+</option>
            <option value={75}>75%+</option>
            <option value={85}>85%+</option>
          </select>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <label htmlFor="deal-sort" className="text-xs text-surface-400 font-medium">
            {t('deals.sortBy')}
          </label>
          <select
            id="deal-sort"
            value={sortBy}
            onChange={e => {
              setLoading(true)
              setSortBy(e.target.value as DealSortBy)
            }}
            className="bg-surface-900 border border-surface-700 text-surface-200 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="DealRating">{t('deals.sortRating')}</option>
            <option value="Savings">{t('deals.sortSavings')}</option>
            <option value="Price">{t('deals.sortPrice')}</option>
            <option value="Metacritic">{t('deals.sortMetacritic')}</option>
          </select>
        </div>
      </div>

      {/* Deals Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {deals.map(deal => {
            const store = storeMap.get(deal.storeID)
            const isInternal = deal.dealUrl.startsWith('/')

            const content = (
              <article className="flex flex-col justify-between h-full p-4 rounded-xl bg-surface-800 border border-surface-700/50 card-hover">
                <div className="flex items-start gap-3">
                  <img
                    src={deal.thumb}
                    alt={deal.title}
                    className="w-20 h-14 rounded-lg object-cover bg-surface-900 shrink-0"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display font-semibold text-sm text-surface-100 line-clamp-2 leading-snug">
                      {deal.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1 text-xs text-surface-400">
                      {store && (
                        <span className="inline-flex items-center gap-1">
                          <img src={store.icon} alt="" className="w-3.5 h-3.5 rounded-xs" />
                          {store.storeName}
                        </span>
                      )}
                      {deal.metacriticScore && (
                        <span className="inline-flex items-center gap-0.5 text-accent-emerald font-mono font-semibold">
                          <Star className="w-3 h-3 fill-current" />
                          {deal.metacriticScore}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-surface-700/60">
                  <div className="flex items-center gap-2 tabular-nums font-mono">
                    <span className="px-2 py-0.5 rounded bg-accent-emerald text-white text-xs font-bold">
                      -{deal.savings}%
                    </span>
                    <span className="text-xs text-surface-500 line-through">
                      {formatUsd(deal.normalPrice)}
                    </span>
                    <span className="text-sm font-bold text-surface-100">
                      {formatUsd(deal.salePrice)}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-400">
                    {t('deals.goToStore')}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </div>
              </article>
            )

            return isInternal ? (
              <Link key={deal.dealID} to={deal.dealUrl} className="block h-full">
                {content}
              </Link>
            ) : (
              <a
                key={deal.dealID}
                href={deal.dealUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block h-full"
              >
                {content}
              </a>
            )
          })}
        </div>
      )}
    </div>
  )
}
