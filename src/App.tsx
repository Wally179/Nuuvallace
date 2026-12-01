import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router'
import { Layout, Skeleton, ErrorBoundary } from '@/shared/components'
import { ThemeProvider } from '@/shared/theme'
import { I18nProvider } from '@/shared/i18n'

const CatalogPage = lazy(() =>
  import('@/features/catalog/CatalogPage').then(m => ({ default: m.CatalogPage }))
)
const GameDetailsPage = lazy(() =>
  import('@/features/game-details/GameDetailsPage').then(m => ({ default: m.GameDetailsPage }))
)
const CartPage = lazy(() =>
  import('@/features/cart/CartPage').then(m => ({ default: m.CartPage }))
)
const WishlistPage = lazy(() =>
  import('@/features/wishlist/WishlistPage').then(m => ({ default: m.WishlistPage }))
)
const DealsPage = lazy(() =>
  import('@/features/deals/DealsPage').then(m => ({ default: m.DealsPage }))
)
const LibraryPage = lazy(() =>
  import('@/features/library/LibraryPage').then(m => ({ default: m.LibraryPage }))
)
const NotFoundPage = lazy(() =>
  import('@/shared/components/NotFoundPage').then(m => ({ default: m.NotFoundPage }))
)

function PageLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-4">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-64 rounded-xl" />
        ))}
      </div>
    </div>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

export function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <ErrorBoundary>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route element={<Layout />}>
                <Route
                  index
                  element={
                    <Suspense fallback={<PageLoading />}>
                      <CatalogPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/deals"
                  element={
                    <Suspense fallback={<PageLoading />}>
                      <DealsPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/game/:slug"
                  element={
                    <Suspense fallback={<PageLoading />}>
                      <GameDetailsPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/cart"
                  element={
                    <Suspense fallback={<PageLoading />}>
                      <CartPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/wishlist"
                  element={
                    <Suspense fallback={<PageLoading />}>
                      <WishlistPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/library"
                  element={
                    <Suspense fallback={<PageLoading />}>
                      <LibraryPage />
                    </Suspense>
                  }
                />
                <Route
                  path="*"
                  element={
                    <Suspense fallback={<PageLoading />}>
                      <NotFoundPage />
                    </Suspense>
                  }
                />
              </Route>
            </Routes>
          </BrowserRouter>
        </ErrorBoundary>
      </I18nProvider>
    </ThemeProvider>
  )
}
