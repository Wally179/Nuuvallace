import { games } from '@/data/games'
import type { Game, Genre, Platform, CatalogParams, PaginatedResponse, SortOption } from '@/shared/types'
import { getDiscountedPrice } from '@/shared/utils'

/**
 * Simulates network delay for realistic loading states.
 * Random between min and max ms to simulate real-world variance.
 */
function simulateDelay(min = 300, max = 800): Promise<void> {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min
  return new Promise(resolve => setTimeout(resolve, delay))
}

/**
 * Calculate effective price after discount.
 */
function effectivePrice(game: Game): number {
  return game.discountPercent > 0
    ? getDiscountedPrice(game.price, game.discountPercent)
    : game.price
}

/**
 * Sort games by the specified option.
 */
function sortGames(gameList: Game[], sort: SortOption): Game[] {
  const sorted = [...gameList]

  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => effectivePrice(a) - effectivePrice(b))
    case 'price-desc':
      return sorted.sort((a, b) => effectivePrice(b) - effectivePrice(a))
    case 'rating':
      return sorted.sort((a, b) => (b.metacriticScore ?? 0) - (a.metacriticScore ?? 0))
    case 'name':
      return sorted.sort((a, b) => a.title.localeCompare(b.title))
    case 'release-date':
      return sorted.sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime())
    case 'relevance':
    default:
      // Featured first, then by rating
      return sorted.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1
        return (b.metacriticScore ?? 0) - (a.metacriticScore ?? 0)
      })
  }
}

/**
 * Filter games by search query (fuzzy title match).
 */
function matchesSearch(game: Game, search: string): boolean {
  if (!search.trim()) return true
  const query = search.toLowerCase()
  return (
    game.title.toLowerCase().includes(query) ||
    game.developer.toLowerCase().includes(query) ||
    game.tags.some(tag => tag.toLowerCase().includes(query)) ||
    game.genres.some(genre => genre.toLowerCase().includes(query))
  )
}

/**
 * Get paginated, filtered, sorted game list.
 */
export async function getGames(params: CatalogParams): Promise<PaginatedResponse<Game>> {
  await simulateDelay()

  let filtered = games.filter(game => {
    // Search
    if (!matchesSearch(game, params.filters.search)) return false

    // Genres
    if (params.filters.genres.length > 0) {
      if (!params.filters.genres.some(g => game.genres.includes(g))) return false
    }

    // Platforms
    if (params.filters.platforms.length > 0) {
      if (!params.filters.platforms.some(p => game.platforms.includes(p))) return false
    }

    // Price range
    const price = effectivePrice(game)
    if (price < params.filters.priceRange[0] || price > params.filters.priceRange[1]) return false

    // On sale only
    if (params.filters.onSaleOnly && game.discountPercent === 0) return false

    return true
  })

  // Sort
  filtered = sortGames(filtered, params.sort)

  // Paginate
  const start = (params.page - 1) * params.pageSize
  const end = start + params.pageSize
  const paginated = filtered.slice(start, end)

  return {
    data: paginated,
    total: filtered.length,
    page: params.page,
    pageSize: params.pageSize,
    hasMore: end < filtered.length,
  }
}

/**
 * Get a single game by slug.
 */
export async function getGameBySlug(slug: string): Promise<Game | null> {
  await simulateDelay(200, 500)
  return games.find(g => g.slug === slug) ?? null
}

/**
 * Search games by query string (for autocomplete).
 */
export async function searchGames(query: string, limit = 5): Promise<Game[]> {
  await simulateDelay(100, 300)
  if (!query.trim()) return []
  return games.filter(g => matchesSearch(g, query)).slice(0, limit)
}

/**
 * Get all available genres from the catalog.
 */
export async function getGenres(): Promise<Genre[]> {
  await simulateDelay(100, 200)
  const genreSet = new Set<Genre>()
  games.forEach(g => g.genres.forEach(genre => genreSet.add(genre)))
  return Array.from(genreSet).sort()
}

/**
 * Get all available platforms from the catalog.
 */
export async function getPlatforms(): Promise<Platform[]> {
  await simulateDelay(100, 200)
  const platformSet = new Set<Platform>()
  games.forEach(g => g.platforms.forEach(p => platformSet.add(p)))
  return Array.from(platformSet).sort()
}

/**
 * Get featured games for the hero section.
 */
export async function getFeaturedGames(): Promise<Game[]> {
  await simulateDelay(200, 400)
  return games.filter(g => g.featured)
}
