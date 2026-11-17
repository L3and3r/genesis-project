/**
 * Tijdperk 1 · Wapenwedloop (2010–2012): spelregels, los van de weergave.
 *
 * Deterministisch (seed), bedragen BTC in satoshis. Echte protocolregels:
 * - verwacht aantal blokken = rekenkracht × tijd / (difficulty × 2^32)
 * - difficulty per 2016 blokken naar 600 s per blok, begrensd op ×4 / ÷4
 * - beloning 50 BTC tot blok 210.000, daarna 25
 * - aanvalskans: formule uit whitepaper §11
 * Spelregels (geen historische cijfers): groei van gebruikers en miners, keuze van pools,
 * Mallory's budget, de snelheid waarmee mensen upgraden tijdens de overflow-crisis.
 */
import { attackerSuccessProbability } from '@/simulation/governance/attack'
import { blockSubsidySats, SATS_PER_BTC as SAT } from '@/simulation/monetary/subsidy'
import { D, DAY, HALVING_HEIGHT, HARDWARE, HISTORY, START_DIFFICULTY, START_HEIGHT, dollarsPerDay, priceAt, type HardwareId, type HistoryId } from './history'

export { SAT }
export const INTERVAL = 2016
export const TARGET_SECONDS = 600
export const HASHES_PER_DIFF1 = 2 ** 32
/** GH/s × seconden → hashes */
const GH = 1e9

/** Spelminuten per tik (100 ms): pauze / normaal / snel / zeer snel */
export const SPEEDS = [0, 180, 720, 2880]
/** Tijdens de overflow-crisis loopt de klok vast: 10 minuten per tik */
export const CRISIS_STEP = 10

export const TAKEOVER_DAYS = 14
/** Vanaf dit aandeel waarschuwt het spel */
export const DANGER_SHARE = 0.42
export const ERA_END_AFTER_HALVING = 30 * DAY
export const USERS_GOAL = 130_000
export const BTC_GOAL = 1_000 * SAT
/** Strenger dan de verliesgrens: voor de topscore blijft elke partij onder deze grens */
export const FREE_SHARE = 0.5
export const TELL_COOLDOWN = 21 * DAY
export const WARN_COOLDOWN = 21 * DAY

// ── typen
export type Role = 'satoshi' | 'node'
export type PoolId = 'slush' | 'deepbit' | 'guild' | 'other' | 'mine'
export interface Pool {
  id: PoolId
  name: string
  ghs: number
  fee: number
  attract: number
  from: number
}
export type Card =
  | { type: 'history'; id: HistoryId }
  | { type: 'mallory'; n: 1 | 2; q: number }
  | { type: 'outcome'; title: string; text: string; tone: 'btc' | 'fault' }
  | { type: 'lesson'; lesson: Lesson }
  /** Waarschuwing: één partij nadert de helft (of is erover en de klok loopt). Het spel wacht tot je het gezien hebt. */
  | { type: 'danger'; name: string; share: number; clock: boolean }
/** Aha-momenten: het spel staat stil en laat één begrip zien. Geen effect op het spel. */
export type Lesson =
  | {
      /** Rode koningin: je eerste GPU loonde even, daarna deed iedereen het */
      id: 'redqueen'
      days: number
      shareThen: number
      shareNow: number
      diffThen: number
      diffNow: number
      /** Verwachte BTC per dag, toen en nu */
      btcDayThen: number
      btcDayNow: number
      /** Totale rekenkracht van het netwerk (GH/s), toen en nu */
      ghsThen: number
      ghsNow: number
    }
  | {
      /** Solo is gokken, een pool betaalt elke dag een beetje */
      id: 'pools'
      /** Blokken per dag die je solo vond, 60 dagen lang (steekproef) */
      solo: number[]
      /** Verwacht aantal dagen per blok als je solo mint */
      daysPerBlock: number
      /** BTC per dag in een pool (na 2% kosten) */
      poolPerDay: number
    }
  | {
      /** De reparatie van de overflow-bug was een soft fork */
      id: 'softfork'
      hours: number
      /** Blokken op de foute keten die verdwenen */
      lostBlocks: number
    }
  | {
      /** Blok 210.000: de beloning halveert */
      id: 'halving'
      /** Dollar per dag per apparaat: opbrengst min stroom, voor en na */
      rows: { id: HardwareId; before: number; after: number }[]
      btcDayBefore: number
      btcDayAfter: number
    }
/** Jouw eerste GPU: stand op het moment dat hij ging draaien (voor de rode koningin) */
export interface FirstGpu {
  t: number
  share: number
  difficulty: number
  ghs: number
}

export interface Crisis {
  /** Uren sinds blok 74.638 */
  hours: number
  fixReadyAt: number | null
  /** Aandeel rekenkracht dat de reparatie draait */
  upgraded: number
  good: number
  bad: number
  used: CrisisAction[]
}
export type CrisisAction = 'fix' | 'forum' | 'list' | 'miners' | 'alert'
export interface LogLine {
  id: number
  t: number
  text: string
  tone?: 'btc' | 'fault'
}
export type Status = 'intro' | 'playing' | 'won' | 'lost'
export type LoseReason = 'takeover' | 'overflow' | 'collapse'

