import { AlertTriangle, RefreshCw } from 'lucide-react'
import { useTranslation } from '@/shared/i18n'

interface ErrorStateProps {
  message?: string
  onRetry?: () => void
}

/**
 * Error state component with retry action.
 * Uses role="alert" for screen reader announcements.
 */
export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const { t } = useTranslation()

  return (
    <div
      className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in"
      role="alert"
    >
      <div className="w-16 h-16 rounded-full bg-accent-rose/10 flex items-center justify-center mb-4">
        <AlertTriangle className="w-8 h-8 text-accent-rose" />
      </div>
      <h3 className="text-lg font-semibold text-surface-100 dark:text-surface-100 mb-2">
        {t('common.error')}
      </h3>
      <p className="text-surface-400 max-w-sm mb-6">
        {message || t('common.error')}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        >
          <RefreshCw className="w-4 h-4" />
          {t('common.retry')}
        </button>
      )}
    </div>
  )
}
