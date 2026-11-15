import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { persistStorage } from './storage'

/**
 * Beslissingen van de speler (TO §2.3 PlayerDecision, §2.5 playerStore).
 * Lokaal opgeslagen onder `genesis.player`.
 */
export interface PlayerDecision {
  id: string
  chapterId: string
  decisionType: string
  selectedOption: string
  consequences: string[]
  timestamp: number
}

interface PlayerState {
  decisions: PlayerDecision[]
  /** Legt een beslissing vast; een tweede keer dezelfde id vervangt de eerste */
  recordDecision: (d: Omit<PlayerDecision, 'timestamp'>) => void
  decisionFor: (id: string) => PlayerDecision | undefined
  resetDecisions: () => void
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      decisions: [],
      recordDecision: (d) =>
        set({ decisions: [...get().decisions.filter((x) => x.id !== d.id), { ...d, timestamp: Date.now() }] }),
      decisionFor: (id) => get().decisions.find((d) => d.id === id),
      resetDecisions: () => set({ decisions: [] }),
    }),
    {
      name: 'genesis.player',
      version: 1,
      storage: persistStorage,
      partialize: (s) => ({ decisions: s.decisions }),
    },
  ),
)