export interface State {
  t: number
  speed: number
  status: Status
  loseReason: LoseReason | null
  role: Role
  height: number
  difficulty: number
  periodStart: number
  acc: number
  usd: number
  price: number
  // netwerk
  users: number
  trust: number
  awareness: number
  solo: number
  /** ArtForz: één miner met een GPU-farm (okt 2010: 20–30% van het netwerk, volgens Theymos) */
  whale: number
  pools: Pool[]
  // jij
  hw: Record<HardwareId, number>
  on: boolean
  mode: 'solo' | PoolId
  btc: number
  dollars: number
  reputation: number
  /** Jouw pool neemt geen nieuwe miners aan (zoals GHash.io in 2014 beloofde onder 40% te blijven) */
  poolCapped: boolean
  tellReadyAt: number
  warnReadyAt: number
  // gebeurtenissen
  card: Card | null
  /** Kaarten die na de huidige komen (bijv. een uitleg na een gevolg) */
  queue: Card[]
  firstGpu: FirstGpu | null
  seen: string[]
  crisis: Crisis | null
  growthPenaltyUntil: number
  growthPenalty: number
  // meting
  takeoverDays: number
  peakShare: number
  /** Laatste moment dat de waarschuwing getoond is */
  dangerShownAt: number
  attacks: { n: 1 | 2; z: number; q: number; p: number; success: boolean }[]
  myBlocksToday: number[]
  /** Aantal blokken dat jij solo vond (voor de weergave) */
  found: number
  halvingAt: number | null
  sold: { t: number; btc: number; usd: number }[]
  log: LogLine[]
  seq: number
  seed: number
}

// ── toeval (mulberry32)
function rand(s: State): [number, State] {
  const a = (s.seed + 0x6d2b79f5) | 0
  let r = Math.imul(a ^ (a >>> 15), 1 | a)
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
  return [((r ^ (r >>> 14)) >>> 0) / 4294967296, { ...s, seed: a }]
}
/** Poisson-steekproef (Knuth; voor kleine λ, anders normale benadering). */
function poisson(s: State, lambda: number): [number, State] {
  if (lambda <= 0) return [0, s]
  let n = s
  if (lambda > 30) {
    let u1: number, u2: number
    ;[u1, n] = rand(n)
    ;[u2, n] = rand(n)
    const z = Math.sqrt(-2 * Math.log(Math.max(1e-12, u1))) * Math.cos(2 * Math.PI * u2)
    return [Math.max(0, Math.round(lambda + z * Math.sqrt(lambda))), n]
  }
  const L = Math.exp(-lambda)
  let k = 0
  let p = 1
  for (;;) {
    let u: number
    ;[u, n] = rand(n)
    p *= u
    if (p <= L) return [k, n]
    k++
  }
}

function log(s: State, text: string, tone?: 'btc' | 'fault'): State {
  const id = s.seq + 1
  return { ...s, seq: id, log: [{ id, t: s.t, text, tone }, ...s.log].slice(0, 8) }
}

// ── afgeleide waarden
export const myGhs = (s: State) =>
  s.on ? (Object.keys(s.hw) as HardwareId[]).reduce((a, k) => a + s.hw[k] * HARDWARE[k].ghs, 0) : 0
export const myCostPerDay = (s: State) =>
  s.on ? (Object.keys(s.hw) as HardwareId[]).reduce((a, k) => a + s.hw[k] * dollarsPerDay(HARDWARE[k]), 0) : 0
export const othersGhs = (s: State) => s.solo + s.whale + s.pools.reduce((a, p) => a + p.ghs, 0)
export const totalGhs = (s: State) => othersGhs(s) + myGhs(s)
/** Rekenkracht per partij. Solo-miners zijn veel losse mensen, geen partij; jij solo wel. */
export function parties(s: State): { id: string; name: string; ghs: number; you: boolean }[] {
  const me = myGhs(s)
  const list: { id: string; name: string; ghs: number; you: boolean }[] = s.pools.map((p) => ({ id: p.id, name: p.name, ghs: p.ghs + (s.mode === p.id ? me : 0), you: s.mode === p.id || p.id === 'mine' }))
  if (s.mode === 'solo') list.push({ id: 'you', name: 'Jij', ghs: me, you: true })
  if (s.whale > 0) list.push({ id: 'artforz', name: 'ArtForz', ghs: s.whale, you: false })
  return list
}
export function largest(s: State) {
  const tot = totalGhs(s)
  const ps = parties(s)
  if (!ps.length || tot === 0) return { name: '—', share: 0, you: false }
  const top = ps.reduce((a, b) => (b.ghs > a.ghs ? b : a))
  return { name: top.name, share: top.ghs / tot, you: top.you }
}
export const blockSeconds = (s: State) => {
  const h = totalGhs(s) * GH
  return h === 0 ? Infinity : (s.difficulty * HASHES_PER_DIFF1) / h
}
export const subsidy = (s: State) => blockSubsidySats(s.height)
/** Wat een GH/s per dag oplevert in dollars, bij de huidige koers */
export const revenuePerGhDay = (s: State) => (144 * (subsidy(s) / SAT) * s.price) / Math.max(1e-9, totalGhs(s))
/** Rekenkracht per gebruiker die de techniek toelaat (GH/s) */
export function techCap(t: number) {
  const gpu = HARDWARE.gpu.from
  if (t < gpu) return 0.003
  return 0.003 + Math.min(1, (t - gpu) / (150 * DAY)) * 0.5
}
/** Stroomkosten per GH/s per dag voor een gemiddelde miner */
export function costPerGhDay(t: number) {
  if (t < HARDWARE.gpu.from) return dollarsPerDay(HARDWARE.cpu) / HARDWARE.cpu.ghs
  const g = dollarsPerDay(HARDWARE.gpu) / HARDWARE.gpu.ghs
  if (t < HARDWARE.fpga.from) return g
  const f = dollarsPerDay(HARDWARE.fpga) / HARDWARE.fpga.ghs
  const mix = Math.min(0.6, (t - HARDWARE.fpga.from) / (360 * DAY))
  return g * (1 - mix) + f * mix
}
export const canBuy = (s: State, id: HardwareId) => s.t >= HARDWARE[id].from && s.dollars >= HARDWARE[id].price
export const poolsOpen = (s: State) => s.seen.includes('pools')
export const canStartPool = (s: State) => poolsOpen(s) && !s.pools.some((p) => p.id === 'mine') && s.reputation >= 3 && s.dollars >= POOL_COST
export const POOL_COST = 500
/** Kans dat Mallory slaagt bij z bevestigingen */
export const malloryChance = (q: number, z: number) => attackerSuccessProbability(q, z)

