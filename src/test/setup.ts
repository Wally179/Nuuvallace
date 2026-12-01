import '@testing-library/jest-dom'
import { vi } from 'vitest'

if (typeof globalThis.IntersectionObserver === 'undefined') {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  )
}
