import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { Header } from './Header'
import { Footer } from './Footer'
import { ToastContainer } from './ToastContainer'
import { useTranslation } from '@/shared/i18n'
import { useCurrencyStore } from '@/shared/stores/currencyStore'

/**
 * Main layout wrapper.
 * Provides skip-to-content link, header, live exchange rate bootstrap, toast notifications, and footer.
 */
export function Layout() {
  const { t } = useTranslation()
  const loadLiveRates = useCurrencyStore(s => s.loadLiveRates)

  useEffect(() => {
    void loadLiveRates()
  }, [loadLiveRates])

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="skip-to-content">
        {t('nav.skipToContent')}
      </a>
      <Header />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <ToastContainer />
    </div>
  )
}