// ── begin
export function initialState(seed = 2010): State {
  return {
    t: D(2010, 1, 1),
    speed: 1,
    status: 'intro',
    loseReason: null,
    role: 'satoshi',
    height: START_HEIGHT,
    difficulty: START_DIFFICULTY,
    periodStart: D(2010, 1, 1),
    acc: 0,
    usd: priceAt(0).usd,
    price: priceAt(0).usd,
    users: 220,
    trust: 0.75,
    awareness: 0,
    solo: 0.0055,
    whale: 0,
    pools: [],
    hw: { cpu: 2, gpu: 0, fpga: 0 },
    on: true,
    mode: 'solo',
    btc: 0,
    dollars: 2_000,
    reputation: 4,
    poolCapped: false,
    tellReadyAt: 0,
    warnReadyAt: 0,
    card: null,
    queue: [],
    firstGpu: null,
    seen: [],
    crisis: null,
    growthPenaltyUntil: 0,
    growthPenalty: 1,
    takeoverDays: 0,
    peakShare: 0,
    dangerShownAt: -Infinity,
    attacks: [],
    myBlocksToday: [],
    found: 0,
    halvingAt: null,
    sold: [],
    log: [],
    seq: 0,
    seed,
  }
}

const POOL_DEFS: Omit<Pool, 'ghs'>[] = [
  { id: 'slush', name: 'Slush', fee: 0.02, attract: 1, from: D(2010, 12, 16) },
  { id: 'deepbit', name: 'DeepBit', fee: 0.03, attract: 2.8, from: D(2011, 2, 15) },
  { id: 'guild', name: 'BTC Guild', fee: 0.03, attract: 0.9, from: D(2011, 4, 27) },
  { id: 'other', name: 'Kleine pools', fee: 0.02, attract: 0.7, from: D(2011, 6, 1) },
]

const MALLORY = [
  { n: 1 as const, at: D(2011, 3, 20) },
  { n: 2 as const, at: D(2012, 4, 10) },
]
/** Mallory's huurbudget in dollars per dag, groeit met de koers (spelregel) */
export const malloryBudget = (price: number) => 1_200 * price
export function malloryQ(s: State) {
  const top = largest(s)
  // een pool met de meerderheid kan worden omgekocht of gehackt: dan heeft Mallory die macht
  if (top.share > 0.5 && !top.you) return top.share
  const m = malloryBudget(s.price) / costPerGhDay(s.t)
  return m / (m + totalGhs(s))
}

// ── invoer
export type Input =
  | { type: 'start' }
  | { type: 'tick' }
  | { type: 'speed'; speed: number }
  | { type: 'buy'; hw: HardwareId }
  | { type: 'sell'; fraction: number }
  | { type: 'toggle' }
  | { type: 'pool'; mode: 'solo' | PoolId }
  | { type: 'tell' }
  | { type: 'warn' }
  | { type: 'startPool' }
  | { type: 'capPool' }
  | { type: 'confirmations'; z: number }
  /** Keuze bij de DeepBit-kaart (mei 2011): doe je mee met de oproep om te verhuizen? */
  | { type: 'campaign'; join: boolean }
  | { type: 'crisis'; action: CrisisAction }
  | { type: 'dismiss' }

export function step(s: State, e: Input): State {
  const n = stepInner(s, e)
  // een volgende kaart in de rij komt pas als de vorige weg is
  if (n.status === 'playing' && !n.card && n.queue.length) return { ...n, card: n.queue[0], queue: n.queue.slice(1) }
  return n
}

