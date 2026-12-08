/**
 * Proef: de overflow-nacht (15 augustus 2010). Jij bent Satoshi, achter je computer.
 * Puur en deterministisch: zelfde invoer, zelfde nacht. Tijd in minuten sinds 18:00 UTC.
 *
 * Ontwerpregel (versie 2): geen keuze heeft één goed antwoord. Alles wat je doet kost jouw tijd,
 * je mag ook het verkeerde uitbrengen, en snelle wegen (betalen, bluffen, niet testen) hebben een prijs.
 *
 * Echt gebeurd (bronnen in docs/PROEF-OVERFLOW.md):
 * - blok 74.638 bevatte een transactie met twee outputs van 92.233.720.368,54277039 BTC;
 * - de optelling liep over naar −0,00997538 BTC (afgerond −0,01), dus de controle slaagde;
 * - 18:08 UTC: draad "Strange block 74638"; 20:59 eerste versie van de reparatie; 21:35 in de code;
 * - de goede keten haalde de foute in bij blok 74.691;
 * - er bestond die nacht geen alarmsysteem: dat kwam pas in 0.3.11 (27 augustus 2010).
 * Verzonnen (spelregels): de personages, hun aandelen en motieven, de snelheden, de gevolgen van jouw keuzes.
 */

export const SAT = 100_000_000
/** Eén output uit blok 74.638, in satoshis (net onder 2^63) */
export const BAD_OUTPUT_SATS = 9_223_372_036_854_277_039n
export const INPUT_SATS = 50_000_000n
export const MAX_MONEY_SATS = 21_000_000n * 100_000_000n
const INT64_MAX = 9_223_372_036_854_775_807n
const TWO64 = 18_446_744_073_709_551_616n

/** Optellen zoals een 64-bits teller met teken: boven INT64_MAX loopt hij rond naar negatief */
export function addInt64(a: bigint, b: bigint): bigint {
  let r = a + b
  if (r > INT64_MAX) r -= TWO64
  if (r < -INT64_MAX - 1n) r += TWO64
  return r
}

export const BAD_BLOCK = 74_638
export const REAL = {
  threadAt: 8, // 18:08
  draftAt: 179, // 20:59
  commitAt: 215, // 21:35
  overtakeBlock: 74_691,
}
/** Na zoveel minuten is het te laat: de foute keten blijft de langste (wat als) */
export const DEADLINE = 30 * 60
export const SPEEDS = [0, 0.2, 0.8] as const // speelminuten per tik van 100 ms

/** Wat jouw tijd kost (minuten). Je kunt maar één ding tegelijk. */
export const COST = { sum: 5, tests: 10, chat: 10, mail: 5, forum: 15, list: 10, call: 5, pay: 5 } as const
/** Bouwen doet je computer: daar hoef je niet bij te blijven */
export const BUILD_MIN = 30
export const INSTALL_MIN = 20
/** Zo lang duurt het voor een bluf uitkomt (als hij dan nog niet waar is) */
export const BLUFF_CHECK = 60
/** Wat koelkast vraagt voor zijn gemiste blokken */
export const PAY_BTC = 600

export type Window = 'node' | 'forum' | 'chat' | 'mail' | 'code' | 'people'
export type Channel = 'forum' | 'chat' | 'mail' | 'node'

export interface Msg {
  id: number
  t: number
  ch: Channel
  from: string
  text: string
  /** Loopt door jouw keuzes anders dan in het echt */
  tag?: 'whatif'
  tone?: 'btc' | 'fault'
  /** Telt niet mee als ongelezen (bijv. elk nieuw blok in je node) */
  quiet?: boolean
}

export type Arg = 'winst' | 'principe' | 'bewijs' | 'zeker' | 'stop'
export const ARGS: Record<Arg, { label: string; line: string }> = {
  winst: { label: 'Je verliest je beloning', line: 'Blokken op de foute keten verdwijnen straks, en jouw beloning met ze. Mine op de goede.' },
  principe: { label: '21 miljoen is de belofte', line: 'Niemand mag geld uit het niets maken. Als dit blijft staan, is Bitcoin niets meer waard.' },
  bewijs: { label: 'Kijk zelf: transactie en tests', line: 'Hier is de transactie, de nieuwe regel en de tests die hij doorstaat. Controleer het zelf.' },
  zeker: { label: 'Bijna iedereen is al over', line: 'Het meeste van het netwerk draait de reparatie al. Je loopt geen risico.' },
  stop: { label: 'Stop de stortingen', line: 'Neem tot de keten hersteld is geen stortingen aan. Er gaan nepmunten rond.' },
}

