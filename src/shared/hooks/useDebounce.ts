import { useState, useEffect } from 'react'

/**
 * Debounce a value by a specified delay.
 * Returns the debounced value that only updates after the delay has passed
 * without the source value changing.
 * 
 * Used primarily for search input to avoid triggering API calls on every keystroke.
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(timer)
    }
  }, [value, delay])

  return debouncedValue
}