function stepInner(s: State, e: Input): State {
  if (s.status === 'won' || s.status === 'lost') return s
  switch (e.type) {
    case 'start':
      return s.status === 'intro' ? log({ ...s, status: 'playing' }, 'Januari 2010. Een paar honderd mensen gebruiken Bitcoin.') : s
    case 'speed':
      return { ...s, speed: e.speed }
    case 'buy': {
      if (!canBuy(s, e.hw)) return s
      const h = HARDWARE[e.hw]
      return log({ ...s, dollars: s.dollars - h.price, hw: { ...s.hw, [e.hw]: s.hw[e.hw] + 1 } }, `${h.name} gekocht`)
    }
    case 'sell': {
      const amount = Math.floor(s.btc * e.fraction)
      if (amount <= 0) return s
      const usd = (amount / SAT) * s.price
      const n = { ...s, btc: s.btc - amount, dollars: s.dollars + usd, sold: [...s.sold, { t: s.t, btc: amount, usd }] }
      return log(n, `${fmtBtc(amount)} BTC verkocht voor $${usd.toFixed(2)}`)
    }
    case 'toggle':
      return log({ ...s, on: !s.on }, s.on ? 'Je miners staan uit' : 'Je miners draaien weer')
    case 'pool': {
      if (e.mode !== 'solo' && !s.pools.some((p) => p.id === e.mode)) return s
      const name = e.mode === 'solo' ? 'solo' : s.pools.find((p) => p.id === e.mode)!.name
      return log({ ...s, mode: e.mode }, `Je mint nu ${e.mode === 'solo' ? 'solo' : `bij ${name}`}`)
    }
    case 'tell': {
      if (s.t < s.tellReadyAt || s.crisis) return s
      const gain = s.users * 0.025 * (1 + s.reputation / 6) + 60
      return log(
        { ...s, users: s.users + gain, reputation: Math.min(10, s.reputation + 0.5), tellReadyAt: s.t + TELL_COOLDOWN },
        `Uitgelegd op het forum: +${Math.round(gain)} gebruikers`,
      )
    }
    case 'warn': {
      if (s.t < s.warnReadyAt || !poolsOpen(s) || s.crisis) return s
      const top = [...s.pools].sort((a, b) => b.ghs - a.ghs)[0]
      if (!top) return s
      // een deel van de grootste pool verhuist direct; het bewustzijn blijft een tijdje hangen
      const moved = top.ghs * (0.15 + s.reputation * 0.01)
      const others = s.pools.filter((p) => p.id !== top.id)
      const per = others.length ? moved / others.length : 0
      const pools = s.pools.map((p) => (p.id === top.id ? { ...p, ghs: p.ghs - (others.length ? moved : 0) } : { ...p, ghs: p.ghs + per }))
      return log(
        { ...s, pools, awareness: Math.min(1, s.awareness + 0.25), warnReadyAt: s.t + WARN_COOLDOWN },
        `Gewaarschuwd: ${top.name} is te groot. Miners verhuizen.`,
      )
    }
    case 'startPool': {
      if (!canStartPool(s)) return s
      return log({ ...s, dollars: s.dollars - POOL_COST, pools: [...s.pools, { id: 'mine', name: 'Jouw pool', ghs: 0, fee: 0.01, attract: 0.5, from: s.t }] }, 'Je eigen pool is open', 'btc')
    }
    case 'capPool':
      if (!s.pools.some((p) => p.id === 'mine')) return s
      return log({ ...s, poolCapped: !s.poolCapped }, s.poolCapped ? 'Jouw pool neemt weer nieuwe miners aan' : 'Jouw pool is begrensd: geen nieuwe miners')
    case 'confirmations':
      return s.card?.type === 'mallory' ? resolveMallory(s, s.card.n, s.card.q, e.z) : s
    case 'campaign': {
      if (s.card?.type !== 'history' || s.card.id !== 'deepbit') return s
      let n: State = { ...s, card: null }
      if (!e.join) return log({ ...n, awareness: Math.min(1, n.awareness + 0.1) }, 'Je liet de oproep aan anderen over')
      const top = [...n.pools].sort((a, b) => b.ghs - a.ghs)[0]
      const moved = top.ghs * 0.3
      const rest = n.pools.filter((p) => p.id !== top.id)
      const pools = n.pools.map((p) => (p.id === top.id ? { ...p, ghs: p.ghs - moved } : { ...p, ghs: p.ghs + moved / rest.length }))
      n = { ...n, pools, awareness: Math.min(1, n.awareness + 0.45), reputation: Math.min(10, n.reputation + 1), warnReadyAt: n.t + WARN_COOLDOWN }
      return log(n, `Oproep gedeeld: ${top.name} verliest bijna een derde van zijn miners`, 'btc')
    }
    case 'crisis':
      return crisisAction(s, e.action)
    case 'dismiss':
      return dismiss(s)
    case 'tick':
      return tick(s)
  }
}

export const fmtBtc = (sats: number) => (sats / SAT).toLocaleString('nl-NL', { maximumFractionDigits: 2 })

