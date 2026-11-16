import { describe, expect, it } from 'vitest'
import {
  BAD_OUTPUT_SATS,
  DEADLINE,
  INPUT_SATS,
  TESTS,
  accepts,
  addInt64,
  initialState,
  step,
  testPasses,
  upgraded,
  type Input,
  type Rule,
  type State,
} from './engine'

const run = (s: State, inputs: Input[]) => inputs.reduce(step, s)
const ticks = (s: State, n: number) => {
  for (let i = 0; i < n && s.status === 'playing'; i++) s = step(s, { type: 'tick' })
  return s
}
/** Speel tot een moment (in speelminuten) op snelheid 2 */
const until = (s: State, t: number) => {
  s = step(s, { type: 'speed', speed: 2 })
  while (s.t < t && s.status === 'playing') s = step(s, { type: 'tick' })
  return s
}
const rule = (r: Partial<Rule>): Rule => ({ perOutput: 'none', sumMax: false, blacklist: false, ...r })

describe('overflow-nacht · de echte fout', () => {
  it('twee outputs uit blok 74.638 lopen in een 64-bits teller over naar −0,00997538 BTC (≈ −0,01)', () => {
    expect(addInt64(BAD_OUTPUT_SATS, BAD_OUTPUT_SATS)).toBe(-997_538n)
    expect(addInt64(BAD_OUTPUT_SATS, BAD_OUTPUT_SATS) <= INPUT_SATS).toBe(true)
  })

  it('zonder nieuwe regel accepteert de node de aanval', () => {
    expect(accepts(rule({}), 'attack')).toBe(true)
  })

  it('alleen de juiste regel slaagt voor alle vier de tests', () => {
    const all = (r: Rule) => TESTS.every((t) => testPasses(r, t))
    expect(all(rule({ perOutput: 'max' }))).toBe(true)
    expect(all(rule({ perOutput: 'max', sumMax: true }))).toBe(true) // zoals de echte reparatie
    expect(all(rule({ sumMax: true }))).toBe(false) // de som loopt zelf weer over
    expect(all(rule({ blacklist: true }))).toBe(false) // de volgende aanval komt erdoor
    expect(all(rule({ perOutput: '1000' }))).toBe(false) // gewone grote betalingen sneuvelen
  })
})

describe('overflow-nacht · het verloop', () => {
  const start = () => step(initialState(), { type: 'start' })

  it('de draad op het forum verschijnt om 18:08, zoals in het echt', () => {
    const s = until(start(), 9)
    expect(s.feed.some((m) => m.ch === 'forum' && /74\.638/.test(m.text))).toBe(true)
  })

  it('bouwen kan pas als alle tests slagen, en kost tijd', () => {
    let s = run(start(), [{ type: 'rule', rule: { sumMax: true } }, { type: 'runTests' }])
    s = until(s, 11)
    expect(s.tests?.results.every(Boolean)).toBe(false)
    expect(step(s, { type: 'build' }).buildReadyAt).toBeNull()
    s = run(s, [{ type: 'rule', rule: { perOutput: 'max' } }, { type: 'runTests' }])
    s = until(s, 22)
    s = step(s, { type: 'build' })
    expect(s.buildReadyAt).not.toBeNull()
    s = until(s, 53)
    expect(s.released).not.toBeNull()
  })

  it('overtuigen: het verkeerde argument geeft een hint, het juiste zet rekenkracht over', () => {
    let s = released()
    s = step(s, { type: 'persuade', who: 'vrijgeld', arg: 'winst', via: 'chat' })
    expect(s.people.vrijgeld.convinced).toBe(false)
    expect(s.feed.at(-1)?.text).toMatch(/belofte/)
    s = until(s, s.t + 31)
    s = step(s, { type: 'persuade', who: 'vrijgeld', arg: 'principe', via: 'chat' })
    expect(s.people.vrijgeld.convinced).toBe(true)
    expect(upgraded(s)).toBe(0)
    s = until(s, s.t + 21)
    expect(upgraded(s)).toBeCloseTo(0.09, 5)
  })

  it('wie slaapt, leest je mail pas als hij wakker is', () => {
    let s = released()
    expect(step(s, { type: 'persuade', who: 'koelkast', arg: 'winst', via: 'chat' })).toBe(s)
    s = step(s, { type: 'persuade', who: 'koelkast', arg: 'winst', via: 'mail' })
    expect(s.people.koelkast.pendingMail).not.toBeNull()
    s = until(s, 13 * 60 + 1)
    expect(s.people.koelkast.convinced).toBe(true)
  })

  it('liegen dat iedereen al over is, kost vertrouwen', () => {
    let s = released()
    s = step(s, { type: 'persuade', who: 'teun', arg: 'zeker', via: 'chat' })
    expect(s.people.teun.convinced).toBe(false)
    expect(s.people.teun.distrust).toBe(true)
    expect(s.reputation).toBeLessThan(1)
  })

  it('zonder waarschuwing wordt de exchange om 21:20 opgelicht (wat als)', () => {
    const s = until(start(), 201)
    expect(s.exchangeHit).toBe(true)
    expect(s.feed.find((m) => m.from === 'Bitwissel')?.tag).toBe('whatif')
    const warned = until(step(start(), { type: 'persuade', who: 'bitwissel', arg: 'stop', via: 'chat' }), 201)
    expect(warned.exchangeHit).toBe(false)
  })

  it('met alle middelen haalt de goede keten de foute in', () => {
    let s = released()
    for (const [who, arg] of [
      ['vrijgeld', 'principe'],
      ['sjoerd', 'bewijs'],
    ] as const)
      s = step(s, { type: 'persuade', who, arg, via: 'chat' })
    s = run(s, [{ type: 'persuade', who: 'koelkast', arg: 'winst', via: 'mail' }, { type: 'forum', args: ['bewijs', 'winst'] }, { type: 'alarm' }])
    s = until(s, DEADLINE)
    expect(s.status).toBe('won')
    expect(Math.floor(s.good)).toBeGreaterThan(Math.floor(s.bad))
  })

  it('wie niets doet, verliest: de foute keten blijft de langste', () => {
    const s = until(start(), DEADLINE + 1)
    expect(s.status).toBe('lost')
    expect(s.feed.at(-1)?.tag).toBe('whatif')
  })

  function released() {
    let s = run(start(), [{ type: 'rule', rule: { perOutput: 'max' } }, { type: 'runTests' }])
    s = until(s, 11)
    s = step(s, { type: 'build' })
    return until(s, 42)
  }

  it('de tests draaien kost tijd, en ticks zonder start doen niets', () => {
    const s = initialState()
    expect(ticks(s, 10).t).toBe(0)
  })
})
