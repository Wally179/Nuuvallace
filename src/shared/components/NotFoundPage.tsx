import { Link } from 'react-router'
import { Compass, ArrowLeft } from 'lucide-react'
import { useTranslation } from '@/shared/i18n'

export function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center animate-fade-in">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-600/15 text-brand-400 flex items-center justify-center mb-6">
        <Compass className="w-8 h-8" />
      </div>
      <p className="font-mono text-sm font-bold text-brand-400 mb-2">404</p>
      <h1 className="font-display text-3xl font-bold text-surface-100 mb-3">
        {t('notFound.title')}
      </h1>
      <p className="text-surface-400 mb-8">{t('notFound.desc')}</p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {t('notFound.backHome')}
      </Link>
    </div>
  )
}