export interface Person {
  id: 'koelkast' | 'vrijgeld' | 'sjoerd' | 'teun' | 'bitwissel'
  name: string
  /** Aandeel in de rekenkracht (exchange: 0) */
  share: number
  wants: Arg
  /** Wat hij laat merken als je het verkeerde argument kiest */
  hint: string
  /** Wanneer hij online komt (minuten); null = de hele avond */
  wakesAt: number | null
  about: string
}
export const PEOPLE: Person[] = [
  { id: 'koelkast', name: 'koelkast', share: 0.22, wants: 'winst', hint: 'Ik mine voor de centen. Wat kost het me?', wakesAt: 13 * 60, about: 'Grootste GPU-boer. Slaapt (Europa).' },
  { id: 'sjoerd', name: 'sjoerd_mint', share: 0.12, wants: 'bewijs', hint: 'Mooie woorden. Laat me de code zien.', wakesAt: null, about: 'Draait een rij CPU’s. Gelooft niets op gezag.' },
  { id: 'vrijgeld', name: 'vrijgeld', share: 0.09, wants: 'principe', hint: 'Geld? Het gaat hier om de belofte.', wakesAt: null, about: 'Idealist van het eerste uur.' },
  { id: 'teun', name: 'teun64', share: 0.08, wants: 'zeker', hint: 'Ik wacht tot de rest over is.', wakesAt: null, about: 'Voorzichtig. Doet wat de meerderheid doet.' },
  { id: 'bitwissel', name: 'Bitwissel', share: 0, wants: 'stop', hint: 'We draaien gewoon door, toch?', wakesAt: null, about: 'Kleine exchange: dollars tegen BTC.' },
]
/** Wat overblijft: honderden losse miners, alleen te bereiken via het forum en de mailinglijst */
export const LOOSE_SHARE = 1 - PEOPLE.reduce((a, p) => a + p.share, 0)

/** De regels die je in CheckTransaction kunt zetten */
export interface Rule {
  perOutput: 'none' | '1000' | 'max'
  /** Som van alle outputs ≤ 21 miljoen, gecontroleerd na het optellen */
  sumMax: boolean
  blacklist: boolean
}
export interface TestCase {
  id: string
  label: string
  shouldPass: boolean
}
export const TESTS: TestCase[] = [
  { id: 'attack', label: 'de transactie uit blok 74.638', shouldPass: false },
  { id: 'again', label: 'dezelfde truc in een volgend blok', shouldPass: false },
  { id: 'normal', label: 'een gewone betaling van 50 BTC', shouldPass: true },
  { id: 'large', label: 'een grote betaling van 10.000 BTC', shouldPass: true },
]

/** Wordt deze transactie door de regel geaccepteerd? Rekent zoals de node: met een 64-bits teller. */
export function accepts(rule: Rule, test: TestCase['id']): boolean {
  const outs =
    test === 'attack' || test === 'again' ? [BAD_OUTPUT_SATS, BAD_OUTPUT_SATS] : test === 'large' ? [10_000n * 100_000_000n] : [50n * 100_000_000n]
  const input = test === 'attack' || test === 'again' ? INPUT_SATS : outs[0]
  if (rule.blacklist && test === 'attack') return false
  let sum = 0n
  for (const v of outs) {
    if (v < 0n) return false
    if (rule.perOutput === '1000' && v > 1000n * 100_000_000n) return false
    if (rule.perOutput === 'max' && v > MAX_MONEY_SATS) return false
    sum = addInt64(sum, v)
  }
  // de som pas na het optellen controleren: dan is hij al overgelopen
  if (rule.sumMax && sum > MAX_MONEY_SATS) return false
  return sum <= input
}
export const testPasses = (rule: Rule, t: TestCase) => accepts(rule, t.id) === t.shouldPass

/**
 * Wat er mis is met een versie die je uitbrengt. Je mág hem uitbrengen: de wereld laat het je merken.
 * - useless: de aanval komt er nog door, de versie verandert niets;
 * - again:   alleen blok 74.638 is verboden, de volgende aanval komt erdoor;
 * - strict:  gewone grote betalingen worden geweigerd.
 */
export type Flaw = 'none' | 'useless' | 'again' | 'strict'
export function flawOf(rule: Rule): Flaw {
  if (accepts(rule, 'attack')) return 'useless'
  if (accepts(rule, 'again')) return 'again'
  if (!accepts(rule, 'large') || !accepts(rule, 'normal')) return 'strict'
  return 'none'
}
/** Na zoveel minuten komt een fout in je versie uit */
const FLAW_AFTER: Record<Exclude<Flaw, 'none'>, number> = { useless: 40, strict: 90, again: 180 }
export const ruleIsEmpty = (r: Rule) => r.perOutput === 'none' && !r.sumMax && !r.blacklist

export interface PersonState {
  convinced: boolean
  /** Vanaf wanneer zijn rekenkracht op de reparatie draait */
  installedAt: number | null
  cooldownUntil: number
  /** Een mail die hij leest zodra hij wakker is */
  pendingMail: { arg: Arg; sentAt: number } | null
  /** Wil niets meer van je weten */
  lost: boolean
  /** Wakker gebeld */
  woken: boolean
}

