import { usePlayerStore } from './playerStore'

describe('playerStore', () => {
  beforeEach(() => usePlayerStore.getState().resetDecisions())

  it('legt een beslissing vast met tijdstempel en vervangt bij dezelfde id', () => {
    const p = usePlayerStore.getState()
    p.recordDecision({ id: 'launch', chapterId: '01', decisionType: 'launch-network', selectedOption: 'later', consequences: [] })
    p.recordDecision({ id: 'launch', chapterId: '01', decisionType: 'launch-network', selectedOption: 'now', consequences: ['02 open'] })
    const s = usePlayerStore.getState()
    expect(s.decisions).toHaveLength(1)
    expect(s.decisionFor('launch')?.selectedOption).toBe('now')
    expect(s.decisionFor('launch')?.timestamp).toBeGreaterThan(0)
    expect(JSON.parse(localStorage.getItem('genesis.player')!).state.decisions).toHaveLength(1)
  })
})

describe('lancering van het netwerk (einde hoofdstuk 01)', () => {
  it('besluit vastleggen + 01 voltooien ontgrendelt 02 en blokdetails; reset wist beide', async () => {
    const { useGameStore } = await import('./gameStore')
    const { isUnlocked } = await import('@/data/dashboard/features')
    useGameStore.getState().resetProgress()
    expect(isUnlocked('blockDetails', useGameStore.getState().completedChapters)).toBe(false)

    usePlayerStore.getState().recordDecision({
      id: '01.launch-network',
      chapterId: '01',
      decisionType: 'launch-network',
      selectedOption: 'launch',
      consequences: ['x'],
    })
    useGameStore.getState().completeChapter('01')
    const g = useGameStore.getState()
    expect(g.completedChapters).toContain('01')
    expect(g.unlockedChapters).toContain('02')
    expect(isUnlocked('blockDetails', g.completedChapters)).toBe(true)
    expect(usePlayerStore.getState().decisionFor('01.launch-network')?.selectedOption).toBe('launch')

    useGameStore.getState().resetProgress()
    expect(usePlayerStore.getState().decisions).toHaveLength(0)
    expect(useGameStore.getState().unlockedChapters).not.toContain('02')
  })
})
