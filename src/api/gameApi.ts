import { games } from '@/data/games'
import type { Game, Genre, Platform, CatalogParams, PaginatedResponse, SortOption } from '@/shared/types'
import { getDiscountedPrice } from '@/shared/utils'

/**
 * Simulates network delay for realistic loading states.
 */
function simulateDelay(min = 120, max = 320): Promise<void> {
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
      return sorted.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1
        return (b.metacriticScore ?? 0) - (a.metacriticScore ?? 0)
      })
  }
}

/**
 * Filter games by search query across title, developer, publisher, and tags.
 */
function matchesSearch(game: Game, search: string): boolean {
  const trimmed = search.trim().toLowerCase()
  if (!trimmed) return true

  return (
    game.title.toLowerCase().includes(trimmed) ||
    game.developer.toLowerCase().includes(trimmed) ||
    game.publisher.toLowerCase().includes(trimmed) ||
    game.tags.some(tag => tag.toLowerCase().includes(trimmed))
  )
}

/**
 * Get paginated, filtered, sorted game list.
 */
export async function getGames(params: CatalogParams): Promise<PaginatedResponse<Game>> {
  await simulateDelay()

  let filtered = games.filter(game => {
    if (!matchesSearch(game, params.filters.search)) return false

    if (params.filters.genres.length > 0) {
      if (!params.filters.genres.some(g => game.genres.includes(g))) return false
    }

    if (params.filters.platforms.length > 0) {
      if (!params.filters.platforms.some(p => game.platforms.includes(p))) return false
    }

    const price = effectivePrice(game)
    if (price < params.filters.priceRange[0] || price > params.filters.priceRange[1]) return false

    if (params.filters.onSaleOnly && game.discountPercent === 0) return false
    if (params.filters.freeOnly && game.price > 0) return false

    return true
  })

  filtered = sortGames(filtered, params.sort)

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
  await simulateDelay(120, 280)
  return games.find(g => g.slug === slug) ?? null
}

/**
 * Search games synchronously or asynchronously for instant autocomplete & Command Palette.
 */
export async function searchGames(query: string, limit = 8): Promise<Game[]> {
  await simulateDelay(60, 140)
  if (!query.trim()) return []
  return games.filter(g => matchesSearch(g, query)).slice(0, limit)
}

/**
 * Synchronous search helper for instant zero-flicker palette filtering.
 */
export function searchGamesInstant(query: string, limit = 8): Game[] {
  if (!query.trim()) return []
  return games.filter(g => matchesSearch(g, query)).slice(0, limit)
}

/**
 * Get all available genres from the catalog.
 */
export async function getGenres(): Promise<Genre[]> {
  await simulateDelay(60, 120)
  const genreSet = new Set<Genre>()
  games.forEach(g => g.genres.forEach(genre => genreSet.add(genre)))
  return Array.from(genreSet).sort()
}

/**
 * Get all available platforms from the catalog.
 */
export async function getPlatforms(): Promise<Platform[]> {
  await simulateDelay(60, 120)
  const platformSet = new Set<Platform>()
  games.forEach(g => g.platforms.forEach(p => platformSet.add(p)))
  return Array.from(platformSet).sort()
}

/**
 * Get featured games for the hero spotlight carousel.
 */
export async function getFeaturedGames(): Promise<Game[]> {
  await simulateDelay(100, 220)
  return games.filter(g => g.featured)
}

/**
 * Get related games scored by overlapping genres and tags.
 */
export function getRelatedGames(target: Game, limit = 4): Game[] {
  return games
    .filter(g => g.id !== target.id)
    .map(g => {
      const genreOverlap = g.genres.filter(genre => target.genres.includes(genre)).length * 3
      const tagOverlap = g.tags.filter(tag => target.tags.includes(tag)).length * 2
      const sameDev = g.developer === target.developer ? 2 : 0
      return { game: g, score: genreOverlap + tagOverlap + sameDev }
    })
    .sort((a, b) => b.score - a.score || (b.game.metacriticScore ?? 0) - (a.game.metacriticScore ?? 0))
    .slice(0, limit)
    .map(entry => entry.game)
}
