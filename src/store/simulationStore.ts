import { create } from 'zustand'
import { FIRST_BLOCKS } from '@/data/historical-blocks/firstBlocks'
import { createCandidate, mineAttempts, type Candidate, type SimBlock } from '@/simulation/blockchain/simChain'
import { verifyRealBlock } from '@/utils/bitcoinHeader'

/**
 * Live netwerksimulatie voor de Control Room.
 * De keten begint met de echte blokken 0–5 (HIST, in de browser geverifieerd).
 * Alles daarna is simulatie die echt verder bouwt op de hash van blok 5.
 * Protocolregels (subsidy, supply) en SHA-256 zijn echt.
 */
const GENESIS_TIME = FIRST_BLOCKS[0].time * 1000
/** 1 echte seconde = 1 virtuele minuut → ~10 s per block ≈ 10 virtuele minuten */
export const TIME_SCALE = 60
/** Hash-pogingen per tick (tick = 100 ms) */
const ATTEMPTS_PER_TICK = 50
const KEEP_BLOCKS = 40

interface SimulationState {
  ready: boolean
  running: boolean
  chain: SimBlock[]
  candidate: Candidate | null
  nonce: number
  candidateAttempts: number
  lastHash: string
  recentHashes: string[]
  localHashrate: number
  mempool: number
  nodes: number
  networkHashrate: number
  hashrateHistory: number[]
  mempoolHistory: number[]
  virtualTime: number
  /** Verhoogt bij elk gevonden block; UI gebruikt dit voor de "nieuw block"-animatie */
  blocksFound: number
  init: () => void
  tick: (dtSeconds: number) => void
  setRunning: (r: boolean) => void
}

const simHashrate = (nodes: number) => nodes * 380_000 * (0.9 + Math.random() * 0.2)

export const useSimulationStore = create<SimulationState>()((set, get) => ({
  ready: false,
  running: true,
  chain: [],
  candidate: null,
  nonce: 0,
  candidateAttempts: 0,
  lastHash: '',
  recentHashes: [],
  localHashrate: 0,
  mempool: 0,
  nodes: 14,
  networkHashrate: 0,
  hashrateHistory: [],
  mempoolHistory: [],
  virtualTime: GENESIS_TIME,
  blocksFound: 0,

  init: () => {
    if (get().ready) return
    const chain: SimBlock[] = FIRST_BLOCKS.map((b) => ({
      origin: 'historical',
      verified: verifyRealBlock(b),
      height: b.height,
      timestamp: b.time * 1000,
      txCount: b.txCount,
      prevHash: b.prevHash,
      merkleRoot: b.merkleRoot,
      nonce: b.nonce,
      hash: b.hash,
    }))
    const tip = chain[chain.length - 1]
    // de simulatie begint enkele virtuele minuten na het laatste echte blok
    const t = tip.timestamp + 2 * 60_000
    const nodes = 14
    const hr = Array.from({ length: 30 }, () => simHashrate(nodes))
    set({
      ready: true,
      chain,
      virtualTime: t,
      candidate: createCandidate(tip, 1, t),
      mempool: 0,
      nodes,
      networkHashrate: hr[hr.length - 1],
      hashrateHistory: hr,
      mempoolHistory: Array.from({ length: 30 }, () => 0),
    })
  },

  tick: (dt) => {
    const s = get()
    if (!s.ready || !s.running || !s.candidate) return

    const virtualTime = s.virtualTime + dt * TIME_SCALE * 1000
    // nieuwe transacties komen binnen (meer nodes = meer verkeer)
    // begin 2009 waren er bijna geen betalingen; verkeer groeit mee met het netwerk
    const arrivals = Math.random() < dt * (0.05 + s.nodes / 150) ? 1 : 0
    let mempool = s.mempool + arrivals

    const r = mineAttempts(s.candidate, s.nonce, ATTEMPTS_PER_TICK)
    const localHashrate = s.localHashrate * 0.8 + (r.attempts / dt) * 0.2
    const recentHashes = [r.lastHash, ...s.recentHashes].slice(0, 8)

    if (!r.block) {
      set({
        virtualTime,
        mempool,
        nonce: r.nonce,
        candidateAttempts: s.candidateAttempts + r.attempts,
        lastHash: r.lastHash,
        recentHashes,
        localHashrate,
      })
      return
    }

    // block gevonden: aan keten toevoegen, nieuw candidate-block met transacties uit de mempool
    const chain = [...s.chain, r.block].slice(-KEEP_BLOCKS)
    const nodes = Math.min(64, s.nodes + (Math.random() < 0.6 ? 1 : 0))
    const take = Math.min(mempool, 40)
    mempool -= take
    const networkHashrate = simHashrate(nodes)
    set({
      chain,
      candidate: createCandidate(r.block, 1 + take, virtualTime),
      nonce: 0,
      candidateAttempts: 0,
      lastHash: r.lastHash,
      recentHashes,
      localHashrate,
      virtualTime,
      mempool,
      nodes,
      networkHashrate,
      hashrateHistory: [...s.hashrateHistory, networkHashrate].slice(-30),
      mempoolHistory: [...s.mempoolHistory, mempool + take].slice(-30),
      blocksFound: s.blocksFound + 1,
    })
  },

  setRunning: (running) => set({ running }),
}))
