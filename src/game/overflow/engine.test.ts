import { describe, expect, it } from 'vitest'
import {
  BAD_OUTPUT_SATS,
  DEADLINE,
  INPUT_SATS,
  TESTS,
  accepts,
  addInt64,
  flawOf,
  initialState,
  isBusy,
  step,
  testPasses,
  upgraded,
  verdict,
  type Input,
  type Rule,
  type State,
} from './engine'

const run = (s: State, inputs: Input[]) => inputs.reduce(step, s)
/** Speel tot een moment (in speelminuten) op snelheid 2 */
const until = (s: State, t: number) => {
  s = step(s, { type: 'speed', speed: 2 })
  while (s.t < t && s.status === 'playing') s = step(s, { type: 'tick' })
  return s
}
/** Doe iets zodra je handen vrij zijn */
const act = (s: State, e: Input) => {
  while (isBusy(s) && s.status === 'playing') s = step(step(s, { type: 'speed', speed: 2 }), { type: 'tick' })
  return step(s, e)
}
const rule = (r: Partial<Rule>): Rule => ({ perOutput: 'none', sumMax: false, blacklist: false, ...r })
const start = () => step(initialState(), { type: 'start' })
/** Breng een versie uit met deze regel; getest of niet */
function release(r: Partial<Rule>, tested = true, s = start()) {
  s = step(s, { type: 'rule', rule: r })
  if (tested) {
    s = act(s, { type: 'runTests' })
    s = until(s, s.t + 11)
  }
  s = step(s, { type: 'build' })
  return until(s, s.t + 31)
}

describe('overflow-nacht · de echte fout', () => {
  it('twee outputs uit blok 74.638 lopen in een 64-bits teller over naar −0,00997538 BTC (≈ −0,01)', () => {
    expect(addInt64(BAD_OUTPUT_SATS, BAD_OUTPUT_SATS)).toBe(-997_538n)
    expect(addInt64(BAD_OUTPUT_SATS, BAD_OUTPUT_SATS) <= INPUT_SATS).toBe(true)
  })

  it('zonder nieuwe regel accepteert de node de aanval', () => {
    expect(accepts(rule({}), 'attack')).toBe(true)
  })

  it('alleen de juiste regel slaagt voor alle vier de tests; elke andere heeft zijn eigen fout', () => {
    const all = (r: Rule) => TESTS.every((t) => testPasses(r, t))
    expect(all(rule({ perOutput: 'max' }))).toBe(true)
    expect(all(rule({ perOutput: 'max', sumMax: true }))).toBe(true) // zoals de echte reparatie
    expect(flawOf(rule({ perOutput: 'max' }))).toBe('none')
    expect(flawOf(rule({ sumMax: true }))).toBe('useless') // de som loopt zelf weer over
    expect(flawOf(rule({ blacklist: true }))).toBe('again') // de volgende aanval komt erdoor
    expect(flawOf(rule({ perOutput: '1000' }))).toBe('strict') // gewone grote betalingen sneuvelen
  })
})

