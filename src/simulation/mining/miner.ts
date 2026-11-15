import { leadingZeroBits } from '@/utils/bitcoinHeader'
import { sha256dHex } from '@/utils/sha256'

/**
 * Proof-of-work met instelbare moeilijkheid (whitepaper §4).
 * Moeilijkheid in "nul-bits": de hash moet met zoveel 0-bits beginnen.
 * Verwacht aantal pogingen: 2^bits. Echte dubbele SHA-256.
 */
export interface WorkItem {
  prevHash: string
  data: string
}

export const workHash = (w: WorkItem, nonce: number) => sha256dHex(`${w.prevHash}|${w.data}|${nonce}`)

export const meetsBits = (hash: string, bits: number) => leadingZeroBits(hash) >= bits

export const expectedAttempts = (bits: number) => 2 ** bits

export interface MineStep {
  found: boolean
  nonce: number
  hash: string
  tried: number
}

/** Probeert `max` nonces vanaf `start`. */
export function mineRange(w: WorkItem, bits: number, start: number, max: number): MineStep {
  let hash = ''
  for (let i = 0; i < max; i++) {
    const nonce = start + i
    hash = workHash(w, nonce)
    if (meetsBits(hash, bits)) return { found: true, nonce, hash, tried: i + 1 }
  }
  return { found: false, nonce: start + max, hash, tried: max }
}

/**
 * Wat kost het om blok `from` te herschrijven als er `chainLength` blokken zijn?
 * Dat blok en alle latere moeten opnieuw gemined worden (whitepaper §4).
 */
export const rewriteCost = (from: number, chainLength: number, bits: number) =>
  Math.max(0, chainLength - from) * expectedAttempts(bits)
