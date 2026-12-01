import type { CurrencyCode } from '@/shared/types'

/**
 * Default reference exchange rates (1 BRL -> target currency)
 * used as safe fallback before live rates load or when offline.
 */
export const DEFAULT_BRL_RATES: Record<CurrencyCode, number> = {
  BRL: 1,
  USD: 0.175, // ~ R$ 5.71 / USD
  EUR: 0.162, // ~ R$ 6.17 / EUR
}

const currencyLocaleMap: Record<CurrencyCode, string> = {
  BRL: 'pt-BR',
  USD: 'en-US',
  EUR: 'de-DE',
}

/**
 * Convert a BRL base price to a target currency.
 */
export function convertFromBrl(
  priceBrl: number,
  currency: CurrencyCode = 'BRL',
  rates: Record<CurrencyCode, number> = DEFAULT_BRL_RATES
): number {
  if (currency === 'BRL') return priceBrl
  const rate = rates[currency] ?? DEFAULT_BRL_RATES[currency]
  return priceBrl * rate
}

/**
 * Convert a USD price (e.g. from CheapShark) to BRL using the active rates.
 */
export function convertUsdToBrl(
  priceUsd: number,
  rates: Record<CurrencyCode, number> = DEFAULT_BRL_RATES
): number {
  const usdPerBrl = rates.USD || DEFAULT_BRL_RATES.USD
  return priceUsd / usdPerBrl
}

/**
 * Format a price in BRL (or another currency when explicitly specified).
 * Uses Intl.NumberFormat for locale-aware formatting.
 */
export function formatPrice(
  price: number,
  locale = 'pt-BR',
  currency: CurrencyCode = 'BRL'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price)
}

/**
 * Format a BRL-denominated price in the user's selected display currency.
 */
export function formatConvertedPrice(
  priceBrl: number,
  currency: CurrencyCode = 'BRL',
  rates: Record<CurrencyCode, number> = DEFAULT_BRL_RATES,
  preferredLocale?: 'en' | 'pt'
): string {
  const converted = convertFromBrl(priceBrl, currency, rates)
  const locale =
    currency === 'BRL'
      ? 'pt-BR'
      : preferredLocale === 'pt' && currency === 'EUR'
        ? 'pt-PT'
        : currencyLocaleMap[currency]
  return formatPrice(converted, locale, currency)
}

/**
 * Calculate the discounted price.
 */
export function getDiscountedPrice(price: number, discountPercent: number): number {
  return price * (1 - discountPercent / 100)
}

/**
 * Format a discount percentage for display.
 */
export function formatDiscount(discountPercent: number): string {
  return `-${Math.round(discountPercent)}%`
}

/**
 * Check if a game is free.
 */
export function isFree(price: number): boolean {
  return price === 0
}
