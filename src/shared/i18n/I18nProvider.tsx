import { useState, useCallback, useEffect, type ReactNode } from 'react'
import { I18nContext } from './context'
import { translations } from './translations'
import type { Locale } from './types'

function getInitialLocale(): Locale {
  try {
    const stored = localStorage.getItem('nuuvallace-locale')
    if (stored === 'en' || stored === 'pt') return stored
    const browserLang = navigator.language.slice(0, 2)
    return browserLang === 'pt' ? 'pt' : 'en'
  } catch {
    return 'pt'
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale)

  useEffect(() => {
    document.documentElement.lang = locale === 'pt' ? 'pt-BR' : 'en'
  }, [locale])

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale)
    try {
      localStorage.setItem('nuuvallace-locale', newLocale)
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [])

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      let text = translations[locale][key] || key

      if (params) {
        Object.entries(params).forEach(([paramKey, paramValue]) => {
          text = text.replace(`{${paramKey}}`, String(paramValue))
        })
      }

      return text
    },
    [locale]
  )

  return (
    <I18nContext value={{ locale, setLocale, t }}>
      {children}
    </I18nContext>
  )
}
