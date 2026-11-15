import { initialState, totalClaimed, transfer } from './doubleSpendDemo'

describe('double-spend demo', () => {
  it('zonder grootboek: dezelfde €100 kan naar Bob én Charlie', () => {
    let s = initialState('copy')
    const r1 = transfer(s, 'alice', 'bob', 100)
    expect(r1.ok).toBe(true)
    s = r1.state
    const r2 = transfer(s, 'alice', 'charlie', 100)
    expect(r2.ok).toBe(true)
    expect(totalClaimed(r2.state)).toBe(300) // Alice, Bob en Charlie denken alle drie €100 te hebben
    expect(r2.state.issued).toBe(100)
  })

  it('met centraal grootboek: tweede uitgave wordt geweigerd', () => {
    let s = initialState('central')
    const r1 = transfer(s, 'alice', 'bob', 100)
    expect(r1.ok).toBe(true)
    s = r1.state
    expect(s.balances).toEqual({ alice: 0, bob: 100, charlie: 0 })
    const r2 = transfer(s, 'alice', 'charlie', 100)
    expect(r2.ok).toBe(false)
    expect(totalClaimed(r2.state)).toBe(100)
  })

  it('weigert ongeldige bedragen', () => {
    expect(() => transfer(initialState('central'), 'alice', 'bob', 0)).toThrow()
    expect(() => transfer(initialState('central'), 'alice', 'bob', 1.5)).toThrow()
  })
})