function dismiss(s: State): State {
  const c = s.card
  if (!c || c.type === 'mallory') return s
  let n: State = { ...s, card: null }
  if (c.type === 'danger') return { ...n, speed: n.speed }
  if (c.type !== 'history') return n
  switch (c.id) {
    case 'pools':
      return { ...n, card: { type: 'lesson', lesson: poolsLesson(n) } }
    case 'slashdot':
      n = { ...n, users: n.users + 600 + n.users * 0.5 }
      break
    case 'overflow':
      n = log({ ...n, crisis: { hours: 0, fixReadyAt: null, upgraded: 0, good: 0, bad: 0, used: [] } }, 'Crisis: de foute keten groeit', 'fault')
      break
    case 'satoshi': {
      // Satoshi's munten blijven liggen. Jij gaat verder als iemand die een node draait.
      n = { ...n, role: 'node', btc: 0, hw: { cpu: 0, gpu: 1, fpga: 0 }, mode: 'solo', dollars: 1_500, reputation: Math.max(1, n.reputation * 0.3), on: true }
      // de rode koningin meet vanaf je nieuwe GPU, als je hem nog niet gezien had
      if (!n.seen.includes('redqueen')) n = { ...n, firstGpu: null }
      n = log(n, 'Je laat Satoshi’s munten liggen. Vanaf nu draai je een node, net als iedereen.', 'btc')
      break
    }
    case 'parity':
      n = { ...n, users: n.users * 1.15 }
      break
    case 'deepbit':
      // deze kaart heeft een keuze (zie 'campaign'); wegklikken = niet meedoen
      return step(s, { type: 'campaign', join: false })
    case 'peak':
      n = { ...n, users: n.users * 1.25 }
      break
    case 'goxhack':
      n = { ...n, trust: Math.max(0.1, n.trust - 0.25), users: n.users * 0.88 }
      break
  }
  return n
}

function resolveMallory(s: State, which: 1 | 2, q: number, z: number): State {
  const p = malloryChance(q, z)
  let r: number
  let n: State
  ;[r, n] = rand(s)
  const success = r < p
  n = { ...n, card: null, attacks: [...n.attacks, { n: which, z, q, p, success }] }
  // wachten op bevestigingen remt de groei een tijdje
  const penalty = z >= 6 ? 0.5 : z >= 3 ? 0.8 : 1
  n = { ...n, growthPenalty: penalty, growthPenaltyUntil: n.t + 45 * DAY }
  if (success) {
    n = { ...n, trust: Math.max(0.05, n.trust - 0.35), users: n.users * 0.75 }
    n = {
      ...n,
      card: {
        type: 'outcome',
        title: 'Mallory is ermee weggekomen.',
        text: `Met ${Math.round(q * 100)}% van de rekenkracht en ${z} bevestiging${z === 1 ? '' : 'en'} was haar kans ${pct(p)}. De exchange is duizenden BTC kwijt; gebruikers vertrekken.`,
        tone: 'fault',
      },
    }
    return log(n, 'Mallory: dubbele betaling gelukt', 'fault')
  }
  n = { ...n, trust: Math.min(1, n.trust + 0.05) }
  n = {
    ...n,
    card: {
      type: 'outcome',
      title: 'Mallory gaf het op.',
      text: `Haar kans was ${pct(p)} (${Math.round(q * 100)}% rekenkracht, ${z} bevestiging${z === 1 ? '' : 'en'}). Haar gehuurde rekenkracht kostte geld en leverde niets op.`,
      tone: 'btc',
    },
  }
  return log(n, 'Mallory: aanval mislukt', 'btc')
}
export const pct = (p: number) => (p >= 0.995 ? '100%' : p < 0.001 ? '< 0,1%' : `${(p * 100).toLocaleString('nl-NL', { maximumFractionDigits: p < 0.1 ? 1 : 0 })}%`)