export interface State {
  t: number
  speed: 0 | 1 | 2
  started: boolean
  status: 'playing' | 'won' | 'lost'
  window: Window
  opened: { block: boolean; tx: boolean; sum: boolean }
  /** Waar je mee bezig bent: tot dan kun je niets anders beginnen */
  busy: { until: number; label: string } | null
  rule: Rule
  tests: { at: number; results: boolean[] } | null
  testsRunning: number | null
  buildReadyAt: number | null
  /** Regel waarmee de lopende build of versie is gemaakt */
  builtRule: Rule | null
  released: number | null
  /** Hoeveel versies je al hebt uitgebracht (0.3.10, 0.3.10.1, …) */
  releases: number
  flaw: Flaw | null
  flawAt: number | null
  recalls: Exclude<Flaw, 'none'>[]
  /** Bouwde je (de laatste keer) zonder dat alle tests slaagden? */
  shippedUntested: boolean
  forumPost: { args: Arg[]; at: number } | null
  listAt: number | null
  /** Een bluf ("bijna iedereen is al over") die nog kan uitkomen */
  bluff: { at: number; where: 'teun' | 'forum' } | null
  bluffed: 'no' | 'unnoticed' | 'caught'
  paid: number | null
  people: Record<Person['id'], PersonState>
  /** Deel van de losse miners dat de reparatie draait (0..1) */
  loose: number
  /** Blokken op de foute keten sinds 74.637 (incl. 74.638) en op de goede */
  bad: number
  good: number
  wonAt: number | null
  exchangeHit: boolean
  /** Vertrouwen in jou (0,2..1) */
  reputation: number
  feed: Msg[]
  unread: Record<Channel, number>
  fired: string[]
  nextId: number
}

const freshPerson = (): PersonState => ({ convinced: false, installedAt: null, cooldownUntil: 0, pendingMail: null, lost: false, woken: false })

export function initialState(): State {
  const s: State = {
    t: 0,
    speed: 1,
    started: false,
    status: 'playing',
    window: 'chat',
    opened: { block: false, tx: false, sum: false },
    busy: null,
    rule: { perOutput: 'none', sumMax: false, blacklist: false },
    tests: null,
    testsRunning: null,
    buildReadyAt: null,
    builtRule: null,
    released: null,
    releases: 0,
    flaw: null,
    flawAt: null,
    recalls: [],
    shippedUntested: false,
    forumPost: null,
    listAt: null,
    bluff: null,
    bluffed: 'no',
    paid: null,
    people: { koelkast: freshPerson(), sjoerd: freshPerson(), vrijgeld: freshPerson(), teun: freshPerson(), bitwissel: freshPerson() },
    loose: 0,
    bad: 1,
    good: 0,
    wonAt: null,
    exchangeHit: false,
    reputation: 1,
    feed: [],
    unread: { forum: 0, chat: 0, mail: 0, node: 0 },
    fired: [],
    nextId: 1,
  }
  // wat er al op je scherm staat als je gaat zitten
  let n = post(s, 'node', 'node', `blok ${(BAD_BLOCK - 1).toLocaleString('nl-NL')} geaccepteerd`)
  n = post(n, 'node', 'node', `blok ${BAD_BLOCK.toLocaleString('nl-NL')} geaccepteerd · 3 transacties`)
  n = post(n, 'chat', 'vrijgeld', 'avond allemaal. rustige zondag')
  n = post(n, 'chat', 'teun64', 'difficulty gaat zo weer omhoog denk ik')
  return { ...n, unread: { forum: 0, chat: 0, mail: 0, node: 0 } }
}

function post(s: State, ch: Channel, from: string, text: string, extra: Partial<Msg> = {}): State {
  const msg: Msg = { id: s.nextId, t: s.t, ch, from, text, ...extra }
  const unread = { ...s.unread }
  const visible = (s.window === 'chat' && ch === 'chat') || s.window === ch
  if (!visible && from !== 'jij' && !extra.quiet) unread[ch] += 1
  return { ...s, feed: [...s.feed, msg], unread, nextId: s.nextId + 1 }
}

const trust = (s: State, delta: number): State => ({ ...s, reputation: Math.min(1, Math.max(0.2, s.reputation + delta)) })

/** Naam van de versie die je nu hebt of gaat bouwen: 0.3.10, daarna 0.3.10.1, … */
export const versionName = (n: number) => (n <= 1 ? '0.3.10' : `0.3.10.${n - 1}`)
export const currentVersion = (s: State) => versionName(s.released !== null ? s.releases : s.releases + 1)
/** De versie die nu gebouwd wordt of als volgende komt */
export const nextVersion = (s: State) => versionName(s.releases + 1)

