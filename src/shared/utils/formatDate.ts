import type { Locale } from '@/shared/i18n'
import type { SystemRequirements } from '@/shared/types'

/**
 * Parse an ISO date string (YYYY-MM-DD) safely in local calendar time
 * to prevent timezone off-by-one-day shifts (e.g. UTC midnight in GMT-3).
 */
export function formatReleaseDate(dateStr: string, locale: Locale): string {
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/)
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(dateStr)

  if (Number.isNaN(date.getTime())) return dateStr

  return date.toLocaleDateString(locale === 'pt' ? 'pt-BR' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/**
 * Estimate a hardware profile tier based on recommended RAM & storage strings.
 */
export function classifyHardwareTier(recommended: SystemRequirements): 'light' | 'mid' | 'high' {
  const memMatch = recommended.memory.match(/(\d+)/)
  const ramGb = memMatch ? Number(memMatch[1]) : 8
  const gpu = recommended.graphics.toLowerCase()

  if (ramGb >= 16 || /rtx|2060|2070|3070|5700|6700/.test(gpu)) {
    return 'high'
  }
  if (ramGb <= 4 && !/gtx\s*(9|10|16|20|30)/.test(gpu)) {
    return 'light'
  }
  return 'mid'
}
