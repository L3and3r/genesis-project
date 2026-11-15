import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CHAPTERS } from '@/data/chapters/chapters'
import { usePlayerStore } from './playerStore'
import { persistStorage, useSaveStatus } from './storage'

export type ChapterStatus = 'locked' | 'available' | 'in-progress' | 'completed'

/**
 * Voortgang van de speler, lokaal opgeslagen (localStorage, sleutel `genesis.progress`).
 * Ondersteunt hervatten (via currentScreen/currentChapter) en wissen (resetProgress).
 */
interface GameState {
  currentChapter: string
  currentScreen: string
  completedChapters: string[]
  unlockedChapters: string[]
  startedChapters: string[]
  /** Afgeronde whitepaper-secties (hoofdstuk 01), 1..12 */
  completedSections: number[]
  /** Behaalde sterren per level (spelmodus), bv. { '1': 3 } */
  levelStars: Record<string, number>
  currentYear: number
  /** 0..1 over alle hoofdstukken */
  progress: number
  setCurrentScreen: (s: string) => void
  startChapter: (id: string) => void
  completeChapter: (id: string) => void
  /**
   * PROTOTYPE (sprint 1): markeert hoofdstukken 00 t/m `index` als voltooid,
   * zodat de meegroeiende Control Room te beoordelen is. -1 = niets voltooid.
   */
  setCompletedUpTo: (index: number) => void
  completeSection: (n: number) => void
  /** Legt de sterren van een level vast; de beste score blijft staan */
  recordLevel: (id: string, stars: number) => void
  /** Wist alle voortgang op dit apparaat */
  resetProgress: () => void
}

const BASE_UNLOCKED = ['00', '01']

/** Afgeleide stand na een set voltooide hoofdstukken. */
function derive(completed: string[]) {
  const ids = CHAPTERS.map((c) => c.id)
  // een hoofdstuk gaat open zodra het vorige voltooid is (00 en 01 zijn altijd open)
  const successors = completed.map((id) => ids[ids.indexOf(id) + 1]).filter(Boolean)
  const unlocked = ids.filter((id) => BASE_UNLOCKED.includes(id) || completed.includes(id) || successors.includes(id))
  // het huidige hoofdstuk is het eerste open hoofdstuk dat nog niet voltooid is
  const next = unlocked.find((id) => !completed.includes(id)) ?? ids[ids.length - 1]
  const nextMeta = CHAPTERS.find((c) => c.id === next)!
  return {
    completedChapters: completed,
    unlockedChapters: unlocked,
    currentChapter: next,
    currentYear: nextMeta.year,
    progress: completed.length / CHAPTERS.length,
  }
}

const INITIAL = {
  currentChapter: '00',
  currentScreen: '/',
  completedChapters: [] as string[],
  unlockedChapters: BASE_UNLOCKED,
  startedChapters: [] as string[],
  completedSections: [] as number[],
  levelStars: {} as Record<string, number>,
  currentYear: 2008,
  progress: 0,
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      ...INITIAL,
      setCurrentScreen: (currentScreen) => set({ currentScreen }),
      startChapter: (id) => {
        const s = get()
        if (!s.unlockedChapters.includes(id) || s.startedChapters.includes(id)) return
        set({ startedChapters: [...s.startedChapters, id] })
      },
      completeChapter: (id) => {
        const s = get()
        if (s.completedChapters.includes(id) || !s.unlockedChapters.includes(id)) return
        const order = CHAPTERS.map((c) => c.id)
        const completed = [...s.completedChapters, id].sort((a, b) => order.indexOf(a) - order.indexOf(b))
        set({ ...derive(completed), startedChapters: Array.from(new Set([...s.startedChapters, id])) })
      },
      completeSection: (n) => {
        const s = get()
        if (!Number.isInteger(n) || n < 1 || n > 12 || s.completedSections.includes(n)) return
        set({ completedSections: [...s.completedSections, n].sort((a, b) => a - b) })
      },
      recordLevel: (id, stars) => {
        const s = get()
        const n = Math.max(0, Math.min(3, Math.round(stars)))
        if ((s.levelStars[id] ?? -1) >= n) return
        set({ levelStars: { ...s.levelStars, [id]: n } })
      },
      setCompletedUpTo: (index) => {
        const completed = CHAPTERS.slice(0, index + 1).map((c) => c.id)
        set({ ...derive(completed), startedChapters: completed })
      },
      resetProgress: () => {
        set({ ...INITIAL })
        // beslissingen horen bij de voortgang
        usePlayerStore.getState().resetDecisions()
        useSaveStatus.setState({ lastSavedAt: Date.now() })
      },
    }),
    {
      name: 'genesis.progress',
      version: 1,
      storage: persistStorage,
      partialize: (s) => ({
        currentChapter: s.currentChapter,
        currentScreen: s.currentScreen,
        completedChapters: s.completedChapters,
        unlockedChapters: s.unlockedChapters,
        startedChapters: s.startedChapters,
        completedSections: s.completedSections,
        levelStars: s.levelStars,
        currentYear: s.currentYear,
        progress: s.progress,
      }),
      // ontgrendeling altijd opnieuw afleiden: oude of gemanipuleerde opslag kan niets ontgrendelen wat niet klopt
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<GameState>
        const ids = new Set(CHAPTERS.map((c) => c.id))
        const completed = (p.completedChapters ?? []).filter((id) => ids.has(id))
        const started = (p.startedChapters ?? []).filter((id) => ids.has(id))
        const sections = (p.completedSections ?? []).filter((n) => Number.isInteger(n) && n >= 1 && n <= 12)
        return {
          ...current,
          ...derive(completed),
          startedChapters: started,
          completedSections: Array.from(new Set(sections)).sort((a, b) => a - b),
          levelStars: Object.fromEntries(
            Object.entries(p.levelStars && typeof p.levelStars === 'object' ? p.levelStars : {}).filter(
              ([k, v]) => /^\d{1,2}$/.test(k) && Number.isInteger(v) && v >= 0 && v <= 3,
            ),
          ),
          currentScreen: typeof p.currentScreen === 'string' ? p.currentScreen : '/',
        }
      },
    },
  ),
)

/** Is er voortgang om te hervatten? */
export const hasProgress = (s: Pick<GameState, 'startedChapters' | 'completedChapters'>) =>
  s.startedChapters.length > 0 || s.completedChapters.length > 0

/** Status van een hoofdstuk voor tegels en indicatoren. */
export function chapterStatus(
  id: string,
  s: Pick<GameState, 'completedChapters' | 'unlockedChapters' | 'startedChapters'>,
): ChapterStatus {
  if (s.completedChapters.includes(id)) return 'completed'
  if (!s.unlockedChapters.includes(id)) return 'locked'
  if (s.startedChapters.includes(id)) return 'in-progress'
  return 'available'
}
