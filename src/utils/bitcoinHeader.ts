import type { RealBlock } from '@/data/historical-blocks/firstBlocks'
import { sha256Bytes, toHex } from './sha256'

/**
 * Echte Bitcoin-headerserialisatie (80 bytes):
 * version (4, LE) | prev hash (32, omgekeerd) | merkle root (32, omgekeerd) | time (4, LE) | bits (4, LE) | nonce (4, LE)
 * De block-hash is SHA-256(SHA-256(header)), weergegeven in omgekeerde bytevolgorde.
 */
const hexToBytes = (hex: string) => {
  const out = new Uint8Array(hex.length / 2)
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  return out
}

const reversed = (b: Uint8Array) => Uint8Array.from(b).reverse()

export function serializeHeader(b: Pick<RealBlock, 'version' | 'prevHash' | 'merkleRoot' | 'time' | 'bits' | 'nonce'>) {
  const buf = new Uint8Array(80)
  const view = new DataView(buf.buffer)
  view.setUint32(0, b.version, true)
  buf.set(reversed(hexToBytes(b.prevHash)), 4)
  buf.set(reversed(hexToBytes(b.merkleRoot)), 36)
  view.setUint32(68, b.time, true)
  view.setUint32(72, b.bits, true)
  view.setUint32(76, b.nonce, true)
  return buf
}

/** Dubbele SHA-256 en omdraaien naar de gebruikelijke weergave. */
export const hash256Display = (bytes: Uint8Array) => toHex(reversed(sha256Bytes(sha256Bytes(bytes))))

export const headerHex = (b: RealBlock) => toHex(serializeHeader(b))

/** Klopt de opgegeven hash met de header? Dit is echte proof-of-work-verificatie. */
export const verifyRealBlock = (b: RealBlock) => hash256Display(serializeHeader(b)) === b.hash

/** txid van een ruwe transactie (hex). */
export const txidOf = (txHex: string) => hash256Display(hexToBytes(txHex))

/** Haalt leesbare tekst (ASCII) uit hex, voor de krantenkop in de coinbase. */
export function asciiRuns(hex: string, minLen = 20): string[] {
  const bytes = hexToBytes(hex)
  const runs: string[] = []
  let cur = ''
  for (const b of bytes) {
    if (b >= 0x20 && b < 0x7f) cur += String.fromCharCode(b)
    else {
      if (cur.length >= minLen) runs.push(cur)
      cur = ''
    }
  }
  if (cur.length >= minLen) runs.push(cur)
  return runs
}

/** Aantal voorloopnul-bits in een hex-hash (maat voor geleverd werk). */
export function leadingZeroBits(hash: string): number {
  let bits = 0
  for (const ch of hash) {
    const v = parseInt(ch, 16)
    if (v === 0) {
      bits += 4
      continue
    }
    bits += Math.clz32(v) - 28
    break
  }
  return bits
}
