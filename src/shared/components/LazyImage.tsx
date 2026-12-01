import { useIntersectionObserver } from '@/shared/hooks'
import { cn, getSteamImageCandidates } from '@/shared/utils'
import { useState, useCallback, useMemo } from 'react'

interface LazyImageProps {
  src: string
  alt: string
  className?: string
  width?: number
  height?: number
  steamAppId?: number
  priority?: boolean
}

function LazyImageInner({
  candidates,
  alt,
  className,
  width,
  height,
  priority = false,
}: {
  candidates: string[]
  alt: string
  className?: string
  width?: number
  height?: number
  priority?: boolean
}) {
  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const { ref, isIntersecting } = useIntersectionObserver({ triggerOnce: true })

  const hasError = attempt >= candidates.length
  const currentSrc = candidates[attempt]
  const shouldRender = priority || isIntersecting

  const handleLoad = useCallback(() => setLoaded(true), [])
  const handleError = useCallback(() => {
    setLoaded(false)
    setAttempt(prev => prev + 1)
  }, [])

  return (
    <div
      ref={ref as React.Ref<HTMLDivElement>}
      className={cn('relative overflow-hidden bg-surface-800', className)}
      style={{ width, height }}
    >
      {/* Skeleton placeholder */}
      {!loaded && !hasError && (
        <div className="absolute inset-0 animate-skeleton bg-surface-700" />
      )}

      {/* Error fallback */}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-surface-800 text-surface-500">
          <svg
            className="w-8 h-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5a1.5 1.5 0 001.5-1.5V5.25a1.5 1.5 0 00-1.5-1.5H3.75a1.5 1.5 0 00-1.5 1.5v14.25a1.5 1.5 0 001.5 1.5z"
            />
          </svg>
        </div>
      )}

      {/* Actual image with automatic CDN mirror fallback */}
      {shouldRender && !hasError && (
        <img
          key={currentSrc}
          src={currentSrc}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onLoad={handleLoad}
          onError={handleError}
          className={cn(
            'w-full h-full object-cover transition-opacity duration-300',
            loaded ? 'opacity-100' : 'opacity-0'
          )}
        />
      )}
    </div>
  )
}

/**
 * Lazy-loaded image component using IntersectionObserver and multi-CDN Steam fallback.
 * Keyed by `src` so changing `src` automatically resets load/error state cleanly.
 */
export function LazyImage({ src, alt, className, width, height, steamAppId, priority }: LazyImageProps) {
  const candidates = useMemo(() => getSteamImageCandidates(src, steamAppId), [src, steamAppId])

  return (
    <LazyImageInner
      key={src}
      candidates={candidates}
      alt={alt}
      className={className}
      width={width}
      height={height}
      priority={priority}
    />
  )
}
