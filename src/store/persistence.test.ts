import { useGameStore } from './gameStore'
import { useSaveStatus } from './storage'

const KEY = 'genesis.progress'
const stored = () => JSON.parse(localStorage.getItem(KEY) ?? '{}').state

describe('lokale opslag van voortgang', () => {
  beforeEach(() => {
    localStorage.clear()
    useGameStore.getState().resetProgress()
  })

  it('slaat een voltooid hoofdstuk op in localStorage', () => {
    useGameStore.getState().startChapter('00')
    useGameStore.getState().completeChapter('00')
    expect(stored().completedChapters).toEqual(['00'])
    expect(stored().startedChapters).toContain('00')
    expect(useSaveStatus.getState().lastSavedAt).not.toBeNull()
  })

  it('herstelt voortgang na herladen (rehydrate)', async () => {
    useGameStore.getState().completeChapter('00')
    useGameStore.getState().completeChapter('01')
    // simuleer een nieuwe sessie: state in geheugen leeg, opslag blijft
    const saved = localStorage.getItem(KEY)!
    useGameStore.setState({ completedChapters: [], unlockedChapters: ['00', '01'], currentChapter: '00' })
    localStorage.setItem(KEY, saved)
    await useGameStore.persist.rehydrate()
    const s = useGameStore.getState()
    expect(s.completedChapters).toEqual(['00', '01'])
    expect(s.currentChapter).toBe('02')
    expect(s.unlockedChapters).toContain('02')
  })

  it('kan via gemanipuleerde opslag niets ontgrendelen dat niet klopt', async () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({ state: { completedChapters: ['00', 'xx'], unlockedChapters: ['00', '01', '09'], startedChapters: [] }, version: 1 }),
    )
    await useGameStore.persist.rehydrate()
    const s = useGameStore.getState()
    expect(s.completedChapters).toEqual(['00'])
    expect(s.unlockedChapters).not.toContain('09')
  })

  it('wissen zet alles terug naar het begin', () => {
    useGameStore.getState().completeChapter('00')
    useGameStore.getState().resetProgress()
    expect(stored().completedChapters).toEqual([])
    expect(useGameStore.getState().currentChapter).toBe('00')
  })

  it('blijft werken als localStorage een fout gooit', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceeded')
    })
    expect(() => useGameStore.getState().completeChapter('00')).not.toThrow()
    expect(useGameStore.getState().completedChapters).toEqual(['00'])
    expect(useSaveStatus.getState().available).toBe(false)
    spy.mockRestore()
  })
})
