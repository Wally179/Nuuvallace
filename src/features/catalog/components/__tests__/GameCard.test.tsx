import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { GameCard } from '../GameCard'
import { I18nProvider } from '@/shared/i18n'
import type { Game } from '@/shared/types'

// Mock IntersectionObserver for LazyImage
vi.stubGlobal('IntersectionObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
})

const mockGame: Game = {
  id: 'test-1',
  slug: 'test-game',
  title: 'Test RPG Adventure',
  description: 'A test game description',
  shortDescription: 'A test game',
  developer: 'Test Studio',
  publisher: 'Test Publisher',
  releaseDate: '2024-06-15',
  price: 99.90,
  discountPercent: 25,
  coverImage: 'https://example.com/cover.jpg',
  headerImage: 'https://example.com/header.jpg',
  screenshots: [],
  platforms: ['pc', 'playstation', 'xbox'],
  genres: ['rpg', 'action'],
  metacriticScore: 85,
  tags: ['RPG', 'Action'],
  systemRequirements: {
    minimum: { os: 'Windows 10', processor: 'i5', memory: '8 GB', graphics: 'GTX 1060', storage: '20 GB' },
    recommended: { os: 'Windows 11', processor: 'i7', memory: '16 GB', graphics: 'RTX 3070', storage: '20 GB SSD' },
  },
  featured: false,
}

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <MemoryRouter>
      <I18nProvider>
        {ui}
      </I18nProvider>
    </MemoryRouter>
  )
}

describe('GameCard', () => {
  it('renders game title', () => {
    renderWithProviders(<GameCard game={mockGame} />)
    expect(screen.getByText('Test RPG Adventure')).toBeInTheDocument()
  })

  it('renders developer name', () => {
    renderWithProviders(<GameCard game={mockGame} />)
    expect(screen.getByText('Test Studio')).toBeInTheDocument()
  })

  it('renders discounted price when game has discount', () => {
    renderWithProviders(<GameCard game={mockGame} />)
    // Original price should be shown with line-through
    expect(screen.getByText('R$ 99,90')).toBeInTheDocument()
    // Discounted price should be shown
    expect(screen.getByText('R$ 74,93')).toBeInTheDocument()
  })

  it('renders discount badge', () => {
    renderWithProviders(<GameCard game={mockGame} />)
    expect(screen.getByText('-25%')).toBeInTheDocument()
  })

  it('renders metacritic score', () => {
    renderWithProviders(<GameCard game={mockGame} />)
    expect(screen.getByText('85')).toBeInTheDocument()
  })

  it('renders "Free" label for free games', () => {
    const freeGame = { ...mockGame, price: 0, discountPercent: 0 }
    renderWithProviders(<GameCard game={freeGame} />)
    // Matches either English or Portuguese
    expect(screen.getByText(/Free|Grátis/)).toBeInTheDocument()
  })

  it('does not show discount badge for non-discounted games', () => {
    const fullPriceGame = { ...mockGame, discountPercent: 0 }
    renderWithProviders(<GameCard game={fullPriceGame} />)
    expect(screen.queryByText(/-\d+%/)).not.toBeInTheDocument()
  })

  it('renders correct link to game details', () => {
    renderWithProviders(<GameCard game={mockGame} />)
    const link = screen.getByRole('link', { name: /Test RPG Adventure/i })
    expect(link).toHaveAttribute('href', '/game/test-game')
  })

  it('has accessible wishlist button', () => {
    renderWithProviders(<GameCard game={mockGame} />)
    const wishlistBtn = screen.getByRole('button', { name: /wishlist|desejos/i })
    expect(wishlistBtn).toBeInTheDocument()
  })

  it('shows platform icons', () => {
    renderWithProviders(<GameCard game={mockGame} />)
    // Platform icons render with aria-label attributes
    expect(screen.getByLabelText('PC')).toBeInTheDocument()
    expect(screen.getByLabelText('PlayStation')).toBeInTheDocument()
    expect(screen.getByLabelText('Xbox')).toBeInTheDocument()
  })
})
