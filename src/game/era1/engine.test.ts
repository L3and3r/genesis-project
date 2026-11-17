import { describe, expect, it } from 'vitest'
import { attackerSuccessProbability } from '@/simulation/governance/attack'
import { BOTS, playOut } from './bots'
import {
  CRISIS_LIMIT_HOURS,
  INTERVAL,
  SAT,
  TAKEOVER_DAYS,
  initialState,
  largest,
  malloryChance,
  rating,
  retarget,
  step,
  type CrisisAction,
  type Lesson,
  type State,
} from './engine'
import { D, DAY, HALVING_HEIGHT, HISTORY, PRICES, START_DIFFICULTY, START_HEIGHT, priceAt } from './history'

const playing = (seed = 1): State => step(initialState(seed), { type: 'start' })

describe('tijdperk 1 · historische ijkpunten', () => {
  it('begint op 1 januari 2010 met de echte blokhoogte en difficulty', () => {
    const s = initialState()
    expect(s.height).toBe(START_HEIGHT)
    expect(START_HEIGHT).toBe(32_490)
    expect(s.difficulty).toBe(START_DIFFICULTY)
    expect(START_DIFFICULTY).toBe(1.18)
  })

  it('kent de echte data van de grote gebeurtenissen', () => {
    const at = Object.fromEntries(HISTORY.map((h) => [h.id, h.at]))
    expect(at.pizza).toBe(D(2010, 5, 22))
    expect(at.overflow).toBeGreaterThanOrEqual(D(2010, 8, 15))
    expect(at.overflow).toBeLessThan(D(2010, 8, 16))
    expect(at.gpu).toBe(D(2010, 10, 1))
    expect(at.satoshi).toBeGreaterThanOrEqual(D(2010, 12, 12))
    expect(at.satoshi).toBeLessThan(D(2010, 12, 13))
    expect(at.pools).toBe(D(2010, 12, 16))
    expect(at.parity).toBe(D(2011, 2, 9))
    expect(at.peak).toBe(D(2011, 6, 8))
    expect(at.goxhack).toBe(D(2011, 6, 19))
  })

  it('verandert de koers alleen op mijlpalen', () => {
    expect(priceAt(D(2011, 2, 8)).usd).toBeLessThan(1)
    expect(priceAt(D(2011, 2, 9)).usd).toBe(1)
    expect(priceAt(D(2011, 6, 8)).usd).toBe(31.91)
    // tussen twee mijlpalen staat de koers stil
    expect(priceAt(D(2011, 3, 1)).usd).toBe(priceAt(D(2011, 5, 1)).usd)
    // oplopend in de tijd gesorteerd
    for (let i = 1; i < PRICES.length; i++) expect(PRICES[i].at).toBeGreaterThan(PRICES[i - 1].at)
  })
})

describe('tijdperk 1 · protocolregels', () => {
  it('past de difficulty aan zoals Bitcoin, met grenzen ×4 en ÷4', () => {
    const expected = INTERVAL * 600
    expect(retarget(100, expected)).toBeCloseTo(100)
    expect(retarget(100, expected / 2)).toBeCloseTo(200)
    expect(retarget(100, expected / 100)).toBeCloseTo(400)
    expect(retarget(100, expected * 100)).toBeCloseTo(25)
    expect(retarget(1, expected * 2)).toBe(1)
  })

  it('halveert de beloning precies bij blok 210.000 en eindigt het tijdperk 30 dagen later', () => {
    let s: State = { ...playing(), height: HALVING_HEIGHT - 3, difficulty: 1, speed: 1, pools: [], seen: [...HISTORY.map((h) => h.id as string), 'mallory1', 'mallory2'] }
    let guard = 0
    while (s.halvingAt === null && guard++ < 100) s = step(s, { type: 'tick' })
    expect(s.height).toBeGreaterThanOrEqual(HALVING_HEIGHT)
    expect(s.halvingAt).not.toBeNull()
    while (s.status === 'playing' && guard++ < 2000) s = step({ ...s, card: null }, { type: 'tick' })
    expect(s.status).toBe('won')
    expect(s.t - s.halvingAt!).toBeGreaterThanOrEqual(30 * DAY)
  })

  it('gebruikt de formule uit whitepaper §11 voor Mallory', () => {
    expect(malloryChance(0.1, 5)).toBeCloseTo(attackerSuccessProbability(0.1, 5))
    expect(malloryChance(0.1, 5)).toBeCloseTo(0.0009137, 6)
    expect(malloryChance(0.6, 6)).toBe(1)
  })

  it('rekent BTC in hele satoshis', () => {
    const s = playOut('smart', 4)
    expect(Number.isInteger(s.btc)).toBe(true)
  })
})

