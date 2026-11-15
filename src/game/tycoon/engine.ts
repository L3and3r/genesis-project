/**
 * Genesis Tycoon · spelregels (los van de weergave, volledig getest).
 *
 * Tijd: minuten sinds 3 januari 2009 00:00 UTC. Bedragen BTC in satoshis (integer).
 * Blokken: verwacht aantal = rekenkracht × tijd / (difficulty × 2^32) — dezelfde regel als Bitcoin.
 * Difficulty: elke 2016 blokken bijgesteld naar 600 s per blok, begrensd op ×4 / ÷4, minimaal 1 (zoals in 2009).
 * Wie een blok vindt, is willekeurig gewogen naar rekenkracht.
 */
export const SAT = 100_000_000
export const REWARD = 50 * SAT
export const INTERVAL = 2016
export const TARGET_SECONDS = 600
export const HASHES_PER_DIFF1 = 2 ** 32
/** Een gewone CPU in 2009, in hashes per seconde (orde van grootte; educatieve vereenvoudiging) */
export const CPU_HS = 2_000_000
export const CPU_PRICE = 500
export const RECRUIT_COOLDOWN = 24 * 60
export const GIFT = 50 * SAT
/** Een nieuwkomer vinden die je munten wil kost tijd: één cadeau per 3 dagen. */
export const GIFT_COOLDOWN = 3 * 24 * 60

export const T = (month: number, day: number, h = 0) => Math.round((Date.UTC(2009, month - 1, day, h) - Date.UTC(2009, 0, 3)) / 60_000)
export const END_T = T(10, 5, 12)
/** Spelminuten per tik (100 ms): pauze / normaal / snel / zeer snel */
export const SPEEDS = [0, 120, 480, 1440]

export type EventId = 'hal' | 'power' | 'price'
export interface GameEvent {
  id: EventId
  /** Historisch moment op een vaste datum, of een 'wat als' dat door jouw spel ontstaat */
  kind: 'history' | 'whatif'
  at: number
  date: string
  text: string
  choices: { id: string; label: string }[]
}
export const EVENTS: GameEvent[] = [
  {
    id: 'hal',
    kind: 'history',
    at: T(1, 11),
    date: '11 januari 2009',
    text: 'Hal Finney wil meedoen. Stuur je hem 10 BTC om te testen?',
    choices: [
      { id: 'send', label: 'Stuur 10 BTC' },
      { id: 'skip', label: 'Niet nodig' },
    ],
  },
  {
    // Ontstaat zodra jij meer dan de helft van de rekenkracht hebt (zie tick).
    id: 'power',
    kind: 'whatif',
    at: Infinity,
    date: 'jij hebt meer dan de helft',
    text: 'Je hebt meer rekenkracht dan alle anderen samen. Je kunt stiekem een eigen, langere keten minen.',
    choices: [
      { id: 'reverse', label: 'Draai de betaling aan Hal terug' },
      { id: 'honest', label: 'Niet doen' },
    ],
  },
  {
    id: 'price',
    kind: 'history',
    at: T(10, 5),
    date: '5 oktober 2009',
    text: 'Voor het eerst biedt iemand dollars: $1 voor 1.309 BTC. Verkoop je 5.000 BTC?',
    choices: [
      { id: 'sell', label: 'Verkoop voor $3,82' },
      { id: 'hold', label: 'Houden' },
    ],
  },
]

export interface Miner {
  id: number
  name: string
  hs: number
  since: number
}
/** Een uitleg-moment dat het spel even stilzet (geen keuze, wel iets om te zien). */
export interface Lesson {
  id: 'difficulty'
  /** Gemiddelde bloktijd in de afgelopen 2016 blokken, in seconden */
  avgSeconds: number
  from: number
  to: number
}
/** Gevolg van een keuze, getoond tot de speler verder klikt */
export interface Outcome {
  title: string
  text: string
  tone: 'btc' | 'fault'
}