/** Rekenkracht die jouw versie draait (0..1) */
export function upgraded(s: State): number {
  if (s.released === null) return 0
  let u = LOOSE_SHARE * s.loose
  for (const p of PEOPLE) {
    const ps = s.people[p.id]
    if (ps.installedAt !== null && s.t >= ps.installedAt) u += p.share
  }
  return Math.min(1, u)
}
/** Rekenkracht die echt op een andere keten mint: een versie die niets tegenhoudt, bouwt gewoon door op de foute */
const effective = (s: State) => (s.flaw === 'useless' ? 0 : upgraded(s))

export const testsGreen = (s: State) => !!s.tests && s.tests.results.every(Boolean)
export const isAwake = (p: Person, s: State) => p.wakesAt === null || s.t >= p.wakesAt || s.people[p.id].woken
export const isBusy = (s: State) => s.busy !== null && s.t < s.busy.until

export type Input =
  | { type: 'start' }
  | { type: 'tick' }
  | { type: 'speed'; speed: 0 | 1 | 2 }
  | { type: 'open'; window: Window }
  | { type: 'inspect'; what: 'block' | 'tx' | 'sum' }
  | { type: 'rule'; rule: Partial<Rule> }
  | { type: 'runTests' }
  | { type: 'build' }
  | { type: 'persuade'; who: Person['id']; arg: Arg; via: 'chat' | 'mail' }
  | { type: 'call' }
  | { type: 'pay' }
  | { type: 'forum'; args: Arg[] }
  | { type: 'list' }

const occupy = (s: State, minutes: number, label: string): State => ({ ...s, busy: { until: s.t + minutes, label } })

export function step(s: State, e: Input): State {
  if (s.status !== 'playing' && e.type !== 'open') return s
  switch (e.type) {
    case 'start':
      return { ...s, started: true }
    case 'speed':
      return { ...s, speed: e.speed }
    case 'open': {
      const unread = { ...s.unread }
      if (e.window === 'forum' || e.window === 'chat' || e.window === 'mail' || e.window === 'node') unread[e.window] = 0
      return { ...s, window: e.window, unread }
    }
    case 'tick':
      return tick(s)
    case 'rule':
      // sleutelen aan de regel mag altijd; de lopende build verandert er niet door
      return { ...s, rule: { ...s.rule, ...e.rule }, tests: null }
    case 'inspect': {
      if (s.opened[e.what]) return s
      if (e.what !== 'sum') return { ...s, opened: { ...s.opened, [e.what]: true } }
      if (isBusy(s)) return s
      const n = occupy({ ...s, opened: { ...s.opened, sum: true } }, COST.sum, 'narekenen')
      return post(n, 'node', 'node', 'controle: som outputs = −0,00997538 BTC ≤ 0,5 BTC input → geldig (overloop!)', { tone: 'fault' })
    }
    case 'build': {
      // je mag alles bouwen, ook ongetest. Alleen een lege regel is geen nieuwe versie.
      if (ruleIsEmpty(s.rule) || s.buildReadyAt !== null) return s
      const n: State = { ...s, buildReadyAt: s.t + BUILD_MIN, builtRule: s.rule, shippedUntested: !testsGreen(s) }
      return post(n, 'node', 'jij', `make bitcoin-${versionName(s.releases + 1)} …`)
    }
  }
  // alles hieronder kost jouw tijd: één ding tegelijk
  if (isBusy(s)) return s
  switch (e.type) {
    case 'runTests':
      // de regel is niet veranderd sinds de vorige test: dezelfde uitslag, dus geen tijd rekenen
      if (s.testsRunning !== null || s.tests !== null) return s
      return occupy({ ...s, testsRunning: s.t + COST.tests }, COST.tests, 'tests draaien')
    case 'persuade':
      return persuade(s, e.who, e.arg, e.via)
    case 'call': {
      // koelkast wakker bellen: hij is er nu, maar niet blij
      const ps = s.people.koelkast
      if (ps.woken || ps.convinced || isAwake(PEOPLE[0], s)) return s
      let n = occupy({ ...s, people: { ...s.people, koelkast: { ...ps, woken: true, pendingMail: null } } }, COST.call, 'bellen met koelkast')
      n = post(n, 'chat', 'koelkast', `het is midden in de nacht. als ik nu al mijn rigs moet omzetten, wil ik mijn gemiste blokken vergoed zien: ${PAY_BTC} BTC`, { tag: 'whatif' })
      return n
    }
    case 'pay': {
      const ps = s.people.koelkast
      if (!ps.woken || ps.convinced || s.released === null) return s
      let n = occupy({ ...s, paid: s.t, people: { ...s.people, koelkast: { ...ps, convinced: true, installedAt: s.t + INSTALL_MIN } } }, COST.pay, 'betaling versturen')
      n = post(n, 'chat', 'jij', `koelkast: ${PAY_BTC} BTC, uit mijn eigen munten. Zet je rigs om.`)
      return post(n, 'chat', 'koelkast', `ontvangen. ik installeer ${currentVersion(s)}`, { tone: 'btc', tag: 'whatif' })
    }
    case 'forum': {
      if (s.released === null || s.forumPost || e.args.length === 0) return s
      const args = e.args.slice(0, 2)
      let n = occupy({ ...s, forumPost: { args, at: s.t } }, COST.forum, 'forumbericht schrijven')
      n = post(n, 'forum', 'satoshi', `Dringend: upgrade naar ${currentVersion(s)}. ${args.map((a) => ARGS[a].line).join(' ')}`)
      if (args.includes('zeker') && upgraded(s) < 0.5 && !n.bluff && n.bluffed !== 'caught') n = { ...n, bluff: { at: s.t, where: 'forum' } }
      return n
    }
    case 'list': {
      if (s.released === null || s.listAt !== null) return s
      const n = occupy({ ...s, listAt: s.t }, COST.list, 'mailinglijst schrijven')
      return post(n, 'mail', 'jij', `aan bitcoin-list: *** WAARSCHUWING *** upgrade naar ${currentVersion(s)}. Genereer niet op oudere versies.`)
    }
  }
  return s
}

