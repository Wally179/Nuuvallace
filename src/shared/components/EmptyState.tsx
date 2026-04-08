import { SearchX } from 'lucide-react'
import { useTranslation } from '@/shared/i18n'

interface EmptyStateProps {
  title?: string
  description?: string
  icon?: React.ReactNode
  action?: {
    label: string
    onClick: () => void
  }
}

/**
 * Empty state component for "no results" scenarios.
 */
export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
      <div className="w-16 h-16 rounded-full bg-surface-700 flex items-center justify-center mb-4">
        {icon || <SearchX className="w-8 h-8 text-surface-400" />}
      </div>
      <h3 className="text-lg font-semibold text-surface-100 dark:text-surface-100 mb-2">
        {title || t('catalog.noResults')}
      </h3>
      <p className="text-surface-400 max-w-sm mb-6">
        {description || t('catalog.noResultsDesc')}
      </p>
      {action && (
        <button
          onClick={action.onClick}
          className="px-5 py-2.5 rounded-lg border border-surface-600 text-surface-200 hover:bg-surface-700 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}
