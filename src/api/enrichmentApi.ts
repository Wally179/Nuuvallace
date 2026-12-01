import type { CompatibilityInfo, Screenshot } from '@/shared/types'
import { fetchJsonWithTimeout, getCached, setCached } from './cache'

const ENRICHMENT_TTL_MS = 60 * 60 * 1000 // 1 hour

export interface SteamEnrichmentResult {
  screenshots: Screenshot[]
  compatibility: CompatibilityInfo
}

interface SteamAppDetailsPayload {
  [appId: string]: {
    success: boolean
    data?: {
      screenshots?: Array<{ id: number; path_full: string; path_thumbnail: string }>
      steam_deck_compat_category?: number
    }
  }
}

interface ProtonDbPayload {
  tier?: 'platinum' | 'gold' | 'silver' | 'bronze' | 'borked' | 'native'
  total?: number
}

function mapDeckCategory(cat?: number): CompatibilityInfo['steamDeck'] {
  switch (cat) {
    case 3:
      return 'verified'
    case 2:
      return 'playable'
    case 1:
      return 'unsupported'
    default:
      return 'unknown'
  }
}

/**
 * Fetches optional live Steam Storefront screenshots + Steam Deck & ProtonDB status
 * via Vite's local dev/preview proxy (`/proxy/steam` & `/proxy/protondb`).
 * Gracefully degrades to null when running as a static bundle without proxy.
 */
export async function fetchGameEnrichment(
  steamAppId?: number,
  signal?: AbortSignal
): Promise<SteamEnrichmentResult | null> {
  if (!steamAppId) return null

  const cacheKey = `enrich:${steamAppId}`
  const cached = getCached<SteamEnrichmentResult>(cacheKey)
  if (cached) return cached

  const [steamRes, protonRes] = await Promise.allSettled([
    fetchJsonWithTimeout<SteamAppDetailsPayload>(
      `/proxy/steam/api/appdetails?appids=${steamAppId}&filters=screenshots,platforms,categories`,
      { timeoutMs: 2500, signal }
    ),
    fetchJsonWithTimeout<ProtonDbPayload>(
      `/proxy/protondb/api/v1/reports/summaries/${steamAppId}.json`,
      { timeoutMs: 2500, signal }
    ),
  ])

  let screenshots: Screenshot[] = []
  let steamDeck: CompatibilityInfo['steamDeck'] = 'unknown'

  if (steamRes.status === 'fulfilled') {
    const entry = steamRes.value?.[String(steamAppId)]
    if (entry?.success && entry.data) {
      screenshots = (entry.data.screenshots ?? []).slice(0, 6).map((ss, idx) => ({
        id: `steam-live-${steamAppId}-${ss.id ?? idx}`,
        url: ss.path_full,
        alt: `Screenshot ${idx + 1}`,
      }))
      steamDeck = mapDeckCategory(entry.data.steam_deck_compat_category)
    }
  }

  let protonDbTier: CompatibilityInfo['protonDbTier'] = null
  let protonDbTotal: number | undefined

  if (protonRes.status === 'fulfilled' && protonRes.value?.tier) {
    protonDbTier = protonRes.value.tier
    protonDbTotal = protonRes.value.total
  }

  if (screenshots.length === 0 && steamDeck === 'unknown' && !protonDbTier) {
    return null
  }

  const result: SteamEnrichmentResult = {
    screenshots,
    compatibility: {
      steamDeck,
      protonDbTier,
      protonDbTotal,
    },
  }
  setCached(cacheKey, result, ENRICHMENT_TTL_MS)
  return result
}

export interface GiveawayItem {
  id: string
  title: string
  worth: string
  thumbnail: string
  platforms: string
  openUrl: string
  isExternal: boolean
}

interface RawGiveaway {
  id: number
  title: string
  worth: string
  thumbnail: string
  platforms: string
  open_giveaway_url: string
}

export async function fetchLiveGiveaways(signal?: AbortSignal): Promise<GiveawayItem[]> {
  const cacheKey = 'gamerpower-giveaways'
  const cached = getCached<GiveawayItem[]>(cacheKey)
  if (cached) return cached

  try {
    const raw = await fetchJsonWithTimeout<RawGiveaway[]>(
      '/proxy/gamerpower/api/giveaways?platform=pc&type=game',
      { timeoutMs: 2500, signal }
    )
    const items = raw.slice(0, 4).map(g => ({
      id: String(g.id),
      title: g.title,
      worth: g.worth || 'Free',
      thumbnail: g.thumbnail,
      platforms: g.platforms,
      openUrl: g.open_giveaway_url,
      isExternal: true,
    }))
    setCached(cacheKey, items, 15 * 60 * 1000)
    return items
  } catch {
    return []
  }
}
