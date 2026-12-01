import { create } from 'zustand'

export type ToastType = 'success' | 'info' | 'error'

export interface ToastItem {
  id: string
  message: string
  type: ToastType
}

interface ToastState {
  toasts: ToastItem[]
  addToast: (message: string, type?: ToastType, durationMs?: number) => void
  removeToast: (id: string) => void
}

export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],

  addToast: (message, type = 'success', durationMs = 3200) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    set({ toasts: [...get().toasts.slice(-3), { id, message, type }] })
    setTimeout(() => {
      get().removeToast(id)
    }, durationMs)
  },

  removeToast: (id) => {
    set({ toasts: get().toasts.filter(t => t.id !== id) })
  },
}))