// ── overflow-crisis
export const CRISIS_LIMIT_HOURS = 36
export const FIX_HOURS = 4
export function crisisActions(s: State): { id: CrisisAction; label: string; ready: boolean }[] {
  const c = s.crisis
  if (!c) return []
  const fixed = c.fixReadyAt !== null && c.hours >= c.fixReadyAt
  const list: { id: CrisisAction; label: string; ready: boolean }[] = [{ id: 'fix', label: 'Schrijf de reparatie', ready: c.fixReadyAt === null }]
  list.push({ id: 'forum', label: 'Post op het forum', ready: fixed && !c.used.includes('forum') })
  list.push({ id: 'list', label: 'Mail de mailinglijst', ready: fixed && !c.used.includes('list') })
  list.push({ id: 'miners', label: 'Spreek de grootste miners aan', ready: fixed && !c.used.includes('miners') })
  // Alleen Satoshi beheert de site. Het alarmsysteem bestond in augustus 2010 nog niet: dat kwam in 0.3.11, ná deze nacht.
  if (s.role === 'satoshi') list.push({ id: 'alert', label: 'Zet 0.3.10 als officiële versie op bitcoin.org', ready: fixed && !c.used.includes('alert') })
  return list
}
function crisisAction(s: State, a: CrisisAction): State {
  const c = s.crisis
  if (!c) return s
  const ok = crisisActions(s).find((x) => x.id === a)?.ready
  if (!ok) return s
  if (a === 'fix') return log({ ...s, crisis: { ...c, fixReadyAt: c.hours + FIX_HOURS, used: [...c.used, 'fix'] } }, `Reparatie in de maak (${FIX_HOURS} uur)`)
  const boost = { forum: 0.12 + s.reputation * 0.012, list: 0.1, miners: 0.16, alert: 0.2 }[a]
  return log({ ...s, crisis: { ...c, upgraded: Math.min(1, c.upgraded + boost), used: [...c.used, a] } }, `+${Math.round(boost * 100)}% van de rekenkracht draait de reparatie`, 'btc')
}
function crisisTick(s: State): State {
  const c = s.crisis!
  const dh = CRISIS_STEP / 60
  const fixed = c.fixReadyAt !== null && c.hours >= c.fixReadyAt
  // vanzelf upgraden: nieuws verspreidt zich, sneller bij veel vertrouwen
  const upgraded = fixed ? Math.min(1, Math.max(c.upgraded, myGhs(s) / Math.max(1e-9, totalGhs(s))) + 0.05 * dh * (0.5 + s.trust)) : 0
  const blocksPerHour = 6
  const good = c.good + (fixed ? blocksPerHour * upgraded * dh : 0)
  const bad = c.bad + blocksPerHour * (1 - upgraded) * dh
  const hours = c.hours + dh
  let n: State = { ...s, t: s.t + CRISIS_STEP, crisis: { ...c, upgraded, good, bad, hours } }
  // de goede keten moet de foute inhalen (die begon één blok eerder)
  if (fixed && good > bad + 1) {
    const at = 74_637 + Math.ceil(good)
    n = { ...n, crisis: null, trust: Math.min(1, n.trust + 0.05), reputation: Math.min(10, n.reputation + 1) }
    n = { ...n, card: { type: 'outcome', title: `Gered na ${Math.round(hours)} uur.`, text: `De goede keten haalt de foute in bij blok ${at.toLocaleString('nl-NL')}. In het echt: reparatie na ~5 uur, ingehaald bij blok 74.691 na ~15 uur.`, tone: 'btc' } }
    n = { ...n, seen: [...n.seen, 'softfork'], queue: [...n.queue, { type: 'lesson', lesson: { id: 'softfork', hours, lostBlocks: Math.max(1, Math.floor(bad)) } }] }
    return log(n, 'De 184 miljard BTC bestaan niet meer', 'btc')
  }
  if (hours >= CRISIS_LIMIT_HOURS) return lose({ ...n, crisis: null }, 'overflow')
  return n
}

function lose(s: State, reason: LoseReason): State {
  return { ...s, status: 'lost', loseReason: reason, card: null }
}

// ── de klok
function tick(s: State): State {
  if (s.status !== 'playing' || s.card) return s
  if (s.crisis) return s.speed === 0 ? s : crisisTick(s)
  const dt = SPEEDS[s.speed]
  if (!dt) return s
  const dd = dt / DAY
  let n: State = { ...s, t: s.t + dt }

  // koers: alleen bij mijlpalen
  const pp = priceAt(n.t)
  if (pp.usd !== n.price) n = log({ ...n, price: pp.usd }, `Koers: $${fmtUsd(pp.usd)} · ${pp.label}`)

  // stroom betalen
  const cost = myCostPerDay(n) * dd
  if (cost > 0) {
    if (n.dollars >= cost) n = { ...n, dollars: n.dollars - cost }
    else n = log({ ...n, dollars: 0, on: false }, 'Stroom niet betaald: je miners staan uit', 'fault')
  }

  // gebruikers: groeien met vertrouwen, begrensd
  const penalty = n.t < n.growthPenaltyUntil ? n.growthPenalty : 1
  const g = 0.011 * (n.trust - 0.25) * penalty * (1 - n.users / 120_000)
  n = { ...n, users: Math.max(20, n.users * (1 + g * dd)), trust: n.trust + (0.8 - n.trust) * 0.004 * dd, awareness: n.awareness * Math.exp(-dd / 45) }

  // miners: zoveel als de techniek, het aantal gebruikers en de winstgevendheid toelaten
  const margin = revenuePerGhDay(n) / costPerGhDay(n.t)
  const participation = Math.min(1, Math.max(0.04, 0.3 + 0.3 * Math.log(Math.max(0.01, margin))))
  const target = n.users * 0.3 * techCap(n.t) * participation
  const others = othersGhs(n)
  const tau = target > others ? 20 : 45
  const next = others + (target - others) * Math.min(1, dd / tau)
  n = distribute(n, next, dd)

  // blokken
  n = mine(n, dt)
  if (n.status !== 'playing') return n

  // halving en einde
  if (n.halvingAt === null && n.height >= HALVING_HEIGHT) {
    n = log({ ...n, halvingAt: n.t, seen: [...n.seen, 'halving'] }, 'Blok 210.000: de beloning halveert naar 25 BTC', 'btc')
    // de uitleg komt zodra er geen andere kaart in beeld is
    n = { ...n, queue: [...n.queue, { type: 'lesson', lesson: halvingLesson(n) }] }
  }
  if (n.halvingAt !== null && n.t >= n.halvingAt + ERA_END_AFTER_HALVING) return { ...n, status: 'won' }

  // grootste partij
  const top = largest(n)
  const clockStarts = top.share > 0.5 && n.takeoverDays === 0
  n = { ...n, peakShare: Math.max(n.peakShare, top.share), takeoverDays: top.share > 0.5 ? n.takeoverDays + dd : 0 }
  if (n.takeoverDays >= TAKEOVER_DAYS) return lose(n, 'takeover')
  // de klok begint: altijd melden
  if (clockStarts) return { ...n, dangerShownAt: n.t, card: { type: 'danger', name: top.name, share: top.share, clock: true } }
  // waarschuw ruim voordat het misgaat (hoogstens eens per 30 dagen)
  if (top.share > DANGER_SHARE && n.t - n.dangerShownAt > 30 * DAY) return { ...n, dangerShownAt: n.t, card: { type: 'danger', name: top.name, share: top.share, clock: false } }
  if (n.users < 60 && n.t > D(2010, 6, 1)) return lose(n, 'collapse')

  // rode koningin: meet vanaf je eerste GPU, laat het zien zodra iedereen is bijgehaald
  if (!n.firstGpu && n.hw.gpu > 0 && n.on && !n.seen.includes('redqueen')) n = { ...n, firstGpu: { t: n.t, share: myGhs(n) / Math.max(1e-9, totalGhs(n)), difficulty: n.difficulty, ghs: totalGhs(n) } }
  const fg = n.firstGpu
  if (fg && !n.seen.includes('redqueen') && n.t >= fg.t + 45 * DAY && (n.difficulty >= fg.difficulty * 2 || n.t >= fg.t + 150 * DAY)) {
    const share = myGhs(n) / Math.max(1e-9, totalGhs(n))
    // vergelijk dezelfde hardware: wat jouw eerste GPU toen opleverde en wat hij nu oplevert
    const gpuShareNow = HARDWARE.gpu.ghs / Math.max(1e-9, totalGhs(n))
    const gpuShareThen = Math.min(1, HARDWARE.gpu.ghs / Math.max(1e-9, fg.ghs))
    const lesson: Lesson = {
      id: 'redqueen',
      days: Math.round((n.t - fg.t) / DAY),
      shareThen: fg.share,
      shareNow: share,
      diffThen: fg.difficulty,
      diffNow: n.difficulty,
      btcDayThen: 144 * (blockSubsidySats(n.height) / SAT) * gpuShareThen,
      btcDayNow: 144 * (blockSubsidySats(n.height) / SAT) * gpuShareNow,
      ghsThen: fg.ghs,
      ghsNow: totalGhs(n),
    }
    return { ...n, seen: [...n.seen, 'redqueen'], card: { type: 'lesson', lesson } }
  }

  // historische momenten
  const due = [...HISTORY].sort((a, b) => a.at - b.at).find((h) => n.t >= h.at && !n.seen.includes(h.id))
  if (due) {
    n = { ...n, seen: [...n.seen, due.id], card: { type: 'history', id: due.id } }
    if (due.id === 'pools') n = { ...n, pools: openPools(n) }
    return n
  }
  // Mallory (wat als)
  const m = MALLORY.find((x) => n.t >= x.at && !n.seen.includes(`mallory${x.n}`))
  if (m) return { ...n, seen: [...n.seen, `mallory${m.n}`], card: { type: 'mallory', n: m.n, q: malloryQ(n) } }
  return n
}