describe('tijdperk 1 · de overflow-race', () => {
  const crisis = (actions: CrisisAction[]) => {
    let s: State = { ...playing(), crisis: { hours: 0, fixReadyAt: null, upgraded: 0, good: 0, bad: 0, used: [] } }
    for (let i = 0; i < 1000 && s.crisis && s.status === 'playing'; i++) {
      for (const a of actions) s = step(s, { type: 'crisis', action: a })
      s = step(s, { type: 'tick' })
    }
    return s
  }
  it('verlies je als niemand de reparatie schrijft', () => {
    const s = crisis([])
    expect(s.status).toBe('lost')
    expect(s.loseReason).toBe('overflow')
  })
  it('win je met de reparatie en alle hulp binnen de tijd, sneller dan met alleen de reparatie', () => {
    const all = crisis(['fix', 'forum', 'list', 'miners', 'alert'])
    const fixOnly = crisis(['fix'])
    expect(all.status).toBe('playing')
    expect(all.card?.type).toBe('outcome')
    const hours = (s: State) => Number((s.card as { title: string }).title.match(/(\d+) uur/)![1])
    expect(hours(all)).toBeLessThan(hours(fixOnly))
    expect(hours(fixOnly)).toBeLessThan(CRISIS_LIMIT_HOURS)
  })
  it('laat de reparatie pas na het schrijven werken', () => {
    let s: State = { ...playing(), crisis: { hours: 0, fixReadyAt: null, upgraded: 0, good: 0, bad: 0, used: [] } }
    s = step(s, { type: 'crisis', action: 'forum' })
    expect(s.crisis!.used).not.toContain('forum')
  })
})

describe('tijdperk 1 · Satoshi vertrekt', () => {
  it('laat je Satoshi’s munten liggen en maakt je een node runner', () => {
    let s: State = { ...playing(), btc: 5_000 * SAT, card: { type: 'history', id: 'satoshi' } }
    s = step(s, { type: 'dismiss' })
    expect(s.role).toBe('node')
    expect(s.btc).toBe(0)
    expect(s.hw.gpu).toBe(1)
  })
  it('kan na het vertrek de officiële site niet meer gebruiken', () => {
    const s: State = { ...playing(), role: 'node', crisis: { hours: 5, fixReadyAt: 0, upgraded: 0, good: 0, bad: 0, used: ['fix'] } }
    const step0 = step(s, { type: 'crisis', action: 'alert' })
    expect(step0.crisis!.used).not.toContain('alert')
  })
})

describe('tijdperk 1 · centralisatie', () => {
  it(`verlies je als één partij ${TAKEOVER_DAYS} dagen lang meer dan de helft heeft, en wordt je eerst gewaarschuwd`, () => {
    let s: State = {
      ...playing(),
      t: D(2011, 7, 1),
      seen: [...HISTORY.map((h) => h.id as string), 'mallory1', 'mallory2'],
      pools: [{ id: 'deepbit', name: 'DeepBit', ghs: 900, fee: 0.03, attract: 50, from: 0 }],
      solo: 100,
      users: 20_000,
    }
    expect(largest(s).share).toBeGreaterThan(0.5)
    s = step(s, { type: 'tick' })
    expect(s.card?.type).toBe('danger')
    let guard = 0
    while (s.status === 'playing' && guard++ < 500) s = step({ ...s, card: null }, { type: 'tick' })
    expect(s.status).toBe('lost')
    expect(s.loseReason).toBe('takeover')
  })
})

