import { merkleLevels, merkleProof, merkleRoot, verifyProof } from './merkle'

describe('merkle-boom (Bitcoin-compatibel)', () => {
  it('één transactie: root = txid (zoals in de blokken 0–5)', () => {
    const t = '4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b'
    expect(merkleRoot([t])).toBe(t)
  })

  it('reproduceert de merkle root van echt blok 170 (eerste betaling Satoshi → Hal Finney)', () => {
    const coinbase = 'b1fea52486ce0c62bb442b530a3f0132b826c74e473d1f2c220bfa78111c5082'
    const payment = 'f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16'
    expect(merkleRoot([coinbase, payment])).toBe('7dac2c5666815c17a3b36427de37bb9d2e2c5ccec3f8633eb91a4205cb4c10ff')
  })

  const ids = Array.from({ length: 7 }, (_, i) => (i + 1).toString(16).padStart(64, 'a'))

  it('oneven aantal: laatste element wordt gedupliceerd', () => {
    const levels = merkleLevels(ids)
    expect(levels.map((l) => l.length)).toEqual([7, 4, 2, 1])
  })

  it('merkle-bewijs heeft log₂(n) stappen en verifieert voor elke transactie', () => {
    const root = merkleRoot(ids)
    ids.forEach((id, i) => {
      const proof = merkleProof(ids, i)
      expect(proof).toHaveLength(3)
      expect(verifyProof(id, proof, root)).toBe(true)
    })
  })

  it('bewijs faalt voor een transactie die niet in het blok zit', () => {
    const root = merkleRoot(ids)
    expect(verifyProof('f'.repeat(64), merkleProof(ids, 2), root)).toBe(false)
  })
})