function openPools(s: State): Pool[] {
  return POOL_DEFS.filter((p) => s.t >= p.from && !s.pools.some((x) => x.id === p.id)).map((p) => ({ ...p, ghs: 0 }))
}

/** Aandeel van ArtForz in de rekenkracht van anderen (spelregel rond het historische ijkpunt) */
export function whaleShare(t: number) {
  const from = D(2010, 7, 15)
  if (t < from) return 0
  const days = (t - from) / DAY
  // bouwt op tot oktober 2010, verwatert daarna naarmate iedereen GPU's koopt
  return days < 80 ? 0.3 * (days / 80) : 0.3 * Math.exp(-(days - 80) / 110)
}

/** Verdeel de rekenkracht van anderen over solo, ArtForz en pools. Grote pools trekken meer aan, tenzij mensen gewaarschuwd zijn. */
function distribute(s: State, others: number, dd: number): State {
  const whale = others * whaleShare(s.t)
  s = { ...s, whale }
  others -= whale
  if (!poolsOpen(s)) return { ...s, solo: others }
  let pools = s.pools
  for (const def of POOL_DEFS) if (s.t >= def.from && !pools.some((p) => p.id === def.id)) pools = [...pools, { ...def, ghs: 0 }]
  const pooledShare = Math.min(0.85, ((s.t - D(2010, 12, 16)) / (180 * DAY)) * 0.85)
  const pooled = others * pooledShare
  const cur = pools.reduce((a, p) => a + p.ghs, 0) || 1
  const alpha = 1.35 - 1.1 * s.awareness
  const weights = pools.map((p) => {
    const attract = p.id === 'mine' ? (s.poolCapped ? 0 : 0.35 + s.reputation * 0.12 + s.awareness * 1.5) : p.attract
    return attract * (p.ghs / cur + 0.03) ** alpha
  })
  const wsum = weights.reduce((a, b) => a + b, 0)
  const k = Math.min(1, dd / 25)
  pools = pools.map((p, i) => {
    const desired = (pooled * weights[i]) / wsum
    // verhuizen gaat langzaam; groei/krimp van het totaal direct naar rato
    const scaled = p.ghs * (pooled / cur)
    return { ...p, ghs: Math.max(0, scaled + (desired - scaled) * k) }
  })
  return { ...s, pools, solo: others - pools.reduce((a, p) => a + p.ghs, 0) }
}

