import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react'
import { useToastStore } from '@/shared/stores/toastStore'
import { cn } from '@/shared/utils'
import { useTranslation } from '@/shared/i18n'

export function ToastContainer() {
  const { t } = useTranslation()
  const toasts = useToastStore(s => s.toasts)
  const removeToast = useToastStore(s => s.removeToast)

  if (toasts.length === 0) return null

  return (
    <div
      className="fixed bottom-4 right-4 z-[70] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map(toast => (
        <div
          key={toast.id}
          role="status"
          className={cn(
            'pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl backdrop-blur-md animate-slide-up text-sm font-medium',
            toast.type === 'success' && 'bg-surface-800/95 border-accent-emerald/40 text-surface-100',
            toast.type === 'info' && 'bg-surface-800/95 border-brand-500/40 text-surface-100',
            toast.type === 'error' && 'bg-surface-800/95 border-accent-rose/40 text-surface-100'
          )}
        >
          {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-accent-emerald shrink-0" />}
          {toast.type === 'info' && <Info className="w-4 h-4 text-brand-400 shrink-0" />}
          {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-accent-rose shrink-0" />}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => removeToast(toast.id)}
            className="p-1 rounded text-surface-400 hover:text-surface-100 transition-colors"
            aria-label={t('common.close')}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  )
}