function persuade(s: State, who: Person['id'], arg: Arg, via: 'chat' | 'mail'): State {
  const p = PEOPLE.find((x) => x.id === who)!
  const ps = s.people[who]
  if (ps.convinced || ps.lost || s.t < ps.cooldownUntil || ps.pendingMail) return s
  if (who !== 'bitwissel' && s.released === null) return s
  const awake = isAwake(p, s)
  if (via === 'chat' && !awake) return s
  const ch: Channel = via === 'chat' ? 'chat' : 'mail'
  let n = occupy(s, via === 'chat' ? COST.chat : COST.mail, via === 'chat' ? `praten met ${p.name}` : `mail aan ${p.name}`)
  n = post(n, ch, 'jij', `${via === 'chat' ? `${p.name}: ` : ''}${ARGS[arg].line}`)
  if (via === 'mail' && !awake) return { ...n, people: { ...n.people, [who]: { ...ps, pendingMail: { arg, sentAt: s.t } } } }
  return answer(n, who, arg, ch)
}

/** Het antwoord van een personage */
function answer(s: State, who: Person['id'], arg: Arg, ch: Channel): State {
  const p = PEOPLE.find((x) => x.id === who)!
  const ps = s.people[who]
  const set = (n: State, patch: Partial<PersonState>): State => ({ ...n, people: { ...n.people, [who]: { ...n.people[who], pendingMail: null, ...patch } } })
  const yes = (n: State, text: string) => post(set(n, { convinced: true, installedAt: n.released !== null ? n.t + INSTALL_MIN : null }), ch, p.name, text, { tone: 'btc' })

  // wie wakker gebeld is, wil alleen nog geld zien
  if (who === 'koelkast' && ps.woken) return post(set(s, { cooldownUntil: s.t + 20 }), ch, p.name, 'praatjes vullen geen gaatjes. vergoeden, of ik ga weer slapen')
  if (who === 'bitwissel') {
    if (arg !== 'stop') return post(set(s, { cooldownUntil: s.t + 20 }), ch, p.name, p.hint)
    return post(set(s, { convinced: true }), ch, p.name, 'Goed dat je het zegt. Stortingen staan stil tot het voorbij is.', { tone: 'btc' })
  }
  // bluffen werkt bij teun: hij kan het niet snel nagaan. Maar het kan uitkomen.
  if (who === 'teun' && arg === 'zeker') {
    let n = yes(s, `als de rest al over is, ga ik mee. ik installeer ${currentVersion(s)}`)
    if (upgraded(s) < 0.5 && s.bluffed !== 'caught') n = { ...n, bluff: n.bluff ?? { at: s.t, where: 'teun' } }
    return n
  }
  // bewijs = geslaagde tests van precies de regel die online staat
  const proven = testsGreen(s) && JSON.stringify(s.rule) === JSON.stringify(s.builtRule)
  if (arg === 'bewijs' && who === 'sjoerd' && !proven)
    return post(set(s, { cooldownUntil: s.t + 30 }), ch, p.name, 'Welke tests? Ik zie geen geslaagde tests bij deze versie.')
  if (arg !== p.wants) return post(set(s, { cooldownUntil: s.t + 30 }), ch, p.name, p.hint)
  return yes(s, `Oké, overtuigd. Ik installeer ${currentVersion(s)}.`)
}