function mine(s: State, dt: number): State {
  let n = s
  const H = totalGhs(n) * GH
  n = { ...n, acc: n.acc + (H * dt * 60) / (n.difficulty * HASHES_PER_DIFF1) }
  const blocks = Math.floor(n.acc)
  if (blocks <= 0) return n
  n = { ...n, acc: n.acc - blocks }
  const share = myGhs(n) / Math.max(1e-9, totalGhs(n))
  let mineCount = 0
  let earned = 0
  // per periode van 2016 blokken, zodat difficulty en halving op het juiste blok vallen
  let left = blocks
  while (left > 0) {
    const toRetarget = INTERVAL - (n.height % INTERVAL)
    const toHalving = n.height < HALVING_HEIGHT ? HALVING_HEIGHT - n.height : Infinity
    const chunk = Math.min(left, toRetarget, toHalving)
    const reward = blockSubsidySats(n.height)
    if (n.mode === 'solo') {
      let k: number
      ;[k, n] = poisson(n, chunk * share)
      k = Math.min(chunk, k)
      mineCount += k
      earned += k * reward
    } else {
      const pool = n.pools.find((p) => p.id === n.mode)
      earned += Math.floor(chunk * share * reward * (1 - (pool?.fee ?? 0)))
    }
    n = { ...n, height: n.height + chunk }
    left -= chunk
    if (n.height % INTERVAL === 0) {
      const actual = (n.t - n.periodStart) * 60
      const d = retarget(n.difficulty, actual)
      n = { ...n, difficulty: d, periodStart: n.t }
    }
  }
  n = { ...n, btc: n.btc + earned, found: n.found + mineCount }
  if (mineCount > 0) n = log(n, mineCount === 1 ? 'Jij vond een blok: +50 BTC' : `Jij vond ${mineCount} blokken`, 'btc')
  return n
}

/** Eigen toeval voor uitleg-steekproeven: raakt de seed van het spel niet, zodat de balans gelijk blijft. */
function sampler(seed: number) {
  let a = seed ^ 0x5bd1e995
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let r = Math.imul(a ^ (a >>> 15), 1 | a)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

/** Solo tegenover pool, met jouw rekenkracht van dit moment (of één GPU als je niets draait). */
export function poolsLesson(s: State): Lesson {
  const mine = myGhs(s) > 0 ? myGhs(s) : HARDWARE.gpu.ghs
  const share = mine / Math.max(1e-9, totalGhs(s) + (myGhs(s) > 0 ? 0 : mine))
  const perDay = 144 * share
  const r = sampler(s.seed)
  const solo = Array.from({ length: 60 }, () => {
    // Poisson-steekproef per dag
    const L = Math.exp(-perDay)
    let k = 0
    let p = 1
    for (;;) {
      p *= r()
      if (p <= L) return k
      k++
    }
  })
  const reward = blockSubsidySats(s.height) / SAT
  return { id: 'pools', solo, daysPerBlock: 1 / Math.max(1e-9, perDay), poolPerDay: perDay * reward * 0.98 }
}

/** Wat de halving doet met de opbrengst per apparaat (dollar per dag, opbrengst min stroom). */
export function halvingLesson(s: State): Lesson {
  // na de halving is subsidy() al 25 BTC: reken terug naar ervoor
  const after = revenuePerGhDay(s)
  const before = after * 2
  const rows = (['cpu', 'gpu', 'fpga'] as const).map((id) => {
    const h = HARDWARE[id]
    return { id, before: h.ghs * before - dollarsPerDay(h), after: h.ghs * after - dollarsPerDay(h) }
  })
  const share = myGhs(s) / Math.max(1e-9, totalGhs(s))
  return { id: 'halving', rows, btcDayBefore: 144 * 50 * share, btcDayAfter: 144 * 25 * share }
}

/** Difficulty-regel van Bitcoin, met minimum 1. */
export function retarget(difficulty: number, actualSeconds: number) {
  const expected = INTERVAL * TARGET_SECONDS
  const clamped = Math.min(expected * 4, Math.max(expected / 4, actualSeconds))
  return Math.max(1, (difficulty * expected) / clamped)
}

export const fmtUsd = (v: number) => v.toLocaleString('nl-NL', { minimumFractionDigits: v < 1 ? 2 : 2, maximumFractionDigits: v < 0.01 ? 5 : 2 })

// ── eindstand
export interface Rating {
  safe: boolean
  decentral: boolean
  users: boolean
  btc: boolean
  grade: 'S' | 'A' | 'B' | 'C'
}
export function rating(s: State): Rating {
  const safe = !s.attacks.some((a) => a.success)
  const decentral = s.peakShare <= FREE_SHARE
  const users = s.users >= USERS_GOAL
  const btc = s.btc >= BTC_GOAL
  const score = [safe, decentral, users, btc].filter(Boolean).length
  return { safe, decentral, users, btc, grade: score === 4 ? 'S' : score === 3 ? 'A' : score === 2 ? 'B' : 'C' }
}
/** Wat je verkochte BTC waard waren op de piek van juni 2011 */
export const soldAtPeak = (s: State) => s.sold.reduce((a, x) => a + (x.btc / SAT) * 31.91, 0)
