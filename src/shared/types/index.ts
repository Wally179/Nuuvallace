// ============================================
// Core Domain Types
// ============================================

export type Platform = 'pc' | 'playstation' | 'xbox' | 'nintendo' | 'mac' | 'linux'

export type Genre =
  | 'action'
  | 'adventure'
  | 'rpg'
  | 'strategy'
  | 'simulation'
  | 'sports'
  | 'racing'
  | 'puzzle'
  | 'horror'
  | 'indie'
  | 'shooter'
  | 'open-world'
  | 'platformer'
  | 'fighting'
  | 'survival'

export interface Screenshot {
  id: string
  url: string
  alt: string
}

export interface SystemRequirements {
  os: string
  processor: string
  memory: string
  graphics: string
  storage: string
}

export interface Game {
  id: string
  slug: string
  title: string
  description: string
  shortDescription: string
  developer: string
  publisher: string
  releaseDate: string
  price: number
  discountPercent: number
  coverImage: string
  headerImage: string
  screenshots: Screenshot[]
  platforms: Platform[]
  genres: Genre[]
  metacriticScore: number | null
  tags: string[]
  systemRequirements: {
    minimum: SystemRequirements
    recommended: SystemRequirements
  }
  featured: boolean
}

// ============================================
// Filter & Sort Types
// ============================================

export interface FilterState {
  genres: Genre[]
  platforms: Platform[]
  priceRange: [number, number]
  search: string
  onSaleOnly: boolean
}

export type SortOption = 'relevance' | 'price-asc' | 'price-desc' | 'rating' | 'name' | 'release-date'

export interface CatalogParams {
  filters: FilterState
  sort: SortOption
  page: number
  pageSize: number
}

// ============================================
// API Response Types
// ============================================

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

export interface ApiError {
  message: string
  code: string
}