/** De wereld zonder jou: berichten die komen hoe dan ook, of als iets nog niet gedaan is */
const SCRIPT: { id: string; at: number; ch: Channel; from: string; text: string; when?: (s: State) => boolean; tag?: 'whatif'; tone?: 'fault' }[] = [
  { id: 'thread', at: REAL.threadAt, ch: 'forum', from: 'kweekvijver', text: 'Vreemd blok 74.638? Twee outputs van 92.233.720.368,54 BTC. Kan dat wel?' },
  { id: 'ping', at: 12, ch: 'chat', from: 'sjoerd_mint', text: 'satoshi, kijk je even naar 74.638? daar klopt iets niet' },
  { id: 'panic', at: 35, ch: 'forum', from: 'gpu_gerrit', text: 'Mijn node zegt dat er nu 184 miljard BTC bestaat. Is Bitcoin kapot?' },
  { id: 'koersvraag', at: 60, ch: 'chat', from: 'vrijgeld', text: 'als dit blijft staan kunnen we het hele project wel opdoeken', when: (s) => s.released === null },
  { id: 'wachten', at: 150, ch: 'forum', from: 'kweekvijver', text: 'Nog niets van satoshi? Moeten we stoppen met minen?', when: (s) => s.buildReadyAt === null && s.releases === 0 },
  {
    id: 'exchange',
    at: 200,
    ch: 'mail',
    from: 'Bitwissel',
    text: 'Iemand heeft zojuist 50.000 BTC uit blok 74.638 bij ons verkocht. We hebben dollars uitbetaald voordat we het zagen.',
    when: (s) => !s.people.bitwissel.convinced,
    tag: 'whatif',
    tone: 'fault',
  },
  { id: 'nacht', at: 9 * 60, ch: 'chat', from: 'gpu_gerrit', text: 'drie uur ’s nachts en ik zit nog naar die twee ketens te staren' },
  { id: 'koelkastwakker', at: 13 * 60, ch: 'chat', from: 'koelkast', text: 'morgen. wat heb ik gemist? mijn rigs draaien gewoon door', when: (s) => !s.people.koelkast.woken && !s.people.koelkast.pendingMail },
]

/** Reacties op hoe het loopt: de wereld kijkt mee */
const REACT: { id: string; ch: Channel; from: string; text: (s: State) => string; when: (s: State) => boolean; tone?: 'btc' | 'fault'; tag?: 'whatif'; trust?: number }[] = [
  { id: 'forumbedankt', ch: 'forum', from: 'kweekvijver', text: (s) => `Geüpgraded naar ${currentVersion(s)}. Bedankt voor de snelle reparatie.`, when: (s) => !!s.forumPost && s.t >= s.forumPost.at + 20 && s.released !== null },
  {
    id: 'forumtwijfel',
    ch: 'forum',
    from: 'gpu_gerrit',
    text: () => 'Waarom zou ik dit zomaar installeren? Laat eerst zien wat er verandert.',
    when: (s) => !!s.forumPost && !s.forumPost.args.includes('bewijs') && s.t >= s.forumPost.at + 30,
  },
  { id: 'kwart', ch: 'chat', from: 'sjoerd_mint', text: (s) => `de goede keten groeit: ${Math.floor(s.good)} ${Math.floor(s.good) === 1 ? 'blok' : 'blokken'}. nog niet genoeg`, when: (s) => effective(s) >= 0.25 && s.good >= 1 },
  { id: 'helft', ch: 'chat', from: 'vrijgeld', text: () => 'meer dan de helft draait de reparatie! nu is het een kwestie van tijd', when: (s) => effective(s) > 0.5, tone: 'btc' },
  { id: 'bijna', ch: 'forum', from: 'kweekvijver', text: (s) => `Nog maar ${Math.floor(s.bad) - Math.floor(s.good)} blokken achter. Blijf minen op de nieuwe versie!`, when: (s) => s.good >= 3 && s.bad - s.good <= 5 },
  {
    id: 'achter',
    ch: 'chat',
    from: 'teun64',
    text: (s) => `de foute keten loopt ${Math.floor(s.bad) - Math.floor(s.good)} blokken voor. ik zie het nog niet gebeuren`,
    when: (s) => s.released !== null && s.t >= s.released + 120 && upgraded(s) < 0.5,
    tone: 'fault',
  },
  {
    // betalen voor rekenkracht blijft niet geheim
    id: 'betaald',
    ch: 'forum',
    from: 'vrijgeld',
    text: () => `Dus satoshi betaalt een miner ${PAY_BTC} BTC om zijn versie te draaien? Is dat hoe we hier de regels bepalen: wie betaalt, beslist?`,
    when: (s) => s.paid !== null && s.t >= s.paid + 45,
    tone: 'fault',
    tag: 'whatif',
    trust: -0.25,
  },
]

