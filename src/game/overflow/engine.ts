/**
 * Proef: de overflow-nacht (15 augustus 2010). Jij bent Satoshi, achter je computer.
 * Je vindt de fout, schrijft de regel, test hem, bouwt 0.3.10 en overtuigt de miners.
 * Puur en deterministisch: zelfde invoer, zelfde nacht. Tijd in minuten sinds 18:00 UTC.
 *
 * Echt gebeurd (bronnen in docs/PROEF-OVERFLOW.md):
 * - blok 74.638 bevatte één transactie met twee outputs van 92.233.720.368,54277039 BTC;
 * - de optelling liep over naar −0,00997538 BTC (afgerond −0,01), dus de controle "outputs ≤ inputs (0,5 BTC)" slaagde;
 * - 18:08 UTC: draad "Strange block 74638"; 20:59 eerste versie van de reparatie; 21:35 in de code;
 * - de goede keten haalde de foute in bij blok 74.691.
 * Verzonnen (spelregels): de personages, hun aandelen en motieven, de snelheden.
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
export const TEST_MIN = 10
export const BUILD_MIN = 30
export const INSTALL_MIN = 20

export type Window = 'node' | 'forum' | 'chat' | 'mail' | 'code' | 'people'
export type Channel = 'forum' | 'chat' | 'mail' | 'node'

export interface Msg {
  id: number
  t: number
  ch: Channel
  from: string
  text: string
  /** Bijv. "wat als", als dit door jouw keuzes anders loopt dan in het echt */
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
/** Wat overblijft: duizenden losse miners, alleen te bereiken via het forum en het alarm */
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

export interface PersonState {
  convinced: boolean
  /** Vanaf wanneer zijn rekenkracht op de reparatie draait */
  installedAt: number | null
  cooldownUntil: number
  /** Een mail die hij leest zodra hij wakker is */
  pendingMail: { arg: Arg; sentAt: number } | null
  distrust: boolean
}

export interface State {
  t: number
  speed: 0 | 1 | 2
  started: boolean
  status: 'playing' | 'won' | 'lost'
  window: Window
  /** Wat de speler al heeft gedaan */
  opened: { block: boolean; tx: boolean; sum: boolean }
  rule: Rule
  tests: { at: number; results: boolean[] } | null
  testsRunning: number | null
  buildReadyAt: number | null
  released: number | null
  forumPost: { args: Arg[]; at: number } | null
  alarmAt: number | null
  people: Record<Person['id'], PersonState>
  /** Deel van de losse miners dat de reparatie draait (0..1) */
  loose: number
  /** Blokken op de foute keten sinds 74.637 (incl. 74.638) en op de goede */
  bad: number
  good: number
  wonAt: number | null
  exchangeHit: boolean
  reputation: number
  feed: Msg[]
  unread: Record<Channel, number>
  /** Gescripte berichten die al geweest zijn */
  fired: string[]
  nextId: number
}

const freshPerson = (): PersonState => ({ convinced: false, installedAt: null, cooldownUntil: 0, pendingMail: null, distrust: false })

