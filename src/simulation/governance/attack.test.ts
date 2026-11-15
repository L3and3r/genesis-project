import { attackerSuccessProbability, catchUpProbability, confirmationsNeeded, incentiveComparison } from './attack'

// Waarden uit de tabellen in whitepaper §11 (afgerond op 7 decimalen)
const TABLE_Q10: Array<[number, number]> = [
  [0, 1.0],
  [1, 0.2045873],
  [2, 0.0509779],
  [3, 0.0131722],
  [4, 0.0034552],
  [5, 0.0009137],
  [6, 0.0002428],
  [7, 0.0000647],
  [8, 0.0000173],
  [9, 0.0000046],
  [10, 0.0000012],
]
const TABLE_Q30: Array<[number, number]> = [
  [0, 1.0],
  [5, 0.1773523],
  [10, 0.0416605],
  [15, 0.0101008],
  [20, 0.0024804],
  [25, 0.0006132],
  [30, 0.0001522],
  [35, 0.0000379],
  [40, 0.0000095],
  [45, 0.0000024],
  [50, 0.0000006],
]

describe('whitepaper §11 — Calculations', () => {
  it.each(TABLE_Q10)('q = 0,1, z = %i → P ≈ %f', (z, expected) => {
    expect(attackerSuccessProbability(0.1, z)).toBeCloseTo(expected, 7)
  })

  it.each(TABLE_Q30)('q = 0,3, z = %i → P ≈ %f', (z, expected) => {
    expect(attackerSuccessProbability(0.3, z)).toBeCloseTo(expected, 7)
  })

  it('reproduceert de tabel "P < 0,1%"', () => {
    const expected: Array<[number, number]> = [
      [0.1, 5],
      [0.15, 8],
      [0.2, 11],
      [0.25, 15],
      [0.3, 24],
      [0.35, 41],
      [0.4, 89],
      [0.45, 340],
    ]
    for (const [q, z] of expected) expect(confirmationsNeeded(q)).toBe(z)
  })

  it('met de meerderheid van de rekenkracht wint de aanvaller altijd', () => {
    expect(catchUpProbability(0.5, 10)).toBe(1)
    expect(attackerSuccessProbability(0.6, 100)).toBe(1)
  })

  it('incentive: met 30% rekenkracht en 6 bevestigingen loont eerlijk minen meer', () => {
    const r = incentiveComparison({ share: 0.3, blocks: 144, rewardSats: 5_000_000_000, stakeSats: 100 * 100_000_000, confirmations: 6 })
    expect(r.honestWins).toBe(true)
    expect(Number.isInteger(r.honest)).toBe(true)
  })
})