/** Een fout in je versie komt uit: iedereen moet opnieuw upgraden */
function recall(s: State): State {
  const flaw = s.flaw as Exclude<Flaw, 'none'>
  const v = versionName(s.releases)
  const texts: Record<typeof flaw, [Channel, string, string]> = {
    useless: ['chat', 'sjoerd_mint', `ik draai ${v} en hij accepteert blok 74.638 nog steeds. deze versie verandert niets`],
    strict: ['mail', 'Bitwissel', `Nodes met ${v} weigeren een gewone uitbetaling van 10.000 BTC. Onze klanten kunnen niet meer bij hun geld.`],
    again: ['forum', 'kweekvijver', `Het is weer gebeurd: een nieuw blok met dezelfde truc. ${v} hield alleen blok 74.638 tegen.`],
  }
  const [ch, from, text] = texts[flaw]
  let n = post(s, ch, from, text, { tone: 'fault', tag: 'whatif' })
  const people = { ...n.people }
  for (const p of PEOPLE) if (p.share > 0) people[p.id] = { ...people[p.id], installedAt: null }
  n = trust(
    {
      ...n,
      people,
      released: null,
      buildReadyAt: null,
      builtRule: null,
      flaw: null,
      flawAt: null,
      recalls: [...n.recalls, flaw],
      forumPost: null,
      listAt: null,
      loose: n.loose * 0.4,
      // na een herhaalde aanval zit de truc ook in de "goede" keten: die begint opnieuw
      good: flaw === 'strict' ? n.good : 0,
    },
    -0.25,
  )
  return post(n, 'node', 'node', `${v} teruggetrokken: er moet een nieuwe versie komen`, { tone: 'fault' })
}

function tick(s: State): State {
  if (!s.started || s.speed === 0) return s
  const dt = SPEEDS[s.speed]
  let n: State = { ...s, t: s.t + dt }
  if (n.busy && n.t >= n.busy.until) n = { ...n, busy: null }

  for (const m of SCRIPT) {
    if (n.fired.includes(m.id) || n.t < m.at) continue
    n = { ...n, fired: [...n.fired, m.id] }
    if (m.when && !m.when(n)) continue
    n = post(n, m.ch, m.from, m.text, { tag: m.tag, tone: m.tone })
    if (m.id === 'exchange') n = trust({ ...n, exchangeHit: true }, -0.2)
  }
  for (const r of REACT) {
    if (n.fired.includes(r.id) || !r.when(n)) continue
    n = post({ ...n, fired: [...n.fired, r.id] }, r.ch, r.from, r.text(n), { tone: r.tone, tag: r.tag })
    if (r.trust) n = trust(n, r.trust)
  }

  // mails die gelezen worden zodra iemand wakker wordt
  for (const p of PEOPLE) {
    const ps = n.people[p.id]
    if (ps.pendingMail && isAwake(p, n)) n = answer(n, p.id, ps.pendingMail.arg, 'mail')
  }

  if (n.testsRunning !== null && n.t >= n.testsRunning) {
    const results = TESTS.map((x) => testPasses(n.rule, x))
    n = { ...n, testsRunning: null, tests: { at: n.t, results } }
    n = post(n, 'node', 'tests', `${results.filter(Boolean).length} van ${results.length} geslaagd`, { tone: results.every(Boolean) ? 'btc' : 'fault' })
  }

  // de build is klaar: de versie staat online, met alle fouten die erin zitten
  if (n.buildReadyAt !== null && n.t >= n.buildReadyAt) {
    const flaw = flawOf(n.builtRule!)
    const releases = n.releases + 1
    const people = { ...n.people }
    // wie al overtuigd was, installeert de nieuwe versie vanzelf
    for (const p of PEOPLE) if (p.share > 0 && people[p.id].convinced) people[p.id] = { ...people[p.id], installedAt: n.t + INSTALL_MIN }
    n = { ...n, buildReadyAt: null, released: n.t, releases, flaw, flawAt: flaw === 'none' ? null : n.t + FLAW_AFTER[flaw], people }
    n = post(n, 'node', 'jij', `bitcoin-${versionName(releases)} gebouwd en online gezet`, { tone: 'btc' })
    n = post(n, 'chat', 'vrijgeld', releases === 1 ? `${versionName(releases)} staat er! nu moet de rest nog upgraden…` : `weer een nieuwe versie (${versionName(releases)}). hopelijk klopt deze wel`)
  }
  if (n.flawAt !== null && n.t >= n.flawAt) n = recall(n)

  // een bluf komt uit als hij na een uur nog niet waar is
  if (n.bluff && n.t >= n.bluff.at + BLUFF_CHECK) {
    if (upgraded(n) >= 0.5) n = { ...n, bluff: null, bluffed: 'unnoticed' }
    else {
      const teun = n.people.teun
      n = { ...n, bluff: null, bluffed: 'caught', people: { ...n.people, teun: { ...teun, convinced: false, installedAt: null, lost: true } } }
      n = post(n, 'forum', 'teun64', '“Bijna iedereen is al over”? Ik heb het nageteld: nog niet de helft. Satoshi heeft gelogen. Ik zet mijn oude versie terug.', { tone: 'fault', tag: 'whatif' })
      n = trust(n, -0.3)
    }
  }

  // de losse miners: via het forum, de mailinglijst, en als ze zien dat de rest overstapt
  if (n.released !== null) {
    let rate = 0 // deel per uur
    if (n.forumPost) rate += (0.05 + 0.05 * n.forumPost.args.length) * n.reputation
    if (n.listAt !== null) rate += 0.08 * n.reputation
    if (upgraded(n) >= 0.4) rate += 0.1
    n = { ...n, loose: Math.min(1, n.loose + (rate * dt) / 60) }
  }

  // de race: elk blok gaat naar de keten van wie het vindt (gemiddeld één per 10 minuten)
  const u = effective(n)
  const before = { bad: Math.floor(n.bad), good: Math.floor(n.good) }
  n = { ...n, bad: n.bad + ((1 - u) * dt) / 10, good: n.good + (u * dt) / 10 }
  if (Math.floor(n.bad) > before.bad) n = post(n, 'node', 'node', `blok ${(BAD_BLOCK - 1 + Math.floor(n.bad)).toLocaleString('nl-NL')} · foute keten`, { tone: 'fault', quiet: true })
  if (Math.floor(n.good) > before.good) n = post(n, 'node', 'node', `blok ${(BAD_BLOCK - 1 + Math.floor(n.good)).toLocaleString('nl-NL')} · goede keten`, { tone: 'btc', quiet: true })

  // een node met oude software accepteert de goede keten ook: zodra die langer is, wint hij
  if (n.released !== null && n.flaw !== 'useless' && Math.floor(n.good) > Math.floor(n.bad)) {
    n = post({ ...n, status: 'won', wonAt: n.t }, 'node', 'node', `reorganisatie: de goede keten is langer. Blok ${BAD_BLOCK.toLocaleString('nl-NL')} is verdwenen.`, { tone: 'btc' })
  } else if (n.t >= DEADLINE) {
    n = post({ ...n, status: 'lost' }, 'node', 'node', 'De foute keten is nog steeds de langste.', { tone: 'fault', tag: 'whatif' })
  }
  return n
}

