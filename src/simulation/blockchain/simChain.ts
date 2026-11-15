import { sha256dHex, sha256Hex } from '@/utils/sha256'

/**
 * Gesimuleerde keten voor de Control Room.
 *
 * WAT ECHT IS:  elke block-hash is een echte dubbele SHA-256 over de header,
 *               en een block telt pas als de hash aan het target voldoet
 *               (echte proof-of-work, op speelgoedniveau).
 * VEREENVOUDIGD: de header is een leesbare string i.p.v. de 80-byte Bitcoin-
 *               serialisatie; het target is "N hex-nullen" i.p.v. een 256-bit
 *               getal; de merkle root is een hash over gesimuleerde tx-id's;
 *               hashes worden niet byte-omgekeerd weergegeven.
 */
export interface SimBlock {
  /** historical = echt Bitcoin-blok (gecontroleerd); simulated = gevonden door deze simulatie */
  origin: 'historical' | 'simulated'
  /** Alleen voor echte blokken: header-hash in de browser nagerekend en correct */
  verified?: boolean
  height: number
  /** Virtuele tijd (ms sinds epoch, UTC) */
  timestamp: number
  txCount: number
  prevHash: string
  merkleRoot: string
  nonce: number
  hash: string
}

export interface Candidate {
  height: number
  timestamp: number
  txCount: number
  prevHash: string
  merkleRoot: string
}

export const ZERO_HASH = '0'.repeat(64)

/** Aantal voorloop-hexnullen dat een hash moet hebben (demo-difficulty). */
export const DEMO_TARGET_ZEROS = 3

export const headerString = (c: Candidate, nonce: number) =>
  `v1|${c.height}|${c.prevHash}|${c.merkleRoot}|${c.timestamp}|${nonce}`

export const hashHeader = (c: Candidate, nonce: number) => sha256dHex(headerString(c, nonce))

export const meetsTarget = (hash: string, zeros = DEMO_TARGET_ZEROS) => hash.startsWith('0'.repeat(zeros))

/** Gesimuleerde merkle root: legt de transacties van het block vast in de header. */
export const simMerkleRoot = (height: number, txCount: number, timestamp: number) =>
  sha256Hex(`txs|${height}|${txCount}|${timestamp}`)

export function createCandidate(prev: SimBlock | null, txCount: number, timestamp: number): Candidate {
  const height = prev ? prev.height + 1 : 0
  return {
    height,
    timestamp,
    txCount,
    prevHash: prev ? prev.hash : ZERO_HASH,
    merkleRoot: simMerkleRoot(height, txCount, timestamp),
  }
}

export interface MineResult {
  block: SimBlock | null
  nonce: number
  lastHash: string
  attempts: number
}

/** Probeert `attempts` nonces vanaf `startNonce`. Geeft een block terug zodra er een geldige hash is. */
export function mineAttempts(c: Candidate, startNonce: number, attempts: number, zeros = DEMO_TARGET_ZEROS): MineResult {
  let nonce = startNonce
  let lastHash = ''
  for (let i = 0; i < attempts; i++) {
    lastHash = hashHeader(c, nonce)
    if (meetsTarget(lastHash, zeros)) {
      return { block: { ...c, origin: 'simulated', nonce, hash: lastHash }, nonce, lastHash, attempts: i + 1 }
    }
    nonce++
  }
  return { block: null, nonce, lastHash, attempts }
}

/** Volledig minen (voor het vooraf vullen van de keten). */
export function mineBlock(c: Candidate, zeros = DEMO_TARGET_ZEROS): SimBlock {
  let nonce = 0
  for (;;) {
    const r = mineAttempts(c, nonce, 4096, zeros)
    if (r.block) return r.block
    nonce = r.nonce
  }
}

/**
 * Een block is geldig als: de transacties bij de merkle root passen, de hash klopt,
 * de hash aan het target voldoet en het block naar zijn voorganger wijst.
 */
export function validateBlock(b: SimBlock, prev: SimBlock | null, zeros = DEMO_TARGET_ZEROS): boolean {
  if (prev && (b.prevHash !== prev.hash || b.height !== prev.height + 1)) return false
  if (!prev && (b.prevHash !== ZERO_HASH || b.height !== 0)) return false
  if (simMerkleRoot(b.height, b.txCount, b.timestamp) !== b.merkleRoot) return false
  return hashHeader(b, b.nonce) === b.hash && meetsTarget(b.hash, zeros)
}
