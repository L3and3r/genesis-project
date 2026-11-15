import { chapterStatus, useGameStore } from './gameStore'

const reset = () =>
  useGameStore.setState({
    currentChapter: '00',
    completedChapters: [],
    unlockedChapters: ['00', '01'],
    startedChapters: [],
    progress: 0,
  })

describe('gameStore voortgang', () => {
  beforeEach(reset)

  it('00 en 01 zijn direct beschikbaar, de rest vergrendeld', () => {
    const s = useGameStore.getState()
    expect(chapterStatus('00', s)).toBe('available')
    expect(chapterStatus('01', s)).toBe('available')
    expect(chapterStatus('02', s)).toBe('locked')
  })

  it('starten zet een hoofdstuk op "in progress"', () => {
    useGameStore.getState().startChapter('00')
    expect(chapterStatus('00', useGameStore.getState())).toBe('in-progress')
  })

  it('een vergrendeld hoofdstuk kan niet gestart of voltooid worden', () => {
    useGameStore.getState().startChapter('05')
    useGameStore.getState().completeChapter('05')
    const s = useGameStore.getState()
    expect(chapterStatus('05', s)).toBe('locked')
  })

  it('00 en 01 voltooien ontgrendelt 02 en maakt het het huidige hoofdstuk', () => {
    useGameStore.getState().completeChapter('00')
    useGameStore.getState().completeChapter('01')
    const s = useGameStore.getState()
    expect(chapterStatus('00', s)).toBe('completed')
    expect(chapterStatus('02', s)).toBe('available')
    expect(s.currentChapter).toBe('02')
    expect(s.progress).toBeCloseTo(0.2)
  })
})

describe('ontgrendelen per voorganger', () => {
  beforeEach(reset)
  it('alleen 01 voltooien ontgrendelt 02; 00 blijft het huidige hoofdstuk', () => {
    useGameStore.getState().completeChapter('01')
    const s = useGameStore.getState()
    expect(chapterStatus('02', s)).toBe('available')
    expect(chapterStatus('03', s)).toBe('locked')
    expect(s.currentChapter).toBe('00')
  })
})

describe('whitepaper-secties', () => {
  beforeEach(() => useGameStore.setState({ completedSections: [] }))

  it('slaat afgeronde secties gesorteerd en uniek op', () => {
    const g = useGameStore.getState()
    g.completeSection(3)
    g.completeSection(1)
    g.completeSection(3)
    expect(useGameStore.getState().completedSections).toEqual([1, 3])
  })

  it('negeert ongeldige sectienummers', () => {
    useGameStore.getState().completeSection(13)
    useGameStore.getState().completeSection(0)
    expect(useGameStore.getState().completedSections).toEqual([])
  })
})

describe('levels (spelmodus)', () => {
  it('bewaart de beste score en begrenst op 0..3', () => {
    useGameStore.setState({ levelStars: {} })
    const { recordLevel } = useGameStore.getState()
    recordLevel('1', 2)
    recordLevel('1', 1)
    expect(useGameStore.getState().levelStars['1']).toBe(2)
    recordLevel('1', 9)
    expect(useGameStore.getState().levelStars['1']).toBe(3)
  })
})