describe('overflow-nacht · jouw tijd', () => {
  it('de draad op het forum verschijnt om 18:08, zoals in het echt', () => {
    const s = until(start(), 9)
    expect(s.feed.some((m) => m.ch === 'forum' && /74\.638/.test(m.text))).toBe(true)
  })

  it('opnieuw testen zonder de code te veranderen kost geen tijd', () => {
    let s = until(step(start(), { type: 'runTests' }), 11)
    expect(s.tests).not.toBeNull()
    expect(step(s, { type: 'runTests' })).toBe(s)
    s = step(s, { type: 'rule', rule: { perOutput: 'max' } })
    expect(isBusy(step(s, { type: 'runTests' }))).toBe(true)
  })

  it('je kunt maar één ding tegelijk: wie test, kan niet ook praten', () => {
    let s = step(start(), { type: 'runTests' })
    expect(isBusy(s)).toBe(true)
    const blocked = step(s, { type: 'persuade', who: 'bitwissel', arg: 'stop', via: 'chat' })
    expect(blocked).toBe(s)
    s = until(s, 11)
    expect(isBusy(s)).toBe(false)
    expect(step(s, { type: 'persuade', who: 'bitwissel', arg: 'stop', via: 'chat' }).people.bitwissel.convinced).toBe(true)
  })

  it('bouwen doet je computer: intussen heb je je handen vrij', () => {
    let s = step(start(), { type: 'rule', rule: { perOutput: 'max' } })
    s = step(s, { type: 'build' })
    expect(s.buildReadyAt).toBe(30)
    expect(isBusy(s)).toBe(false)
  })

  it('zonder waarschuwing wordt de exchange om 21:20 opgelicht (wat als)', () => {
    const s = until(start(), 201)
    expect(s.exchangeHit).toBe(true)
    expect(s.feed.find((m) => m.from === 'Bitwissel')?.tag).toBe('whatif')
    const warned = until(step(start(), { type: 'persuade', who: 'bitwissel', arg: 'stop', via: 'chat' }), 201)
    expect(warned.exchangeHit).toBe(false)
  })
})

describe('overflow-nacht · je mag ook het verkeerde uitbrengen', () => {
  it('ongetest uitbrengen is 10 minuten sneller', () => {
    expect(release({ perOutput: 'max' }, false).released).toBeLessThan(release({ perOutput: 'max' }).released!)
  })

  it('een versie die niets tegenhoudt: na 40 minuten merkt iemand het, en je begint opnieuw', () => {
    let s = release({ sumMax: true }, false)
    expect(s.flaw).toBe('useless')
    s = act(s, { type: 'persuade', who: 'vrijgeld', arg: 'principe', via: 'chat' })
    s = until(s, s.released! + 41)
    expect(s.released).toBeNull()
    expect(s.recalls).toEqual(['useless'])
    expect(s.reputation).toBeLessThan(1)
    expect(s.good).toBe(0) // er is nooit een goede keten geweest
    // wie al overtuigd was, installeert de volgende versie vanzelf
    s = release({ sumMax: false, perOutput: 'max' }, true, s)
    expect(s.releases).toBe(2)
    expect(s.people.vrijgeld.installedAt).not.toBeNull()
  })

  it('de noodfix (alleen blok 74.638 verbieden) werkt drie uur, dan komt de aanval terug', () => {
    let s = release({ blacklist: true }, false)
    s = until(s, s.released! + 100)
    expect(s.released).not.toBeNull()
    s = until(s, s.t + 90)
    expect(s.recalls).toEqual(['again'])
    expect(s.feed.some((m) => /weer gebeurd/.test(m.text) && m.tag === 'whatif')).toBe(true)
  })

  it('sjoerd wil tests zien: bij een ongeteste versie heb je geen bewijs', () => {
    let s = release({ perOutput: 'max' }, false)
    s = act(s, { type: 'persuade', who: 'sjoerd', arg: 'bewijs', via: 'chat' })
    expect(s.people.sjoerd.convinced).toBe(false)
    s = release({ perOutput: 'max' })
    s = act(s, { type: 'persuade', who: 'sjoerd', arg: 'bewijs', via: 'chat' })
    expect(s.people.sjoerd.convinced).toBe(true)
  })
})