describe('tijdperk 1 · deterministisch', () => {
  it('geeft met dezelfde seed hetzelfde spel', () => {
    const a = playOut('smart', 7)
    const b = playOut('smart', 7)
    expect(a.btc).toBe(b.btc)
    expect(a.height).toBe(b.height)
    expect(rating(a)).toEqual(rating(b))
  })
})

describe('tijdperk 1 · aha-momenten', () => {
  /** Speel met de slimme strategie en noteer elke uitleg die langskomt */
  function lessons(seed: number) {
    const seen: Lesson[] = []
    let s = step({ ...initialState(seed), speed: 3 }, { type: 'start' })
    let afterOutcome: string | null = null
    for (let i = 0; i < 20_000 && s.status === 'playing'; i++) {
      if (s.card?.type === 'lesson') {
        seen.push(s.card.lesson)
        if (s.card.lesson.id === 'softfork') expect(afterOutcome).toMatch(/^Gered/)
      }
      afterOutcome = s.card?.type === 'outcome' ? s.card.title : s.card ? null : afterOutcome
      for (const input of BOTS.smart(s)) s = step(s, input)
      s = step(s, { type: 'tick' })
    }
    return { seen, s }
  }

  it('toont alle vier de momenten, elk één keer, in de volgorde van de geschiedenis', () => {
    const { seen, s } = lessons(3)
    expect(s.status).toBe('won')
    expect(seen.map((l) => l.id)).toEqual(['softfork', 'redqueen', 'pools', 'halving'])
  })

  it('rode koningin: dezelfde GPU levert later veel minder op, het netwerk is sterker', () => {
    const l = lessons(3).seen.find((x) => x.id === 'redqueen')!
    if (l.id !== 'redqueen') throw new Error()
    expect(l.days).toBeGreaterThanOrEqual(45)
    expect(l.btcDayNow).toBeLessThan(l.btcDayThen / 2)
    expect(l.ghsNow).toBeGreaterThan(l.ghsThen * 2)
  })

  it('pools: 60 dagen solo als steekproef, met hetzelfde gemiddelde als de pool (min 2% kosten)', () => {
    const l = lessons(3).seen.find((x) => x.id === 'pools')!
    if (l.id !== 'pools') throw new Error()
    expect(l.solo).toHaveLength(60)
    expect(l.poolPerDay).toBeCloseTo((50 * 0.98) / l.daysPerBlock, 6)
  })

  it('halving: na blok 210.000 levert dezelfde hardware de helft op', () => {
    const l = lessons(3).seen.find((x) => x.id === 'halving')!
    if (l.id !== 'halving') throw new Error()
    for (const r of l.rows) expect(r.after).toBeLessThan(r.before)
    expect(l.btcDayAfter).toBeCloseTo(l.btcDayBefore / 2, 9)
  })

  it('de uitleg verandert niets aan het spel: wegklikken laat stand en toeval ongemoeid', () => {
    let s = step({ ...initialState(5), speed: 3 }, { type: 'start' })
    let checked = 0
    for (let i = 0; i < 20_000 && s.status === 'playing'; i++) {
      if (s.card?.type === 'lesson') {
        const n = step(s, { type: 'dismiss' })
        expect([n.seed, n.t, n.height, n.btc, n.dollars, n.users]).toEqual([s.seed, s.t, s.height, s.btc, s.dollars, s.users])
        checked++
      }
      for (const input of BOTS.smart(s)) s = step(s, input)
      s = step(s, { type: 'tick' })
    }
    expect(checked).toBe(4)
  })
})
