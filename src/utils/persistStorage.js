import { createJSONStorage } from 'zustand/middleware'

export const createExpiringStorage = (ttlMs) =>
  createJSONStorage(() => ({
    getItem: (name) => {
      const raw = sessionStorage.getItem(name)
      if (!raw) return null
      try {
        const { value, expiry } = JSON.parse(raw)
        if (expiry && Date.now() > expiry) {
          sessionStorage.removeItem(name)
          return null
        }
        return value
      } catch {
        return null
      }
    },
    setItem: (name, value) => {
      sessionStorage.setItem(
        name,
        JSON.stringify({ value, expiry: Date.now() + ttlMs }),
      )
    },
    removeItem: (name) => sessionStorage.removeItem(name),
  }))

export const DRAFT_TTL_MS = 1000 * 60 * 60 * 2