describe('overflow-nacht · snelle wegen hebben een prijs', () => {
  it('koelkast slaapt: je mail leest hij pas om 07:00', () => {
    let s = release({ perOutput: 'max' })
    s = act(s, { type: 'persuade', who: 'koelkast', arg: 'winst', via: 'mail' })
    expect(s.people.koelkast.pendingMail).not.toBeNull()
    s = until(s, 13 * 60 + 1)
    expect(s.people.koelkast.convinced).toBe(true)
  })

  it('wakker bellen en betalen werkt meteen, maar het komt uit en kost vertrouwen', () => {
    let s = release({ perOutput: 'max' })
    s = act(s, { type: 'call' })
    expect(s.people.koelkast.woken).toBe(true)
    // praten helpt nu niet meer
    s = act(s, { type: 'persuade', who: 'koelkast', arg: 'winst', via: 'chat' })
    expect(s.people.koelkast.convinced).toBe(false)
    s = act(s, { type: 'pay' })
    expect(s.people.koelkast.convinced).toBe(true)
    const before = s.reputation
    s = until(s, s.paid! + 46)
    expect(s.reputation).toBeLessThan(before)
    expect(upgraded(s)).toBeGreaterThanOrEqual(0.22)
  })

  it('bluffen tegen teun werkt, maar komt na een uur uit als het dan nog niet waar is', () => {
    let s = release({ perOutput: 'max' })
    s = act(s, { type: 'persuade', who: 'teun', arg: 'zeker', via: 'chat' })
    expect(s.people.teun.convinced).toBe(true)
    expect(s.bluff).not.toBeNull()
    s = until(s, s.t + 61)
    expect(s.bluffed).toBe('caught')
    expect(s.people.teun.lost).toBe(true)
    expect(s.people.teun.installedAt).toBeNull()
  })

  it('zeggen dat iedereen over is terwijl het klopt, is geen bluf', () => {
    let s = release({ perOutput: 'max' })
    s = { ...s, loose: 1 } // 49% los + de rest
    s = act(s, { type: 'persuade', who: 'sjoerd', arg: 'bewijs', via: 'chat' })
    s = until(s, s.t + 21)
    expect(upgraded(s)).toBeGreaterThan(0.5)
    s = act(s, { type: 'persuade', who: 'teun', arg: 'zeker', via: 'chat' })
    expect(s.bluff).toBeNull()
    expect(s.people.teun.convinced).toBe(true)
  })
})

describe('overflow-nacht · afloop', () => {
  /** De nette weg: testen, iedereen het juiste argument, forum en mailinglijst */
  function clean() {
    let s = act(start(), { type: 'persuade', who: 'bitwissel', arg: 'stop', via: 'chat' })
    s = release({ perOutput: 'max' }, true, s)
    for (const [who, arg] of [
      ['sjoerd', 'bewijs'],
      ['vrijgeld', 'principe'],
    ] as const)
      s = act(s, { type: 'persuade', who, arg, via: 'chat' })
    s = act(s, { type: 'persuade', who: 'koelkast', arg: 'winst', via: 'mail' })
    s = act(s, { type: 'forum', args: ['bewijs', 'winst'] })
    return act(s, { type: 'list' })
  }

  it('de nette weg wint, zonder kosten, maar duurt het langst', () => {
    const s = until(clean(), DEADLINE)
    expect(s.status).toBe('won')
    expect(verdict(s)).toEqual({ title: 'Gered. Niemand heeft het bevolen.', tone: 'btc', costs: [] })
  })

  it('betalen wint uren eerder, met een andere afloop', () => {
    const slow = until(clean(), DEADLINE)
    let s = clean()
    s = act(s, { type: 'call' })
    s = act(s, { type: 'pay' })
    s = until(s, DEADLINE)
    expect(s.status).toBe('won')
    expect(s.wonAt!).toBeLessThan(slow.wonAt! - 120)
    expect(verdict(s).title).toMatch(/betaald/)
    expect(s.reputation).toBeLessThan(slow.reputation)
  })

  it('wie niets doet, verliest: de foute keten blijft de langste', () => {
    const s = until(start(), DEADLINE + 1)
    expect(s.status).toBe('lost')
    expect(verdict(s).tone).toBe('fault')
    expect(s.feed.at(-1)?.tag).toBe('whatif')
  })

  it('ticks zonder start doen niets', () => {
    expect(run(initialState(), [{ type: 'tick' }, { type: 'tick' }]).t).toBe(0)
  })
})
