import { createCandidate, mineBlock, validateBlock, ZERO_HASH } from './simChain'

describe('gesimuleerde keten', () => {
  const t0 = Date.UTC(2009, 0, 3, 18, 15, 5)
  const genesis = mineBlock(createCandidate(null, 1, t0))

  it('eerste block heeft height 0 en een nul-voorganger', () => {
    expect(genesis.height).toBe(0)
    expect(genesis.prevHash).toBe(ZERO_HASH)
    expect(validateBlock(genesis, null)).toBe(true)
  })

  it('volgend block verwijst naar de hash van het vorige', () => {
    const b1 = mineBlock(createCandidate(genesis, 3, t0 + 600_000))
    expect(b1.prevHash).toBe(genesis.hash)
    expect(validateBlock(b1, genesis)).toBe(true)
  })

  it('een aangepast block is ongeldig (hash klopt niet meer)', () => {
    const b1 = mineBlock(createCandidate(genesis, 3, t0 + 600_000))
    const tampered = { ...b1, txCount: 99 }
    expect(validateBlock(tampered, genesis)).toBe(false)
  })

  it('elke block-hash voldoet aan het demo-target', () => {
    expect(genesis.hash.startsWith('000')).toBe(true)
  })
})