export interface State {
  t: number
  speed: number
  started: boolean
  height: number
  difficulty: number
  /** Tijdstip van het begin van de huidige difficulty-periode */
  periodStart: number
  /** Opgespaard verwacht blokaantal (fractie) */
  acc: number
  myCpus: number
  myMining: boolean
  others: Miner[]
  btc: number
  dollars: number
  fame: number
  recruitReadyAt: number
  giftReadyAt: number
  /** Laatste blokken: true = van jou */
  recent: boolean[]
  myBlocks: number
  pendingEvent: EventId | null
  seenEvents: EventId[]
  lesson: Lesson | null
  seenLessons: Lesson['id'][]
  outcome: Outcome | null
  halPaid: boolean
  log: { id: number; text: string; tone?: 'btc' | 'fault' }[]
  seq: number
  seed: number
  ended: boolean
}

const NAMES = ['Hal', 'Dustin', 'Martti', 'Mike', 'Gavin', 'Laszlo', 'Jeff', 'Amir', 'Theymos', 'Sirius', 'Lena', 'Ravi', 'Yuki', 'Ola', 'Tom']

export const initialState = (seed = 2009): State => ({
  t: T(1, 3, 18),
  speed: 1,
  started: false,
  height: 0,
  difficulty: 1,
  periodStart: T(1, 3, 18),
  acc: 0,
  myCpus: 1,
  myMining: true,
  others: [],
  btc: 0,
  dollars: 1500,
  fame: 0,
  recruitReadyAt: 0,
  giftReadyAt: 0,
  recent: [],
  myBlocks: 0,
  pendingEvent: null,
  seenEvents: [],
  lesson: null,
  seenLessons: [],
  outcome: null,
  halPaid: false,
  log: [],
  seq: 0,
  seed,
  ended: false,
})

// ── afgeleide waarden
export const myHashrate = (s: State) => (s.myMining ? s.myCpus * CPU_HS : 0)
export const totalHashrate = (s: State) => myHashrate(s) + s.others.reduce((a, m) => a + m.hs, 0)
export const nodes = (s: State) => 1 + s.others.length
/** 0..1: aandeel rekenkracht dat níet van jou is */
export const decentralisation = (s: State) => {
  const tot = totalHashrate(s)
  return tot === 0 ? 0 : 1 - myHashrate(s) / tot
}
/** Gemiddelde tijd per blok in seconden bij de huidige rekenkracht en difficulty */
export const blockSeconds = (s: State) => {
  const h = totalHashrate(s)
  return h === 0 ? Infinity : (s.difficulty * HASHES_PER_DIFF1) / h
}
export const GOAL = { nodes: 10, decentralisation: 0.5 }
export const goalMet = (s: State) => nodes(s) >= GOAL.nodes && decentralisation(s) >= GOAL.decentralisation

/** Deterministische toevalsgenerator (mulberry32), zodat het spel testbaar is. */
function rand(s: State): [number, State] {
  let a = (s.seed + 0x6d2b79f5) | 0
  let r = Math.imul(a ^ (a >>> 15), 1 | a)
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
  const v = ((r ^ (r >>> 14)) >>> 0) / 4294967296
  a = (s.seed + 0x6d2b79f5) | 0
  return [v, { ...s, seed: a }]
}

function log(s: State, text: string, tone?: 'btc' | 'fault'): State {
  const id = s.seq + 1
  return { ...s, seq: id, log: [{ id, text, tone }, ...s.log].slice(0, 6) }
}

function addMiner(s: State, name?: string): State {
  const n = s.others.length
  const m: Miner = { id: s.seq * 1000 + n + 1, name: name ?? NAMES[n % NAMES.length] + (n >= NAMES.length ? ` ${Math.floor(n / NAMES.length) + 1}` : ''), hs: CPU_HS, since: s.t }
  return log({ ...s, others: [...s.others, m] }, `${m.name} doet mee`, 'btc')
}