export function initialState(): State {
  const s: State = {
    t: 0,
    speed: 1,
    started: false,
    status: 'playing',
    window: 'chat',
    opened: { block: false, tx: false, sum: false },
    rule: { perOutput: 'none', sumMax: false, blacklist: false },
    tests: null,
    testsRunning: null,
    buildReadyAt: null,
    released: null,
    forumPost: null,
    alarmAt: null,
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

/** Rekenkracht die de reparatie draait (0..1) */
export function upgraded(s: State): number {
  let u = LOOSE_SHARE * s.loose
  for (const p of PEOPLE) {
    const ps = s.people[p.id]
    if (ps.installedAt !== null && s.t >= ps.installedAt) u += p.share
  }
  return Math.min(1, u)
}

export const testsGreen = (s: State) => !!s.tests && s.tests.results.every(Boolean)
export const isAwake = (p: Person, t: number) => p.wakesAt === null || t >= p.wakesAt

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
  | { type: 'forum'; args: Arg[] }
  | { type: 'alarm' }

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
    case 'inspect': {
      if (s.opened[e.what]) return s
      let n = { ...s, opened: { ...s.opened, [e.what]: true } }
      if (e.what === 'sum') n = post(n, 'node', 'node', 'controle: som outputs = −0,00997538 BTC ≤ 0,5 BTC input → geldig (overloop!)', { tone: 'fault' })
      return n
    }
    case 'rule':
      return { ...s, rule: { ...s.rule, ...e.rule }, tests: null }
    case 'runTests':
      if (s.testsRunning !== null || s.released !== null) return s
      return { ...s, testsRunning: s.t + TEST_MIN }
    case 'build':
      if (!testsGreen(s) || s.buildReadyAt !== null) return s
      return post({ ...s, buildReadyAt: s.t + BUILD_MIN }, 'node', 'jij', 'make bitcoin-0.3.10 …')
    case 'persuade':
      return persuade(s, e.who, e.arg, e.via)
    case 'forum': {
      if (s.released === null || s.forumPost || e.args.length === 0) return s
      const args = e.args.slice(0, 2)
      let n: State = { ...s, forumPost: { args, at: s.t } }
      n = post(n, 'forum', 'satoshi', `Dringend: upgrade naar 0.3.10. ${args.map((a) => ARGS[a].line).join(' ')}`)
      if (args.includes('zeker') && upgraded(s) < 0.5) n = lie(n, 'forum')
      return n
    }
    case 'alarm': {
      if (s.released === null || s.alarmAt !== null) return s
      return post({ ...s, alarmAt: s.t }, 'node', 'alarm', 'Alarmbericht naar alle nodes: “Upgrade naar 0.3.10. Genereer niet op oudere versies.”', { tone: 'btc' })
    }
    case 'tick':
      return tick(s)
  }
}

function lie(s: State, where: Channel): State {
  return post({ ...s, reputation: Math.max(0.2, s.reputation - 0.3) }, where, 'teun64', 'Iedereen al over? Ik zie op mijn node iets heel anders. Klopt niet wat je zegt.', { tone: 'fault' })
}

function persuade(s: State, who: Person['id'], arg: Arg, via: 'chat' | 'mail'): State {
  const p = PEOPLE.find((x) => x.id === who)!
  const ps = s.people[who]
  if (ps.convinced || s.t < ps.cooldownUntil || ps.pendingMail) return s
  if (who !== 'bitwissel' && s.released === null) return s
  const ch: Channel = via === 'chat' ? 'chat' : 'mail'
  if (via === 'chat' && !isAwake(p, s.t)) return s
  let n = post(s, ch, 'jij', `${via === 'chat' ? `${p.name}: ` : ''}${ARGS[arg].line}`)
  if (via === 'mail' && !isAwake(p, s.t)) return { ...n, people: { ...n.people, [who]: { ...ps, pendingMail: { arg, sentAt: s.t } } } }
  return answer(n, who, arg, ch)
}

/** Het antwoord van een personage: overtuigd, of een hint wat hem wel raakt */
function answer(s: State, who: Person['id'], arg: Arg, ch: Channel): State {
  const p = PEOPLE.find((x) => x.id === who)!
  const ps = s.people[who]
  const u = upgraded(s)
  // liegen over de meerderheid valt op
  if (arg === 'zeker' && u < 0.5) {
    const n = lie(s, ch)
    return { ...n, people: { ...n.people, [who]: { ...ps, cooldownUntil: s.t + 60, distrust: who === 'teun' ? true : ps.distrust, pendingMail: null } } }
  }
  const ok = arg === p.wants && !(ps.distrust && who === 'teun' && u < 0.6) && (arg !== 'bewijs' || testsGreen(s))
  if (!ok) return post({ ...s, people: { ...s.people, [who]: { ...ps, cooldownUntil: s.t + 30, pendingMail: null } } }, ch, p.name, p.hint)
  const reply = who === 'bitwissel' ? 'Goed dat je het zegt. Stortingen staan stil tot het voorbij is.' : 'Oké, overtuigd. Ik installeer 0.3.10.'
  return post({ ...s, people: { ...s.people, [who]: { ...ps, convinced: true, installedAt: s.t + INSTALL_MIN, pendingMail: null } } }, ch, p.name, reply, { tone: 'btc' })
}

