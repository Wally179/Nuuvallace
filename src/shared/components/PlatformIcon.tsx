import { Monitor, Apple, Terminal } from 'lucide-react'
import type { Platform } from '@/shared/types'

interface PlatformIconProps {
  platform: Platform
  className?: string
  label?: string
}

/**
 * Distinct SVG icons per gaming platform for clear visual recognition & screen reader labels.
 */
export function PlatformIcon({ platform, className = 'w-3.5 h-3.5', label }: PlatformIconProps) {
  switch (platform) {
    case 'pc':
      return <Monitor className={className} aria-label={label || 'PC'} />
    case 'mac':
      return <Apple className={className} aria-label={label || 'Mac'} />
    case 'linux':
      return <Terminal className={className} aria-label={label || 'Linux'} />
    case 'playstation':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} role="img" aria-label={label || 'PlayStation'}>
          <path d="M9.5 4v15.2l3.2 1.1V8.6c0-1 .5-1.5 1.2-1.3.9.2 1.1 1 1.1 2v3.6c2.2 1 3.9 0 3.9-2.8 0-2.7-1-3.9-3.9-4.9C13.6 4.7 11.2 4.2 9.5 4zm-6.9 11.4c-1.5.5-1.8 1.5-.8 2.2 1.1.7 3 .9 4.7.3l2.2-.8v-2l-2.1.7c-.8.3-1.6.2-1.9-.1-.3-.3.1-.7.9-1l3.1-1v-2l-6.1 2.2zm18.7-.5c-1.4-.5-3-.6-4.5-.2l-1.9.6v2.1l1.8-.6c.8-.3 1.7-.2 2 .1.4.3 0 .7-.8 1l-3 1v2l5.8-2c1.6-.6 2.1-1.6 1.2-2.4-.2-.2-.4-.4-.6-.6z" />
        </svg>
      )
    case 'xbox':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} role="img" aria-label={label || 'Xbox'}>
          <circle cx="12" cy="12" r="9" />
          <path d="M6.5 6.5c2.2 1.2 4 3.1 5.5 5.5 1.5-2.4 3.3-4.3 5.5-5.5" strokeLinecap="round" />
          <path d="M7 18c1.5-2.3 3.2-4.3 5-6 1.8 1.7 3.5 3.7 5 6" strokeLinecap="round" />
        </svg>
      )
    case 'nintendo':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} role="img" aria-label={label || 'Nintendo'}>
          <rect x="3" y="5" width="7.5" height="14" rx="3" />
          <rect x="13.5" y="5" width="7.5" height="14" rx="3" />
          <circle cx="6.75" cy="9.5" r="1.2" fill="currentColor" />
          <circle cx="17.25" cy="14.5" r="1.2" fill="currentColor" />
        </svg>
      )
  }
}
