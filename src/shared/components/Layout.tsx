import { Outlet } from 'react-router'
import { Header } from './Header'
import { Footer } from './Footer'

/**
 * Main layout wrapper.
 * Provides skip-to-content link, header, and footer around page content.
 * Uses <main> for semantic landmark.
 */
export function Layout() {

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>
      <Header />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
