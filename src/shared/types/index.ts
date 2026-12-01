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

export type CurrencyCode = 'BRL' | 'USD' | 'EUR'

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
  steamAppId?: number
  title: string
  description: string
  descriptionEn?: string
  shortDescription: string
  shortDescriptionEn?: string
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
  freeOnly?: boolean
}

export type SortOption = 'relevance' | 'price-asc' | 'price-desc' | 'rating' | 'name' | 'release-date'

export interface CatalogParams {
  filters: FilterState
  sort: SortOption
  page: number
  pageSize: number
}

// ============================================
// API Response & External Data Types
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

export interface ExchangeRates {
  base: 'BRL'
  rates: Record<CurrencyCode, number>
  updatedAt: string
  source: 'awesomeapi' | 'frankfurter' | 'fallback'
  isLive: boolean
}

export interface CheapSharkDeal {
  dealID: string
  title: string
  gameID: string
  storeID: string
  salePrice: number
  normalPrice: number
  savings: number
  metacriticScore: number | null
  steamAppID: string | null
  steamRatingPercent: string | null
  dealRating: number
  thumb: string
  dealUrl: string
}

export interface CheapSharkStore {
  storeID: string
  storeName: string
  isActive: boolean
  icon: string
}

export interface GamePriceOffer {
  storeID: string
  storeName: string
  dealID: string
  priceUsd: number
  retailPriceUsd: number
  savingsPercent: number
  dealUrl: string
}

export interface GamePriceComparison {
  cheapSharkGameId: string | null
  cheapestEverUsd: number | null
  cheapestEverDate: string | null
  offers: GamePriceOffer[]
  source: 'cheapshark' | 'unavailable'
}

export interface CompatibilityInfo {
  steamDeck: 'verified' | 'playable' | 'unsupported' | 'unknown'
  protonDbTier: 'platinum' | 'gold' | 'silver' | 'bronze' | 'borked' | 'native' | null
  protonDbTotal?: number
}

// ============================================
// Checkout & Library Types
// ============================================

export type PaymentMethod = 'pix' | 'card'

export interface LibraryEntry {
  game: Game
  activationKey: string
  purchasedAt: string
  orderId: string
  paidPriceBrl: number
}

export interface SimulatedOrder {
  id: string
  createdAt: string
  paymentMethod: PaymentMethod
  email: string
  couponCode: string | null
  totalBrl: number
  items: LibraryEntry[]
}