/** De wereld zonder jou: berichten die komen hoe dan ook, of als iets nog niet gedaan is */
const SCRIPT: { id: string; at: number; ch: Channel; from: string; text: string; when?: (s: State) => boolean; tag?: 'whatif'; tone?: 'fault' }[] = [
  { id: 'thread', at: REAL.threadAt, ch: 'forum', from: 'kweekvijver', text: 'Vreemd blok 74.638? Twee outputs van 92.233.720.368,54 BTC. Kan dat wel?' },
  { id: 'ping', at: 12, ch: 'chat', from: 'sjoerd_mint', text: 'satoshi, kijk je even naar 74.638? daar klopt iets niet' },
  { id: 'panic', at: 35, ch: 'forum', from: 'gpu_gerrit', text: 'Mijn node zegt dat er nu 184 miljard BTC bestaat. Is Bitcoin kapot?' },
  { id: 'koersvraag', at: 60, ch: 'chat', from: 'vrijgeld', text: 'als dit blijft staan kunnen we het hele project wel opdoeken', when: (s) => s.released === null },
  { id: 'wachten', at: 150, ch: 'forum', from: 'kweekvijver', text: 'Nog niets van satoshi? Moeten we stoppen met minen?', when: (s) => s.buildReadyAt === null },
  {
    id: 'exchange',
    at: 200,
    ch: 'mail',
    from: 'Bitwissel',
    text: 'Iemand probeerde zojuist 50.000 BTC uit blok 74.638 bij ons te verkopen. We hebben $ uitbetaald voordat we het zagen.',
    when: (s) => !s.people.bitwissel.convinced,
    tag: 'whatif',
    tone: 'fault',
  },
  { id: 'koelkastwakker', at: 13 * 60, ch: 'chat', from: 'koelkast', text: 'morgen. wat heb ik gemist? mijn rigs draaien gewoon door' },
  { id: 'nacht', at: 9 * 60, ch: 'chat', from: 'gpu_gerrit', text: 'drie uur ’s nachts en ik zit nog naar die twee ketens te staren', when: (s) => s.status === 'playing' },
]

/** Reacties op hoe het loopt: de wereld kijkt mee */
const REACT: { id: string; ch: Channel; from: string; text: (s: State) => string; when: (s: State) => boolean; tone?: 'btc' | 'fault' }[] = [
  { id: 'forumbedankt', ch: 'forum', from: 'kweekvijver', text: () => 'Geüpgraded naar 0.3.10. Bedankt voor de snelle reparatie.', when: (s) => !!s.forumPost && s.t >= s.forumPost.at + 20 },
  {
    id: 'forumtwijfel',
    ch: 'forum',
    from: 'gpu_gerrit',
    text: () => 'Waarom zou ik dit zomaar installeren? Laat eerst zien wat er verandert.',
    when: (s) => !!s.forumPost && !s.forumPost.args.includes('bewijs') && s.t >= s.forumPost.at + 30,
  },
  { id: 'kwart', ch: 'chat', from: 'sjoerd_mint', text: (s) => `de goede keten groeit: ${Math.floor(s.good)} ${Math.floor(s.good) === 1 ? 'blok' : 'blokken'}. nog niet genoeg`, when: (s) => s.released !== null && upgraded(s) >= 0.25 && s.good >= 1 },
  { id: 'helft', ch: 'chat', from: 'vrijgeld', text: () => 'meer dan de helft draait 0.3.10! nu is het een kwestie van tijd', when: (s) => upgraded(s) > 0.5, tone: 'btc' },
  { id: 'bijna', ch: 'forum', from: 'kweekvijver', text: (s) => `Nog maar ${Math.floor(s.bad) - Math.floor(s.good)} blokken achter. Blijf minen op 0.3.10!`, when: (s) => s.good >= 3 && s.bad - s.good <= 5 },
  {
    id: 'achter',
    ch: 'chat',
    from: 'teun64',
    text: (s) => `de foute keten loopt ${Math.floor(s.bad) - Math.floor(s.good)} blokken voor. ik zie het nog niet gebeuren`,
    when: (s) => s.released !== null && s.t >= s.released + 120 && upgraded(s) < 0.5,
    tone: 'fault',
  },
]