/** Difficulty-regel van Bitcoin, met minimum 1. */
export function retarget(difficulty: number, actualSeconds: number) {
  const expected = INTERVAL * TARGET_SECONDS
  const clamped = Math.min(expected * 4, Math.max(expected / 4, actualSeconds))
  return Math.max(1, (difficulty * expected) / clamped)
}

export type Input =
  | { type: 'start' }
  | { type: 'tick' }
  | { type: 'speed'; speed: number }
  | { type: 'buyCpu' }
  | { type: 'recruit' }
  | { type: 'gift' }
  | { type: 'toggleMining' }
  | { type: 'choose'; event: EventId; choice: string }
  | { type: 'dismiss' }

export function step(s: State, e: Input): State {
  switch (e.type) {
    case 'start': {
      if (s.started) return s
      // het genesis block: 50 BTC die nooit uitgegeven kunnen worden (we tellen ze niet mee als bezit)
      const n = log({ ...s, started: true, recent: [true] }, 'Genesis block gemined. Het netwerk bestaat.', 'btc')
      return n
    }
    case 'speed':
      return { ...s, speed: e.speed }
    case 'buyCpu':
      if (s.dollars < CPU_PRICE) return s
      return log({ ...s, dollars: s.dollars - CPU_PRICE, myCpus: s.myCpus + 1 }, 'Extra CPU gekocht: +2 MH/s')
    case 'toggleMining':
      return log({ ...s, myMining: !s.myMining }, s.myMining ? 'Jouw CPU’s staan uit' : 'Jouw CPU’s minen weer')
    case 'recruit': {
      if (s.t < s.recruitReadyAt) return s
      let [r, n] = rand(s)
      n = { ...n, fame: n.fame + 1, recruitReadyAt: s.t + RECRUIT_COOLDOWN }
      // kans op een nieuwe gebruiker groeit met bekendheid
      if (r < Math.min(0.7, 0.25 + n.fame * 0.04)) n = addMiner(n)
      else n = log(n, 'Bericht geplaatst. Nog niemand overtuigd.')
      return n
    }
    case 'gift': {
      if (s.btc < GIFT || s.t < s.giftReadyAt) return s
      const n = log({ ...s, btc: s.btc - GIFT, fame: s.fame + 2, giftReadyAt: s.t + GIFT_COOLDOWN }, '50 BTC weggegeven aan een nieuwkomer')
      return addMiner(n)
    }
    case 'choose':
      return choose(s, e.event, e.choice)
    case 'dismiss':
      return s.lesson ? { ...s, lesson: null, seenLessons: [...s.seenLessons, s.lesson.id] } : { ...s, outcome: null }
    case 'tick':
      return tick(s)
  }
}

function choose(s: State, id: EventId, choice: string): State {
  let n: State = { ...s, pendingEvent: null, seenEvents: [...s.seenEvents, id] }
  if (id === 'hal') {
    n = addMiner(n, 'Hal Finney')
    if (choice === 'send' && n.btc >= 10 * SAT) n = log({ ...n, btc: n.btc - 10 * SAT, fame: n.fame + 1, halPaid: true }, 'De eerste betaling ooit: 10 BTC naar Hal', 'btc')
  } else if (id === 'power') {
    if (choice === 'reverse') {
      // De 51%-aanval lukt: jouw langere keten vervangt die van de rest. Het vertrouwen is weg.
      const leave = Math.max(1, Math.ceil(n.others.length / 2))
      const gone = n.others.slice(0, leave)
      n = {
        ...n,
        btc: n.btc + (n.halPaid ? 10 * SAT : REWARD),
        fame: 0,
        others: n.others.slice(leave),
        outcome: {
          title: 'Het lukte. Daarna vertrouwde niemand Bitcoin nog.',
          text: `Wie meer dan de helft van de rekenkracht heeft, kan betalingen terugdraaien. ${gone.map((m) => m.name).join(', ')} ${gone.length > 1 ? 'stoppen' : 'stopt'}.`,
          tone: 'fault',
        },
      }
      n = log(n, n.halPaid ? 'Betaling aan Hal teruggedraaid' : 'Blokken van Hal overschreven', 'fault')
    } else {
      n = {
        ...n,
        outcome: {
          title: 'Je kúnt het wel. Dat is het probleem.',
          text: 'Zolang één persoon meer dan de helft heeft, hangt alles af van diens eerlijkheid. Satoshi deed het nooit, maar niemand hoeft hem te vertrouwen als er genoeg andere miners zijn.',
          tone: 'btc',
        },
      }
    }
  } else if (id === 'price') {
    if (choice === 'sell' && n.btc >= 5000 * SAT) n = log({ ...n, btc: n.btc - 5000 * SAT, dollars: n.dollars + 3.82 }, 'Verkocht: 5.000 BTC voor $3,82')
    n = { ...n, ended: true }
  }
  return n
}

