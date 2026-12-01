import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { I18nProvider } from '@/shared/i18n'
import { CatalogPage } from '@/features/catalog/CatalogPage'

// Mock IntersectionObserver
vi.stubGlobal('IntersectionObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
})

function renderWithProviders(initialEntries = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <I18nProvider>
        <CatalogPage />
      </I18nProvider>
    </MemoryRouter>
  )
}

describe('CatalogPage - Search & Filter Interaction', () => {
  it('renders the catalog page with title', async () => {
    renderWithProviders()
    // Wait for games to load (async mock API)
    await waitFor(() => {
      expect(screen.getByText(/Game Catalog|Catálogo de Jogos/)).toBeInTheDocument()
    })
  })

  it('loads and displays game cards', async () => {
    renderWithProviders()
    // Wait for loading to complete and games to appear (both spotlight and catalog grid)
    await waitFor(() => {
      expect(screen.getAllByText('The Witcher 3: Wild Hunt').length).toBeGreaterThanOrEqual(1)
    }, { timeout: 3000 })
  })

  it('shows skeleton loading states initially', () => {
    renderWithProviders()
    // Skeleton elements should be present before data loads
    const skeletons = screen.getAllByRole('status', { name: /loading/i })
    expect(skeletons.length).toBeGreaterThan(0)
  })

  it('shows sort dropdown', async () => {
    renderWithProviders()
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument()
    })
  })

  it('can change sort option', async () => {
    const user = userEvent.setup()
    renderWithProviders()

    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument()
    })

    const sortSelect = screen.getByRole('combobox')
    await user.selectOptions(sortSelect, 'price-asc')
    expect(sortSelect).toHaveValue('price-asc')
  })

  it('shows results count after loading', async () => {
    renderWithProviders()
    await waitFor(() => {
      // Should show "Showing X of Y games" or Portuguese equivalent
      expect(screen.getByText(/Showing|Mostrando/)).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  it('initializes filters from URL search params', async () => {
    renderWithProviders(['/?search=cyberpunk'])
    await waitFor(() => {
      expect(screen.getByText('Cyberpunk 2077')).toBeInTheDocument()
    }, { timeout: 3000 })
  })
})
