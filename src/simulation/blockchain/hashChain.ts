import { sha256Hex } from '@/utils/sha256'

/**
 * Timestamp server (whitepaper §3): elke tijdstempel hasht de vorige mee,
 * zodat een latere stempel alle eerdere bevestigt.
 */
export interface StampItem {
  data: string
  time: number
}

export interface Stamp extends StampItem {
  prevHash: string
  hash: string
}

const ZERO = '0'.repeat(64)

export const stampHash = (item: StampItem, prevHash: string) => sha256Hex(`${prevHash}|${item.time}|${item.data}`)

export function buildChain(items: StampItem[]): Stamp[] {
  const out: Stamp[] = []
  let prev = ZERO
  for (const it of items) {
    const hash = stampHash(it, prev)
    out.push({ ...it, prevHash: prev, hash })
    prev = hash
  }
  return out
}

/**
 * Controleert een keten en geeft het eerste gebroken punt terug (of -1).
 * Een stempel is gebroken als zijn inhoud niet meer bij zijn hash past,
 * of als hij verwijst naar een hash die er niet meer is.
 */
export function firstBroken(chain: Stamp[]): number {
  let prev = ZERO
  for (let i = 0; i < chain.length; i++) {
    const s = chain[i]
    if (s.prevHash !== prev || stampHash(s, s.prevHash) !== s.hash) return i
    prev = s.hash
  }
  return -1
}
