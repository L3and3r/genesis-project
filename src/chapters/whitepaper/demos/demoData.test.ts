import { describe, expect, it } from 'vitest'
import { incentiveComparison } from '@/simulation/governance/attack'
import { merkleProof, merkleRoot, verifyProof } from '@/simulation/blockchain/merkle'
import { sha256dHex } from '@/utils/sha256'
import { BLOCK_TXIDS, YOUR_TX } from './demoBlock'

describe('uitgangspunten van de demo’s §6–§8', () => {
  it('§6: met 30%, 6 bevestigingen en 1.000 BTC buit wint eerlijk minen', () => {
    const r = incentiveComparison({ share: 0.3, blocks: 144, rewardSats: 50e8, stakeSats: 1000e8, confirmations: 6 })
    expect(r.honest).toBe(2160e8)
    expect(r.honestWins).toBe(true)
  })
  it('§6: boven 50% slaagt de aanval altijd en zegt het model "aanvallen"', () => {
    const r = incentiveComparison({ share: 0.55, blocks: 144, rewardSats: 50e8, stakeSats: 1000e8, confirmations: 6 })
    expect(r.pSuccess).toBe(1)
    expect(r.honestWins).toBe(false)
  })
  it('§7/§8: bewijs voor jouw tx is 3 hashes en klopt; een andere tx met hetzelfde bewijs niet', () => {
    const root = merkleRoot(BLOCK_TXIDS)
    const proof = merkleProof(BLOCK_TXIDS, YOUR_TX)
    expect(proof).toHaveLength(3)
    expect(verifyProof(BLOCK_TXIDS[YOUR_TX], proof, root)).toBe(true)
    expect(verifyProof(sha256dHex('genesis-demo:tx:Mallory → jou 5 BTC'), proof, root)).toBe(false)
  })
})
