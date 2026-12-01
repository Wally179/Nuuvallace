import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import { Library, KeyRound, Eye, EyeOff, Copy } from 'lucide-react'
import { useLibraryStore } from './store'
import { useTranslation } from '@/shared/i18n'
import { useToastStore } from '@/shared/stores/toastStore'
import { LazyImage, EmptyState } from '@/shared/components'
import { formatReleaseDate } from '@/shared/utils'

export function LibraryPage() {
  const { t, locale } = useTranslation()
  const navigate = useNavigate()
  const addToast = useToastStore(s => s.addToast)
  const entries = useLibraryStore(s => s.entries)
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({})

  useEffect(() => {
    document.title = `Nuuvallace — ${t('library.title')}`
  }, [t])

  const toggleReveal = (gameId: string) => {
    setRevealedKeys(prev => ({ ...prev, [gameId]: !prev[gameId] }))
  }

  const copyKey = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key)
      addToast(t('library.keyCopied'), 'success')
    } catch {
      addToast(key, 'info')
    }
  }

  if (entries.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
        <h1 className="font-display text-2xl font-bold text-surface-100 mb-6">{t('library.title')}</h1>
        <EmptyState
          title={t('library.empty')}
          description={t('library.emptyDesc')}
          icon={<Library className="w-8 h-8 text-surface-400" />}
          action={{ label: t('cart.continueShopping'), onClick: () => navigate('/') }}
        />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-bold text-surface-100">{t('library.title')}</h1>
        <p className="text-sm text-surface-400 mt-1">{t('library.subtitle')}</p>
      </header>

      <div className="space-y-3">
        {entries.map(entry => {
          const revealed = Boolean(revealedKeys[entry.game.id])
          const maskedKey = '•••••-•••••-•••••'

          return (
            <article
              key={entry.game.id}
              className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-surface-800 border border-surface-700/50"
            >
              <Link to={`/game/${entry.game.slug}`} className="shrink-0">
                <LazyImage
                  src={entry.game.coverImage}
                  steamAppId={entry.game.steamAppId}
                  alt={entry.game.title}
                  className="w-28 h-16 rounded-lg"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/game/${entry.game.slug}`}
                  className="font-display font-semibold text-surface-100 hover:text-brand-300 transition-colors truncate block"
                >
                  {entry.game.title}
                </Link>
                <p className="text-xs text-surface-400 mt-0.5">
                  {t('library.orderRef', { id: entry.orderId })} ·{' '}
                  {t('library.purchasedOn', { date: formatReleaseDate(entry.purchasedAt.slice(0, 10), locale) })}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 bg-surface-900/80 border border-surface-700 rounded-lg px-3 py-2">
                <KeyRound className="w-4 h-4 text-accent-emerald shrink-0" />
                <span className="font-mono text-xs text-surface-100 select-all">
                  {revealed ? entry.activationKey : maskedKey}
                </span>
                <button
                  type="button"
                  onClick={() => toggleReveal(entry.game.id)}
                  className="p-1 rounded text-surface-400 hover:text-surface-100 transition-colors"
                  aria-label={revealed ? t('library.hideKey') : t('library.revealKey')}
                  title={revealed ? t('library.hideKey') : t('library.revealKey')}
                >
                  {revealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => void copyKey(entry.activationKey)}
                  className="p-1 rounded text-surface-400 hover:text-brand-400 transition-colors"
                  aria-label={t('library.copyKey')}
                  title={t('library.copyKey')}
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
