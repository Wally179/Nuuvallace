import { useEffect, useRef, useState, useCallback } from 'react'

interface UseIntersectionObserverOptions {
  threshold?: number
  rootMargin?: string
  triggerOnce?: boolean
}

/**
 * Custom hook for IntersectionObserver.
 * Used for lazy loading images and infinite scroll triggers.
 * 
 * The triggerOnce option disconnects after the first intersection,
 * which is ideal for lazy-loaded images that only need to load once.
 */
export function useIntersectionObserver({
  threshold = 0,
  rootMargin = '100px',
  triggerOnce = true,
}: UseIntersectionObserverOptions = {}) {
  const [isIntersecting, setIsIntersecting] = useState(false)
  const [hasIntersected, setHasIntersected] = useState(false)
  const ref = useRef<HTMLElement | null>(null)

  const setRef = useCallback((node: HTMLElement | null) => {
    ref.current = node
  }, [])

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (triggerOnce && hasIntersected) return
    if (typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      ([entry]) => {
        const intersecting = entry.isIntersecting
        setIsIntersecting(intersecting)

        if (intersecting && triggerOnce) {
          setHasIntersected(true)
          observer.disconnect()
        }
      },
      { threshold, rootMargin }
    )

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [threshold, rootMargin, triggerOnce, hasIntersected])

  return { ref: setRef, isIntersecting: triggerOnce ? hasIntersected || isIntersecting : isIntersecting }
}
