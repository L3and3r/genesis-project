import { sha256Bytes, toHex } from '@/utils/sha256'

/**
 * Merkle-bomen zoals Bitcoin ze bouwt (whitepaper §7 en §8):
 * - txid's worden in interne (omgekeerde) bytevolgorde gehasht;
 * - elk paar: SHA-256(SHA-256(links ‖ rechts));
 * - bij een oneven aantal wordt het laatste element gedupliceerd.
 * Weergave van hashes in de gebruikelijke (omgekeerde) volgorde.
 */
const hexToBytes = (hex: string) => {
  const out = new Uint8Array(hex.length / 2)
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  return out
}
const rev = (b: Uint8Array) => Uint8Array.from(b).reverse()
const dsha = (b: Uint8Array) => sha256Bytes(sha256Bytes(b))
const concat = (a: Uint8Array, b: Uint8Array) => {
  const out = new Uint8Array(a.length + b.length)
  out.set(a)
  out.set(b, a.length)
  return out
}

/** Hash van twee kinderen (weergaveformaat in, weergaveformaat uit). */
export const hashPair = (left: string, right: string) =>
  toHex(rev(dsha(concat(rev(hexToBytes(left)), rev(hexToBytes(right))))))

/** Alle niveaus van de boom, van bladeren (niveau 0) tot root. */
export function merkleLevels(txids: string[]): string[][] {
  if (txids.length === 0) throw new Error('Een blok heeft minstens één transactie')
  const levels: string[][] = [txids]
  let cur = txids
  while (cur.length > 1) {
    const next: string[] = []
    for (let i = 0; i < cur.length; i += 2) next.push(hashPair(cur[i], cur[i + 1] ?? cur[i]))
    levels.push(next)
    cur = next
  }
  return levels
}

export const merkleRoot = (txids: string[]) => {
  const levels = merkleLevels(txids)
  return levels[levels.length - 1][0]
}

export interface ProofStep {
  hash: string
  /** Staat de broer rechts van het pad? */
  right: boolean
}

/** Merkle-bewijs voor één transactie: log₂(n) broer-hashes. */
export function merkleProof(txids: string[], index: number): ProofStep[] {
  const levels = merkleLevels(txids)
  const proof: ProofStep[] = []
  let i = index
  for (let l = 0; l < levels.length - 1; l++) {
    const level = levels[l]
    const isRight = i % 2 === 1
    const sibling = isRight ? level[i - 1] : (level[i + 1] ?? level[i])
    proof.push({ hash: sibling, right: !isRight })
    i = Math.floor(i / 2)
  }
  return proof
}

/** Simplified Payment Verification: zit deze txid in een blok met deze root? */
export function verifyProof(txidHex: string, proof: ProofStep[], root: string): boolean {
  let h = txidHex
  for (const step of proof) h = step.right ? hashPair(h, step.hash) : hashPair(step.hash, h)
  return h === root
}
