import { buildChain, firstBroken } from '@/simulation/blockchain/hashChain'
import { leadingZeroBits } from '@/utils/bitcoinHeader'
import { expectedAttempts, meetsBits, mineRange, rewriteCost, workHash } from './miner'

describe('proof-of-work met instelbare moeilijkheid (§4)', () => {
  const w = { prevHash: '0'.repeat(64), data: 'Alice → Bob 0,3 BTC' }

  it('vindt een hash met minstens 8 nul-bits en die is controleerbaar', () => {
    const r = mineRange(w, 8, 0, 100_000)
    expect(r.found).toBe(true)
    expect(leadingZeroBits(r.hash)).toBeGreaterThanOrEqual(8)
    expect(workHash(w, r.nonce)).toBe(r.hash)
    expect(meetsBits(r.hash, 8)).toBe(true)
  })

  it('verwacht aantal pogingen verdubbelt per extra bit', () => {
    expect(expectedAttempts(10)).toBe(1024)
    expect(expectedAttempts(11)).toBe(2048)
  })

  it('herschrijven van blok 2 in een keten van 10 kost 8 blokken werk', () => {
    expect(rewriteCost(2, 10, 12)).toBe(8 * 4096)
  })
})

describe('timestamp server (§3)', () => {
  const items = ['document A', 'document B', 'document C', 'document D'].map((data, i) => ({ data, time: 1000 + i }))

  it('een ongewijzigde keten is geldig', () => {
    expect(firstBroken(buildChain(items))).toBe(-1)
  })

  it('een gewijzigd oud item breekt de keten vanaf dat punt', () => {
    const chain = buildChain(items)
    chain[1] = { ...chain[1], data: 'document B (aangepast)' }
    expect(firstBroken(chain)).toBe(1)
  })

  it('opnieuw hashen van één item verplaatst de breuk naar het volgende item', () => {
    const chain = buildChain(items)
    const fixed = buildChain([items[0], { ...items[1], data: 'document B (aangepast)' }])
    chain[1] = fixed[1]
    expect(firstBroken(chain)).toBe(2)
  })
})
