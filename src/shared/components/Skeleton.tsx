import { cn } from '@/shared/utils'

interface SkeletonProps {
  className?: string
  variant?: 'rectangle' | 'circle' | 'text'
  width?: string | number
  height?: string | number
  lines?: number
}

/**
 * Skeleton loading component.
 * Supports rectangle, circle, and multi-line text variants.
 * Uses CSS animation from our design system for consistent pulse effect.
 */
export function Skeleton({
  className,
  variant = 'rectangle',
  width,
  height,
  lines = 1,
}: SkeletonProps) {
  const baseClasses = 'animate-skeleton rounded bg-surface-700 dark:bg-surface-700 light:bg-gray-200'

  if (variant === 'text' && lines > 1) {
    return (
      <div className={cn('space-y-2', className)} role="status" aria-label="Loading">
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn(baseClasses, 'h-4', i === lines - 1 && 'w-3/4')}
            style={{ width: i === lines - 1 ? '75%' : width }}
          />
        ))}
        <span className="sr-only">Loading...</span>
      </div>
    )
  }

  if (variant === 'circle') {
    return (
      <div
        className={cn(baseClasses, 'rounded-full', className)}
        style={{ width: width || 40, height: height || width || 40 }}
        role="status"
        aria-label="Loading"
      >
        <span className="sr-only">Loading...</span>
      </div>
    )
  }

  return (
    <div
      className={cn(baseClasses, className)}
      style={{ width, height }}
      role="status"
      aria-label="Loading"
    >
      <span className="sr-only">Loading...</span>
    </div>
  )
}

/**
 * Pre-built skeleton for game cards.
 */
export function GameCardSkeleton() {
  return (
    <div className="rounded-xl overflow-hidden bg-surface-800 dark:bg-surface-800">
      <Skeleton className="w-full h-44 rounded-none" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex justify-between items-center pt-2">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-4 w-16" />
        </div>
      </div>
    </div>
  )
}