function tick(s: State): State {
  if (!s.started || s.speed === 0) return s
  const dt = SPEEDS[s.speed]
  let n: State = { ...s, t: s.t + dt }

  for (const m of SCRIPT) {
    if (n.fired.includes(m.id) || n.t < m.at) continue
    n = { ...n, fired: [...n.fired, m.id] }
    if (m.when && !m.when(n)) continue
    n = post(n, m.ch, m.from, m.text, { tag: m.tag, tone: m.tone })
    if (m.id === 'exchange') n = { ...n, exchangeHit: true, reputation: Math.max(0.2, n.reputation - 0.2) }
  }

  for (const r of REACT) {
    if (n.fired.includes(r.id) || !r.when(n)) continue
    n = post({ ...n, fired: [...n.fired, r.id] }, r.ch, r.from, r.text(n), { tone: r.tone })
  }

  // mails die gelezen worden zodra iemand wakker wordt
  for (const p of PEOPLE) {
    const ps = n.people[p.id]
    if (ps.pendingMail && isAwake(p, n.t)) n = answer(n, p.id, ps.pendingMail.arg, 'mail')
  }

  if (n.testsRunning !== null && n.t >= n.testsRunning) {
    const results = TESTS.map((x) => testPasses(n.rule, x))
    n = { ...n, testsRunning: null, tests: { at: n.t, results } }
    n = post(n, 'node', 'tests', `${results.filter(Boolean).length} van ${results.length} geslaagd`, { tone: results.every(Boolean) ? 'btc' : 'fault' })
  }
  if (n.buildReadyAt !== null && n.released === null && n.t >= n.buildReadyAt) {
    n = post({ ...n, released: n.t }, 'node', 'jij', 'bitcoin-0.3.10 gebouwd en online gezet', { tone: 'btc' })
    n = post(n, 'chat', 'vrijgeld', '0.3.10 staat er! nu moet de rest nog upgraden…')
  }

  // de losse miners: alleen via forum, alarm en het zien dat de rest overstapt
  if (n.released !== null) {
    const u = upgraded(n)
    let rate = 0 // per uur
    if (n.forumPost) rate += 0.05 + 0.05 * n.forumPost.args.filter((a) => a !== 'zeker').length * n.reputation
    if (n.alarmAt !== null) rate += 0.15
    if (u >= 0.4) rate += 0.1
    n = { ...n, loose: Math.min(1, n.loose + (rate * dt) / 60) }
  }

  // de race: elk blok gaat naar de keten van wie het vindt (gemiddeld één per 10 minuten)
  const u = n.released !== null ? upgraded(n) : 0
  const before = { bad: Math.floor(n.bad), good: Math.floor(n.good) }
  n = { ...n, bad: n.bad + ((1 - u) * dt) / 10, good: n.good + (u * dt) / 10 }
  // elk nieuw blok komt binnen in je node
  if (Math.floor(n.bad) > before.bad) n = post(n, 'node', 'node', `blok ${(BAD_BLOCK - 1 + Math.floor(n.bad)).toLocaleString('nl-NL')} · foute keten`, { tone: 'fault', quiet: true })
  if (Math.floor(n.good) > before.good) n = post(n, 'node', 'node', `blok ${(BAD_BLOCK - 1 + Math.floor(n.good)).toLocaleString('nl-NL')} · goede keten`, { tone: 'btc', quiet: true })

  // een node met oude software accepteert de goede keten ook: zodra die langer is, wint hij
  if (n.released !== null && Math.floor(n.good) > Math.floor(n.bad)) {
    n = post({ ...n, status: 'won', wonAt: n.t }, 'node', 'node', `reorganisatie: de goede keten is langer. Blok ${BAD_BLOCK.toLocaleString('nl-NL')} is verdwenen.`, { tone: 'btc' })
  } else if (n.t >= DEADLINE) {
    n = post({ ...n, status: 'lost' }, 'node', 'node', 'De foute keten is nog steeds de langste.', { tone: 'fault', tag: 'whatif' })
  }
  return n
}

/** Klok als "18:08", met "ma" als het na middernacht is */
export function clock(t: number): string {
  const total = 18 * 60 + Math.floor(t)
  const day = Math.floor(total / (24 * 60))
  const m = total % (24 * 60)
  return `${['zo', 'ma', 'di'][day] ?? 'di'} ${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}
