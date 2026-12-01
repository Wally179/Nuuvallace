interface CacheEntry<T> {
  value: T
  expiresAt: number
}

const memoryCache = new Map<string, CacheEntry<unknown>>()

export function clearApiCache(): void {
  memoryCache.clear()
  try {
    const keysToRemove: string[] = []
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i)
      if (k?.startsWith('nuuv-cache:')) keysToRemove.push(k)
    }
    keysToRemove.forEach(k => sessionStorage.removeItem(k))
  } catch {
    // Ignore storage errors
  }
}

export function getCached<T>(key: string): T | null {
  const now = Date.now()
  const mem = memoryCache.get(key)
  if (mem && mem.expiresAt > now) {
    return mem.value as T
  }

  try {
    const raw = sessionStorage.getItem(`nuuv-cache:${key}`)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CacheEntry<T>
    if (parsed.expiresAt > now) {
      memoryCache.set(key, parsed)
      return parsed.value
    }
    sessionStorage.removeItem(`nuuv-cache:${key}`)
  } catch {
    // Ignore sessionStorage errors (private browsing / SSR / test)
  }
  return null
}

export function setCached<T>(key: string, value: T, ttlMs: number): void {
  const entry: CacheEntry<T> = {
    value,
    expiresAt: Date.now() + ttlMs,
  }
  memoryCache.set(key, entry)
  try {
    sessionStorage.setItem(`nuuv-cache:${key}`, JSON.stringify(entry))
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchJsonWithTimeout<T>(
  url: string,
  options: { timeoutMs?: number; signal?: AbortSignal } = {}
): Promise<T> {
  const { timeoutMs = 4500, signal } = options
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  const abortFromParent = () => controller.abort()
  signal?.addEventListener('abort', abortFromParent, { once: true })

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const contentType = response.headers.get('content-type') || ''
    if (!contentType.includes('application/json') && !contentType.includes('text/plain')) {
      throw new Error('Non-JSON response')
    }

    return (await response.json()) as T
  } finally {
    clearTimeout(timeoutId)
    signal?.removeEventListener('abort', abortFromParent)
  }
}
