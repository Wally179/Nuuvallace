import { useCallback } from 'react'
import { useCurrencyStore } from '@/shared/stores/currencyStore'
import { useTranslation } from '@/shared/i18n'
import { formatConvertedPrice, convertUsdToBrl } from '@/shared/utils'

export function useDisplayPrice() {
  const { locale } = useTranslation()
  const currency = useCurrencyStore(s => s.currency)
  const rates = useCurrencyStore(s => s.rates)

  const formatBrl = useCallback(
    (priceBrl: number) => formatConvertedPrice(priceBrl, currency, rates, locale),
    [currency, rates, locale]
  )

  const formatUsd = useCallback(
    (priceUsd: number) => {
      const priceBrl = convertUsdToBrl(priceUsd, rates)
      return formatConvertedPrice(priceBrl, currency, rates, locale)
    },
    [currency, rates, locale]
  )

  return { currency, rates, formatBrl, formatUsd }
}
