/**
 * Format a price in BRL (Brazilian Real) currency.
 * Uses Intl.NumberFormat for locale-aware formatting.
 */
export function formatPrice(price: number, locale = 'pt-BR'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  }).format(price)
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
