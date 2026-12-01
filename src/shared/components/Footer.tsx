import { useState } from 'react'
import { Gamepad2, Globe, Radio, X, CheckCircle2, Layers } from 'lucide-react'
import { Link } from 'react-router'
import { useTranslation } from '@/shared/i18n'
import { useCurrencyStore } from '@/shared/stores/currencyStore'

export function Footer() {
  const { t } = useTranslation()
  const [sourcesOpen, setSourcesOpen] = useState(false)
  const isLiveRate = useCurrencyStore(s => s.isLiveRate)
  const rateSource = useCurrencyStore(s => s.rateSource)

  return (
    <>
      <footer className="border-t border-surface-800/80 mt-auto" role="contentinfo">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Brand */}
            <div className="flex items-center gap-2">
              <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <Gamepad2 className="w-5 h-5 text-brand-400" aria-hidden="true" />
                <span className="font-display font-semibold text-surface-200">Nuuvallace</span>
              </Link>
              <span className="text-surface-500 text-sm">— {t('footer.tagline')}</span>
            </div>

            {/* Links */}
            <nav className="flex flex-wrap items-center justify-center gap-6 text-sm text-surface-400" aria-label="Footer navigation">
              <Link to="/" className="hover:text-surface-100 transition-colors">
                {t('nav.store')}
              </Link>
              <Link to="/deals" className="hover:text-surface-100 transition-colors">
                {t('footer.deals')}
              </Link>
              <Link to="/library" className="hover:text-surface-100 transition-colors">
                {t('footer.library')}
              </Link>
              <button
                type="button"
                onClick={() => setSourcesOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-brand-400 transition-colors cursor-pointer"
              >
                <Radio className="w-3.5 h-3.5 text-accent-emerald" />
                {t('footer.sources')}
              </button>
            </nav>
          </div>

          <div className="mt-6 pt-6 border-t border-surface-800/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-surface-500">
            <p>{t('footer.rights')}</p>
            <p className="font-mono">
              FX: {isLiveRate ? `${rateSource.toUpperCase()} (Live)` : 'Reference Fallback'} · CheapShark + Steam CDN
            </p>
          </div>
        </div>
      </footer>

      {/* Data Sources & Architecture Modal */}
      {sourcesOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="sources-modal-title">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSourcesOpen(false)} />
          <div className="relative w-full max-w-lg rounded-2xl bg-surface-800 border border-surface-700 p-6 shadow-2xl animate-scale-in">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-brand-600/20 text-brand-400 flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h2 id="sources-modal-title" className="text-lg font-bold text-surface-100">
                    {t('sources.title')}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSourcesOpen(false)}
                className="p-1.5 rounded-lg text-surface-400 hover:text-surface-100 hover:bg-surface-700 transition-colors"
                aria-label={t('common.close')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-surface-400 mb-5">{t('sources.desc')}</p>

            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3 p-3 rounded-xl bg-surface-900/70 border border-surface-700/60">
                <CheckCircle2 className="w-4 h-4 text-accent-emerald shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-surface-100">CheapShark Public API (v1.0)</p>
                  <p className="text-xs text-surface-400">Ofertas em tempo real, comparador multi-loja e menor preço histórico em USD (CORS nativo).</p>
                </div>
              </li>
              <li className="flex items-start gap-3 p-3 rounded-xl bg-surface-900/70 border border-surface-700/60">
                <Globe className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-surface-100">AwesomeAPI Economia + Frankfurter (ECB)</p>
                  <p className="text-xs text-surface-400">Cotação BRL ↔ USD ↔ EUR com cache de 30min e fallback automático.</p>
                </div>
              </li>
              <li className="flex items-start gap-3 p-3 rounded-xl bg-surface-900/70 border border-surface-700/60">
                <Radio className="w-4 h-4 text-accent-cyan shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-surface-100">Steam Multi-CDN + Storefront / ProtonDB Proxy</p>
                  <p className="text-xs text-surface-400">Capas e screenshots via Fastly/Cloudflare/Akamai + badges Steam Deck &amp; ProtonDB em ambiente Vite dev/preview.</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      )}
    </>
  )
}
