import { clsx, type ClassValue } from 'clsx'

/**
 * Merge class names conditionally.
 * Lightweight alternative to tailwind-merge — uses clsx for conditional classes.
 * 
 * Why not tailwind-merge? It adds ~3kb gzipped for conflict resolution
 * we don't need since we control all our class compositions.
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs)
}