function tick(s: State): State {
  if (!s.started || s.ended || s.pendingEvent || s.lesson || s.outcome) return s
  const dt = SPEEDS[s.speed]
  if (!dt) return s
  let n: State = { ...s, t: s.t + dt }

  // verwacht aantal blokken in dit tijdvak
  const H = totalHashrate(n)
  n.acc += (H * dt * 60) / (n.difficulty * HASHES_PER_DIFF1)
  while (n.acc >= 1) {
    n.acc -= 1
    let r: number
    ;[r, n] = rand(n)
    // winnaar gewogen naar rekenkracht: jij of een van de anderen
    const mine = r * Math.max(1, H) < myHashrate(n)
    n = { ...n, height: n.height + 1, recent: [mine, ...n.recent].slice(0, 24), btc: mine ? n.btc + REWARD : n.btc, myBlocks: n.myBlocks + (mine ? 1 : 0) }
    if (n.height % INTERVAL === 0) {
      const actual = (n.t - n.periodStart) * 60
      const d = retarget(n.difficulty, actual)
      if (d !== n.difficulty) {
        // de eerste keer zetten we het spel stil om te laten zien wat er gebeurt
        if (!n.seenLessons.includes('difficulty') && !n.lesson) n = { ...n, lesson: { id: 'difficulty', avgSeconds: actual / INTERVAL, from: n.difficulty, to: d } }
        n = log({ ...n, difficulty: d }, `Difficulty ${d > n.difficulty ? 'stijgt' : 'daalt'} naar ${d.toFixed(2)}`, d > n.difficulty ? 'fault' : undefined)
      }
      n = { ...n, periodStart: n.t }
    }
  }

  // vanzelf groeien: wie van Bitcoin hoort, gaat soms meedoen
  let r: number
  ;[r, n] = rand(n)
  if (r < (Math.min(n.fame, 8) * 0.012 * dt) / 1440) n = addMiner(n)

  if (n.lesson) return n

  // historische momenten (spel pauzeert tot je kiest)
  const due = EVENTS.find((ev) => ev.kind === 'history' && n.t >= ev.at && !n.seenEvents.includes(ev.id))
  if (due) return { ...n, pendingEvent: due.id, t: Math.max(n.t, due.at) }

  // wat als: zodra jij na de eerste betaling meer dan de helft hebt, kun je die terugdraaien
  if (n.seenEvents.includes('hal') && !n.seenEvents.includes('power') && n.others.length > 0 && decentralisation(n) < 0.5) n = { ...n, pendingEvent: 'power' }
  return n
}

/** Knoptekst van een keuze: de aanval past zich aan aan wat er echt is gebeurd. */
export const choiceLabel = (s: State, c: { id: string; label: string }) => (c.id === 'reverse' && !s.halPaid ? 'Pak de blokken van Hal af' : c.label)
