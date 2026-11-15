import { describe, expect, it } from 'vitest'
import { blockSeconds, CPU_HS, decentralisation, END_T, GOAL, goalMet, initialState, nodes, REWARD, retarget, SAT, step, T, TARGET_SECONDS, totalHashrate, type State } from './engine'

const ticks = (s: State, n: number) => {
  let x = s
  for (let i = 0; i < n; i++) x = step(x, { type: 'tick' })
  return x
}
const until = (s: State, ok: (s: State) => boolean, max = 50_000) => {
  let x = s
  for (let i = 0; i < max && !ok(x); i++) x = step(x, { type: 'tick' })
  return x
}

describe('Genesis Tycoon · spelregels', () => {
  it('niets gebeurt voor het genesis block; daarna lopen tijd en blokken', () => {
    const s0 = initialState()
    expect(ticks(s0, 5).t).toBe(s0.t)
    const s = ticks(step(s0, { type: 'start' }), 10)
    expect(s.t).toBeGreaterThan(s0.t)
    expect(s.height).toBeGreaterThan(0)
  })

  it('één CPU van 2 MH/s bij difficulty 1 vindt gemiddeld elke ~36 minuten een blok', () => {
    expect(blockSeconds(initialState()) / 60).toBeCloseTo(35.8, 0)
  })

  it('alle blokken van jou als je alleen bent: 50 BTC per blok, in satoshis', () => {
    const s = ticks(step(initialState(), { type: 'start' }), 20)
    expect(s.myBlocks).toBe(s.height)
    expect(s.btc).toBe(s.height * REWARD)
    expect(Number.isInteger(s.btc)).toBe(true)
  })

  it('difficulty-regel: 2016 blokken in de helft van de tijd → ×2; nooit onder 1; begrensd op ×4', () => {
    expect(retarget(1, 2016 * 300)).toBeCloseTo(2)
    expect(retarget(1, 2016 * 6000)).toBe(1)
    expect(retarget(1, 1)).toBe(4)
  })

  it('Hal Finney meldt zich op 11 januari en het spel wacht op je keuze', () => {
    let s = until(step(initialState(), { type: 'start' }), (x) => x.pendingEvent !== null)
    expect(s.pendingEvent).toBe('hal')
    expect(s.t).toBeGreaterThanOrEqual(T(1, 11))
    const frozen = ticks(s, 5)
    expect(frozen.t).toBe(s.t)
    const btc = s.btc
    s = step(s, { type: 'choose', event: 'hal', choice: 'send' })
    expect(s.btc).toBe(btc - 10 * SAT)
    expect(s.others.map((m) => m.name)).toContain('Hal Finney')
  })

  it('meer eigen CPU’s = minder decentralisatie; weggeven en uitzetten helpen', () => {
    let s = step(initialState(), { type: 'start' })
    s = step(s, { type: 'buyCpu' })
    expect(totalHashrate(s)).toBe(2 * CPU_HS)
    expect(decentralisation(s)).toBe(0)
    s = { ...s, btc: 200 * SAT }
    s = step(s, { type: 'gift' })
    expect(nodes(s)).toBe(2)
    expect(decentralisation(s)).toBeCloseTo(1 / 3)
    s = step(s, { type: 'toggleMining' })
    expect(decentralisation(s)).toBe(1)
  })

  it('wie meer dan de helft heeft, kan de betaling aan Hal terugdraaien — en dan haakt iedereen af', () => {
    let s = until(step(initialState(), { type: 'start' }), (x) => x.pendingEvent !== null)
    s = step(s, { type: 'choose', event: 'hal', choice: 'send' })
    expect(s.halPaid).toBe(true)
    expect(step(s, { type: 'tick' }).pendingEvent).toBeNull() // 50/50: nog geen meerderheid
    s = step(s, { type: 'buyCpu' })
    s = step(s, { type: 'tick' })
    expect(s.pendingEvent).toBe('power')
    const btc = s.btc
    s = step(s, { type: 'choose', event: 'power', choice: 'reverse' })
    expect(s.btc).toBe(btc + 10 * SAT)
    expect(s.others).toHaveLength(0)
    expect(s.fame).toBe(0)
    expect(s.outcome?.tone).toBe('fault')
    expect(ticks(s, 3).t).toBe(s.t) // gevolg blijft staan tot je verder klikt
    s = step(s, { type: 'dismiss' })
    expect(s.outcome).toBeNull()
    expect(ticks(s, 3).t).toBeGreaterThan(s.t)
    expect(ticks(s, 3).pendingEvent).not.toBe('power') // komt maar één keer
  })

  it('niet doen: de les zonder schade', () => {
    let s = until(step(initialState(), { type: 'start' }), (x) => x.pendingEvent !== null)
    s = step(step(s, { type: 'choose', event: 'hal', choice: 'skip' }), { type: 'buyCpu' })
    s = step(s, { type: 'tick' })
    expect(s.pendingEvent).toBe('power')
    s = step(s, { type: 'choose', event: 'power', choice: 'honest' })
    expect(s.others).toHaveLength(1)
    expect(s.outcome?.tone).toBe('btc')
  })

  it('de eerste difficulty-aanpassing zet het spel stil met de gemeten bloktijd', () => {
    let s = step(initialState(), { type: 'start' })
    s = { ...s, height: 2015, myCpus: 40, periodStart: s.t - 2016 * 2 }
    s = until(s, (x) => x.lesson !== null, 50)
    expect(s.lesson?.id).toBe('difficulty')
    expect(s.lesson!.avgSeconds).toBeLessThan(TARGET_SECONDS)
    expect(s.lesson!.to).toBeGreaterThan(s.lesson!.from)
    expect(ticks(s, 3).t).toBe(s.t)
    s = step(s, { type: 'dismiss' })
    expect(s.seenLessons).toContain('difficulty')
    expect(s.lesson).toBeNull()
  })

  it('weggeven kan één keer per drie dagen', () => {
    let s = { ...step(initialState(), { type: 'start' }), btc: 500 * SAT }
    s = step(s, { type: 'gift' })
    expect(step(s, { type: 'gift' })).toBe(s)
    expect(nodes(step({ ...s, t: s.giftReadyAt }, { type: 'gift' }))).toBe(3)
  })

  it('werven heeft een wachttijd van een dag', () => {
    let s = step(initialState(), { type: 'start' })
    s = step(s, { type: 'recruit' })
    const again = step(s, { type: 'recruit' })
    expect(again).toBe(s)
  })

  it('doel: 10 computers en minstens de helft van de rekenkracht bij anderen', () => {
    let s = { ...step(initialState(), { type: 'start' }), btc: 1000 * SAT }
    for (let i = 0; i < 9; i++) s = step({ ...s, giftReadyAt: 0 }, { type: 'gift' })
    expect(nodes(s)).toBe(GOAL.nodes)
    expect(goalMet(s)).toBe(true)
  })

  it('het hoofdstuk eindigt met de eerste wisselkoers op 5 oktober 2009', () => {
    let s = step(initialState(), { type: 'start' })
    s = { ...s, speed: 3 }
    for (let i = 0; i < 5000 && !s.ended; i++) {
      s = step(s, { type: 'tick' })
      if (s.pendingEvent) s = step(s, { type: 'choose', event: s.pendingEvent, choice: s.pendingEvent === 'price' ? 'hold' : 'skip' })
      if (s.lesson || s.outcome) s = step(s, { type: 'dismiss' })
    }
    expect(s.ended).toBe(true)
    expect(s.t).toBeGreaterThanOrEqual(T(10, 5))
    expect(s.t).toBeLessThanOrEqual(END_T + 1440)
  })
})
