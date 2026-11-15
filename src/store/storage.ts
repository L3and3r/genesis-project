import { create } from 'zustand'
import { createJSONStorage, type StateStorage } from 'zustand/middleware'

/**
 * Status van de lokale opslag, voor de save-indicator.
 * Los van de game-state zodat schrijven geen nieuwe schrijfactie veroorzaakt.
 */
interface SaveStatus {
  lastSavedAt: number | null
  available: boolean
  markSaved: () => void
  markUnavailable: () => void
}

export const useSaveStatus = create<SaveStatus>()((set) => ({
  lastSavedAt: null,
  available: true,
  markSaved: () => set({ lastSavedAt: Date.now(), available: true }),
  markUnavailable: () => set({ available: false }),
}))

/** Sleutels die als "voortgang" tellen voor de indicator (instellingen niet). */
const PROGRESS_KEYS = new Set(['genesis.progress', 'genesis.player'])

/**
 * localStorage met vangnet: in een privévenster, bij geblokkeerde site-data
 * of in een sandbox kan elke aanroep een fout gooien. Dan speelt de app
 * gewoon verder zonder opslag en meldt de indicator dat.
 */
export const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name)
    } catch {
      useSaveStatus.getState().markUnavailable()
      return null
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value)
      if (PROGRESS_KEYS.has(name)) useSaveStatus.getState().markSaved()
    } catch {
      useSaveStatus.getState().markUnavailable()
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name)
    } catch {
      useSaveStatus.getState().markUnavailable()
    }
  },
}

export const persistStorage = createJSONStorage(() => safeLocalStorage)
