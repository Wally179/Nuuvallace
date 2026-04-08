import { Gamepad2 } from 'lucide-react'
import { Link } from 'react-router'
import { useTranslation } from '@/shared/i18n'

export function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="border-t border-surface-800 dark:border-surface-800 mt-auto" role="contentinfo">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Gamepad2 className="w-5 h-5 text-brand-400" aria-hidden="true" />
              <span className="font-semibold text-surface-200">Nuuvallace</span>
            </Link>
            <span className="text-surface-500 text-sm">— {t('footer.tagline')}</span>
          </div>

          {/* Links */}
          <nav className="flex items-center gap-6 text-sm text-surface-400" aria-label="Footer navigation">
            <a href="#" className="hover:text-surface-200 transition-colors">{t('footer.about')}</a>
            <a href="#" className="hover:text-surface-200 transition-colors">{t('footer.contact')}</a>
            <a href="#" className="hover:text-surface-200 transition-colors">{t('footer.terms')}</a>
            <a href="#" className="hover:text-surface-200 transition-colors">{t('footer.privacy')}</a>
          </nav>
        </div>

        <div className="mt-6 pt-6 border-t border-surface-800 text-center">
          <p className="text-surface-500 text-sm">{t('footer.rights')}</p>
        </div>
      </div>
    </footer>
  )
}
