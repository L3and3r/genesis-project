import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { persistStorage } from './storage'

export type LearningLevel = 'beginner' | 'intermediate' | 'deep-dive'

interface SettingsState {
  soundEnabled: boolean
  animationsEnabled: boolean
  /** Handmatige voorkeur; de systeeminstelling prefers-reduced-motion telt altijd mee. */
  reducedMotion: boolean
  learningLevel: LearningLevel
  /** Rondleiding in de Control Room al gezien */
  tourSeen: boolean
  setTourSeen: (v: boolean) => void
  setSoundEnabled: (v: boolean) => void
  setAnimationsEnabled: (v: boolean) => void
  setReducedMotion: (v: boolean) => void
  setLearningLevel: (v: LearningLevel) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      soundEnabled: false,
      animationsEnabled: true,
      reducedMotion: false,
      learningLevel: 'beginner',
      tourSeen: false,
      setTourSeen: (tourSeen) => set({ tourSeen }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setAnimationsEnabled: (animationsEnabled) => set({ animationsEnabled }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      setLearningLevel: (learningLevel) => set({ learningLevel }),
    }),
    { name: 'genesis.settings', version: 1, storage: persistStorage },
  ),
)
