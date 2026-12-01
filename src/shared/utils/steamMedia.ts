/**
 * Multi-CDN Steam static asset fallback builder.
 * Valve distributes assets across Cloudflare, Fastly, and Akamai.
 * Generating mirror URLs allows LazyImage to seamlessly recover from regional CDN glitches.
 */
const STEAM_CDN_MIRRORS = [
  'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps',
  'https://cdn.cloudflare.steamstatic.com/steam/apps',
  'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps',
]

export function getSteamImageCandidates(primaryUrl: string, steamAppId?: number): string[] {
  const candidates = new Set<string>([primaryUrl])

  const match = primaryUrl.match(/\/steam\/apps\/(\d+)\/([^?#]+)/)
  const appId = steamAppId ?? (match ? Number(match[1]) : undefined)
  const assetPath = match ? match[2] : undefined

  if (appId && assetPath) {
    for (const mirror of STEAM_CDN_MIRRORS) {
      candidates.add(`${mirror}/${appId}/${assetPath}`)
    }
    // If library portrait or screenshot fails, fall back gracefully to header / capsule
    if (assetPath !== 'header.jpg') {
      candidates.add(`https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appId}/header.jpg`)
      candidates.add(`https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/header.jpg`)
    }
    if (assetPath !== 'capsule_616x353.jpg') {
      candidates.add(`https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/capsule_616x353.jpg`)
    }
  }

  return Array.from(candidates)
}
