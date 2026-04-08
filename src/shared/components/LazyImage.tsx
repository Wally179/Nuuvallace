import { useIntersectionObserver } from '@/shared/hooks'
import { cn } from '@/shared/utils'
import { useState, useCallback } from 'react'

interface LazyImageProps {
  src: string
  alt: string
  className?: string
  width?: number
  height?: number
}

/**
 * Lazy-loaded image component using IntersectionObserver.
 * 
 * Features:
 * - Only loads when entering viewport (with 100px rootMargin for preloading)
 * - Smooth fade-in transition on load
 * - Fallback skeleton while loading
 * - Graceful error handling with placeholder
 * - Native loading="lazy" and decoding="async" for additional browser-level optimization
 */
export function LazyImage({ src, alt, className, width, height }: LazyImageProps) {
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)
  const { ref, isIntersecting } = useIntersectionObserver({ triggerOnce: true })

  const handleLoad = useCallback(() => setLoaded(true), [])
  const handleError = useCallback(() => setError(true), [])

  return (
    <div
      ref={ref as React.Ref<HTMLDivElement>}
      className={cn('relative overflow-hidden bg-surface-800', className)}
      style={{ width, height }}
    >
      {/* Skeleton placeholder */}
      {!loaded && !error && (
        <div className="absolute inset-0 animate-skeleton bg-surface-700" />
      )}

      {/* Error fallback */}
      {error && (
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

      {/* Actual image — only rendered when in viewport */}
      {isIntersecting && !error && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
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
