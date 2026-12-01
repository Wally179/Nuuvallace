import { useState, useCallback, useEffect, type ReactNode } from 'react'
import { ThemeContext, type Theme } from './context'

function getInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem('nuuvallace-theme')
    if (stored === 'dark' || stored === 'light') return stored
  } catch {
    // Ignore storage errors
  }
  return 'dark'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('dark', 'light')
    root.classList.add(theme)
    try {
      localStorage.setItem('nuuvallace-theme', theme)
    } catch {
      // Ignore storage errors
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  return (
    <ThemeContext value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext>
  )
}
