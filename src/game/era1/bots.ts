/**
 * Computerspelers om de balans van tijdperk 1 te meten (PLAN-SPRINT3 "Wat uitdagend betekent").
 * Ze spelen op de snelste stand en kiezen bij elke kaart volgens een vaste strategie.
 */
import { HARDWARE } from './history'
import { canBuy, canStartPool, crisisActions, initialState, largest, malloryChance, myCostPerDay, myGhs, parties, step, totalGhs, type Input, type State } from './engine'

export type BotId = 'passive' | 'idle' | 'warner' | 'greedy' | 'smart' | 'frugal' | 'expert'
type Policy = (s: State) => Input[]

const allCrisis = (s: State): Input[] => crisisActions(s).filter((a) => a.ready).map((a) => ({ type: 'crisis' as const, action: a.id }))

/** Doet niets, behalve de crisis oplossen en kaarten wegklikken */
const idle: Policy = (s) => {
  if (s.card?.type === 'mallory') return [{ type: 'confirmations', z: 3 }]
  if (s.card) return [{ type: 'dismiss' }]
  if (s.crisis) return allCrisis(s)
  return []
}

/** Doet alleen het minimum tegen centralisatie: waarschuwen zodra er een waarschuwing is */
const warner: Policy = (s) => {
  if (s.card?.type === 'history' && s.card.id === 'deepbit') return [{ type: 'campaign', join: true }]
  const base = idle(s)
  if (base.length || s.card || s.crisis) return base
  return largest(s).share > 0.38 ? [{ type: 'warn' }] : []
}

const passive: Policy = (s) => {
  if (s.card?.type === 'mallory') return [{ type: 'confirmations', z: 1 }]
  if (s.card) return [{ type: 'dismiss' }]
  return []
}

const greedy: Policy = (s) => {
  if (s.card?.type === 'mallory') return [{ type: 'confirmations', z: 1 }]
  if (s.card) return [{ type: 'dismiss' }]
  if (s.crisis) return allCrisis(s)
  const out: Input[] = []
  const best = (['fpga', 'gpu', 'cpu'] as const).find((h) => s.t >= HARDWARE[h].from)!
  if (canBuy(s, best)) out.push({ type: 'buy', hw: best })
  if (s.dollars < 50 && s.btc > 0) out.push({ type: 'sell', fraction: 0.5 })
  // altijd naar de grootste pool: stabiel inkomen
  const top = [...s.pools].sort((a, b) => b.ghs - a.ghs)[0]
  if (top && s.mode !== top.id) out.push({ type: 'pool', mode: top.id })
  return out
}

const smartWith = (warnAt: number): Policy => (s) => {
  if (s.card?.type === 'history' && s.card.id === 'deepbit') return [{ type: 'campaign', join: true }]
  if (s.card?.type === 'mallory') {
    // kies de snelste z met een kans onder 2%
    const q = s.card.q
    const z = [1, 3, 6].find((k) => malloryChance(q, k) < 0.02) ?? 6
    return [{ type: 'confirmations', z }]
  }
  if (s.card) return [{ type: 'dismiss' }]
  if (s.crisis) return allCrisis(s)
  const out: Input[] = []
  out.push({ type: 'tell' })
  if (largest(s).share > warnAt) out.push({ type: 'warn' })
  if (canStartPool(s)) out.push({ type: 'startPool' })
  if (s.pools.some((p) => p.id === 'mine') && s.mode !== 'mine') out.push({ type: 'pool', mode: 'mine' })
  // eigen pool niet laten doorschieten
  const mine = parties(s).find((p) => p.id === 'mine')
  const share = mine ? mine.ghs / Math.max(1e-9, totalGhs(s)) : 0
  if (mine && !s.poolCapped && share > 0.35) out.push({ type: 'capPool' })
  if (mine && s.poolCapped && share < 0.25) out.push({ type: 'capPool' })
  const best = (['fpga', 'gpu', 'cpu'] as const).find((h) => s.t >= HARDWARE[h].from)!
  // houd 120 dagen stroom achter de hand en blijf onder 10% van het netwerk
  const reserve = myCostPerDay(s) * 120 + HARDWARE[best].price
  if (best !== 'cpu' && s.dollars > reserve && myGhs(s) / Math.max(1e-9, totalGhs(s)) < 0.1) out.push({ type: 'buy', hw: best })
  if (s.dollars < myCostPerDay(s) * 20 && s.btc > 0) out.push({ type: 'sell', fraction: 0.1 })
  if (!s.on && s.dollars > myCostPerDay(s) * 30) out.push({ type: 'toggle' })
  return out
}

const smart = smartWith(0.38)
/** Expert: bewaart de waarschuwing voor het moment dat één pool richting de 45% gaat */
const expert = smartWith(0.4)

/** Slim, maar zuinig: geen eigen pool, geen extra hardware. Toont dat de topscore haalbaar is. */
const frugal: Policy = (s) =>
  smart(s).filter((i) => i.type !== 'buy' && i.type !== 'startPool' && !(i.type === 'pool' && i.mode === 'mine'))

export const BOTS: Record<BotId, Policy> = { passive, idle, warner, greedy, smart, frugal, expert }

/** Speel een heel tijdperk uit met een strategie. */
export function playOut(bot: BotId, seed: number, maxSteps = 20_000): State {
  let s = step({ ...initialState(seed), speed: 3 }, { type: 'start' })
  for (let i = 0; i < maxSteps && s.status === 'playing'; i++) {
    for (const input of BOTS[bot](s)) s = step(s, input)
    s = step(s, { type: 'tick' })
  }
  return s
}