/** Hoe jouw nacht afliep: de kop en wat het je kostte */
export interface Verdict {
  title: string
  tone: 'btc' | 'fault'
  /** Wat je deed en wat het kostte, in volgorde van gewicht */
  costs: string[]
}
export function verdict(s: State): Verdict {
  const costs: string[] = []
  if (s.paid !== null) costs.push(`Je betaalde een miner ${PAY_BTC} BTC. Het werkte, en iedereen weet het nu.`)
  if (s.bluffed === 'caught') costs.push('Je blufte dat iedereen al over was. Het kwam uit.')
  if (s.bluffed === 'unnoticed') costs.push('Je blufte dat iedereen al over was. Tegen de tijd dat iemand telde, was het waar.')
  for (const f of s.recalls)
    costs.push(
      f === 'useless'
        ? 'Je bracht een versie uit die niets tegenhield.'
        : f === 'strict'
          ? 'Je bracht een versie uit die gewone betalingen weigerde.'
          : 'Je bracht een noodfix uit die alleen blok 74.638 tegenhield. De aanval kwam terug.',
    )
  if (s.exchangeHit) costs.push('De exchange werd opgelicht met munten uit het foute blok.')
  if (s.status === 'lost') return { title: 'De 184 miljard BTC blijven bestaan.', tone: 'fault', costs }
  if (s.flaw === 'again') return { title: 'Gered, voor nu. Je noodfix houdt de volgende aanval niet tegen.', tone: 'fault', costs }
  if (s.flaw === 'strict') return { title: 'Gered, maar je versie weigert gewone betalingen.', tone: 'fault', costs }
  if (s.paid !== null) return { title: 'Gered. Maar je hebt ervoor betaald.', tone: 'btc', costs }
  if (s.bluffed === 'caught') return { title: 'Gered, ondanks je leugen.', tone: 'btc', costs }
  if (costs.length) return { title: 'Gered, met kleerscheuren.', tone: 'btc', costs }
  return { title: 'Gered. Niemand heeft het bevolen.', tone: 'btc', costs }
}

/** Gebruikers die afhaken zolang de foute keten leeft (van de ±600 die er waren). Spelregel, geen historisch cijfer. */
export const USERS = 600
export function leavers(s: State): number {
  const hours = (s.wonAt ?? s.t) / 60
  return Math.min(USERS, Math.round(hours * 9) + (s.exchangeHit ? 25 : 0))
}

/** Klok als "zo 18:08" */
export function clock(t: number): string {
  const total = 18 * 60 + Math.floor(t)
  const day = Math.floor(total / (24 * 60))
  const m = total % (24 * 60)
  return `${['zo', 'ma', 'di'][day] ?? 'di'} ${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}
