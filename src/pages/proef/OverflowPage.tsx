import { AnimatePresence, motion } from 'framer-motion'
import { Code2, FastForward, HardDrive, Mail, MessageSquare, Newspaper, Pause, Play, Users } from 'lucide-react'
import { useEffect, useReducer, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui'
import {
  BAD_BLOCK,
  DEADLINE,
  REAL,
  USERS,
  clock,
  currentVersion,
  isBusy,
  leavers,
  initialState,
  step,
  upgraded,
  verdict,
  type Input,
  type State,
  type Window,
} from '@/game/overflow/engine'
import { MotionToggle } from '@/game/Stage'
import { cn } from '@/utils/cn'
import { CodeWindow, Feed, ForumWindow, NodeWindow, PeopleWindow } from './overflow/Windows'

/**
 * Proef: de overflow-nacht van 15 augustus 2010. Jij bent Satoshi, achter je computer.
 * Spelregels: src/game/overflow/engine.ts. Ontwerp: docs/PROEF-OVERFLOW.md.
 */
const reducer = (s: State, e: Input | { type: 'reset' }) => (e.type === 'reset' ? initialState() : step(s, e))

const WINDOWS: { id: Window; label: string; icon: ReactNode; key: 'chat' | 'forum' | 'mail' | 'node' | null }[] = [
  { id: 'chat', label: 'chat', icon: <MessageSquare size={16} />, key: 'chat' },
  { id: 'forum', label: 'forum', icon: <Newspaper size={16} />, key: 'forum' },
  { id: 'mail', label: 'mail', icon: <Mail size={16} />, key: 'mail' },
  { id: 'node', label: 'node', icon: <HardDrive size={16} />, key: 'node' },
  { id: 'code', label: 'code', icon: <Code2 size={16} />, key: null },
  { id: 'people', label: 'mensen', icon: <Users size={16} />, key: null },
]

export function OverflowPage() {
  const [s, dispatch] = useReducer(reducer, undefined, initialState)

  useEffect(() => {
    if (!s.started || s.status !== 'playing') return
    const id = window.setInterval(() => dispatch({ type: 'tick' }), 100)
    return () => window.clearInterval(id)
  }, [s.started, s.status])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === ' ') {
        e.preventDefault()
        dispatch({ type: 'speed', speed: s.speed === 0 ? 1 : 0 })
      } else if (e.key === '1' || e.key === '2') dispatch({ type: 'speed', speed: Number(e.key) as 1 | 2 })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [s.speed])

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-fg">
      {/* menubalk van je computer */}
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-2.5 sm:px-6">
        <div className="flex items-baseline gap-3">
          <Link to="/" className="font-mono text-[12px] text-fg-3 hover:text-btc">
            ← genesis
          </Link>
          <span className="font-mono text-[12px] text-fg-2">proef · de overflow-nacht</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {isBusy(s) && (
            <span role="status" className="border border-btc/60 px-2 py-1 font-mono text-[11.5px] text-btc">
              bezig: {s.busy!.label} · tot {clock(s.busy!.until).slice(3)}
            </span>
          )}
          <span className="tnum font-mono text-[15px] text-fg" aria-label={`Klok ${clock(s.t)} UTC`}>
            {clock(s.t)} <span className="text-[11px] text-fg-3">UTC</span>
          </span>
          <div className="flex border border-line" role="group" aria-label="Snelheid">
            <Speed on={s.speed === 0} label="Pauze (spatie)" onClick={() => dispatch({ type: 'speed', speed: 0 })}>
              <Pause size={14} />
            </Speed>
            <Speed on={s.speed === 1} label="Normaal (1)" onClick={() => dispatch({ type: 'speed', speed: 1 })}>
              <Play size={14} />
            </Speed>
            <Speed on={s.speed === 2} label="Snel (2)" onClick={() => dispatch({ type: 'speed', speed: 2 })}>
              <FastForward size={14} />
            </Speed>
          </div>
          <MotionToggle />
        </div>
      </header>

      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[13rem_minmax(0,1fr)_19rem]">
        {/* dock: je vensters */}
        <nav aria-label="Vensters" className="sticky bottom-0 z-20 order-3 flex border-t border-line bg-bg pb-[env(safe-area-inset-bottom)] lg:static lg:order-none lg:flex-col lg:border-r lg:border-t-0 lg:pb-0">
          {WINDOWS.map((w) => {
            const n = w.key ? s.unread[w.key] : 0
            return (
              <button
                key={w.id}
                onClick={() => dispatch({ type: 'open', window: w.id })}
                aria-current={s.window === w.id ? 'page' : undefined}
                className={cn(
                  'relative flex flex-1 flex-col items-center gap-1 px-2 py-2.5 font-mono text-[11px] lg:flex-none lg:flex-row lg:gap-3 lg:px-5 lg:py-3 lg:text-[13px]',
                  s.window === w.id ? 'bg-btc/10 text-btc' : 'text-fg-2 hover:text-fg',
                )}
              >
                {w.icon}
                <span>{w.label}</span>
                {n > 0 && (
                  <span className="tnum absolute right-2 top-1.5 min-w-4 bg-btc px-1 text-center text-[10px] leading-4 text-black lg:static lg:ml-auto" aria-label={`${n} nieuw`}>
                    {n}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* het actieve venster */}
        <main className="order-1 min-w-0 border-line px-4 py-5 sm:px-6 lg:order-none">
          {s.window === 'chat' && <Feed s={s} ch="chat" title="#bitcoin-dev" empty="Stil in het kanaal." />}
          {s.window === 'mail' && <Feed s={s} ch="mail" title="postvak in" empty="Geen mail." />}
          {s.window === 'forum' && <ForumWindow s={s} dispatch={dispatch} />}
          {s.window === 'node' && <NodeWindow s={s} dispatch={dispatch} />}
          {s.window === 'code' && <CodeWindow s={s} dispatch={dispatch} />}
          {s.window === 'people' && <PeopleWindow s={s} dispatch={dispatch} />}
        </main>

        {/* de race en wat er nog moet gebeuren */}
        <aside className="order-2 border-t border-line px-4 py-5 sm:px-6 lg:order-none lg:border-l lg:border-t-0">
          <Race s={s} />
          <Todo s={s} dispatch={dispatch} />
        </aside>
      </div>

      <AnimatePresence>
        {!s.started && <Intro onStart={() => dispatch({ type: 'start' })} />}
        {s.status !== 'playing' && <End s={s} onReset={() => dispatch({ type: 'reset' })} />}
      </AnimatePresence>
    </div>
  )
}

function Speed({ on, label, onClick, children }: { on: boolean; label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} aria-pressed={on} title={label} className={cn('px-2.5 py-1.5', on ? 'bg-btc text-black' : 'text-fg-2 hover:text-fg')}>
      {children}
    </button>
  )
}

/** Twee ketens vanaf blok 74.637, en wat de nacht je kost */
function Race({ s }: { s: State }) {
  const bad = Math.floor(s.bad)
  const good = Math.floor(s.good)
  const u = upgraded(s)
  const max = Math.max(bad, good, 10)
  const row = (label: string, n: number, tone: 'btc' | 'fault', note: string) => (
    <div>
      <div className="flex items-baseline justify-between font-mono text-[11.5px]">
        <span className={tone === 'btc' ? 'text-btc' : 'text-fault'}>{label}</span>
        <span className="tnum text-fg">{n} blok{n === 1 ? '' : 'ken'}</span>
      </div>
      <div className="mt-1 flex h-3 gap-px" aria-hidden>
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={cn('flex-1', i < n ? (tone === 'btc' ? 'bg-btc' : 'bg-fault/80') : 'bg-line/60')} />
        ))}
      </div>
      <p className="mt-0.5 font-mono text-[10.5px] text-fg-3">{note}</p>
    </div>
  )
  return (
    <section aria-label="De race tussen de ketens" className="space-y-4">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-3">de keten</h2>
      {row('foute keten', bad, 'fault', `vanaf blok ${BAD_BLOCK.toLocaleString('nl-NL')}: 184 miljard BTC`)}
      {row('goede keten', good, 'btc', s.released === null ? 'bestaat pas als jouw versie er is' : `miners met ${currentVersion(s)}`)}
      <div>
        <div className="flex justify-between font-mono text-[11.5px]">
          <span className="text-fg-2">rekenkracht op jouw versie</span>
          <span className={cn('tnum', u > 0.5 ? 'text-btc' : 'text-fg')}>{Math.round(u * 100)}%</span>
        </div>
        <div className="relative mt-1 h-2.5 bg-line/60">
          <div className="h-full bg-btc transition-[width] duration-300" style={{ width: `${u * 100}%` }} />
          <div className="absolute -inset-y-1 left-1/2 w-0.5 bg-fg" aria-hidden title="50%" />
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-3 pt-2 font-mono">
        <div className="border border-line px-3 py-2">
          <dt className="text-[10.5px] text-fg-3">vertrouwen in jou</dt>
          <dd className={cn('tnum text-[18px]', s.reputation < 1 ? 'text-fault' : 'text-fg')}>{Math.round(s.reputation * 100)}%</dd>
        </div>
        <div className="border border-line px-3 py-2">
          <dt className="text-[10.5px] text-fg-3">gebruikers vertrokken</dt>
          <dd className="tnum text-[18px] text-fg">
            {leavers(s)} <span className="text-[11px] text-fg-3">/ {USERS}</span>
          </dd>
        </div>
      </dl>
    </section>
  )
}

/** Wat er moet gebeuren, als afvinklijst. Geen uitleg: je ontdekt het zelf. */
function Todo({ s, dispatch }: { s: State; dispatch: (i: Input) => void }) {
  const u = upgraded(s)
  const items: { done: boolean; label: string; go: Window }[] = [
    { done: s.opened.sum, label: 'Zoek uit wat er mis is met blok 74.638', go: 'node' },
    { done: s.released !== null, label: 'Breng een versie uit die het tegenhoudt', go: 'code' },
    { done: u > 0.5, label: 'Krijg meer dan de helft van de rekenkracht mee', go: 'people' },
    { done: s.people.bitwissel.convinced, label: 'Waarschuw de exchange', go: 'people' },
  ]
  return (
    <section className="mt-8" aria-label="Te doen">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-3">te doen</h2>
      <ul className="mt-3 space-y-1.5">
        {items.map((it) => (
          <li key={it.label}>
            <button onClick={() => dispatch({ type: 'open', window: it.go })} className={cn('flex w-full gap-2 text-left text-[13.5px] leading-snug', it.done ? 'text-fg-3 line-through' : 'text-fg hover:text-btc')}>
              <span className={cn('font-mono', it.done ? 'text-btc' : 'text-fg-3')}>{it.done ? '✓' : '·'}</span>
              {it.label}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-6 font-mono text-[10.5px] leading-relaxed text-fg-3">
        echt gebeurd: het blok, de bedragen, de tijden. verzonnen: de mensen en hun aandelen. Wat door jou anders loopt, heet hier <span className="text-fault">wat als</span>.
      </p>
    </section>
  )
}

function Overlay({ children, label }: { children: ReactNode; label: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal
      aria-label={label}
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg/85 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto border border-btc/60 bg-bg-2 px-5 py-7 sm:px-9 sm:py-9">{children}</div>
    </motion.div>
  )
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <Overlay label="Begin">
      <p className="font-mono text-[12px] text-fg-3">zondag 15 augustus 2010 · 18:00 UTC</p>
      <h1 className="mt-3 text-[clamp(1.6rem,5vw,2.4rem)] font-semibold leading-tight">Je bent Satoshi. Je computer staat aan.</h1>
      <p className="mt-4 text-[16px] leading-relaxed text-fg-2">
        Bitcoin is anderhalf jaar oud. Een paar honderd mensen draaien je software. Het is een rustige zondagavond.
      </p>
      <p className="mt-3 text-[16px] leading-relaxed text-fg-2">Nog wel.</p>
      <p className="mt-5 border-l-2 border-btc pl-3 text-[15px] leading-relaxed text-fg">
        Je bent alleen en je kunt maar één ding tegelijk. Elk uur dat het duurt, haken mensen af. Er zijn snelle wegen. Die kosten iets anders.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-5">
        <Button size="lg" onClick={onStart}>
          Ga zitten
        </Button>
        <span className="font-mono text-[11px] text-fg-3">spatie pauze · 1 normaal · 2 snel</span>
      </div>
    </Overlay>
  )
}

function End({ s, onReset }: { s: State; onReset: () => void }) {
  const won = s.status === 'won'
  const v = verdict(s)
  const rows: [string, string, string][] = [
    ['eerste versie online', s.releases > 0 ? `${s.releases} versie${s.releases > 1 ? 's' : ''} nodig` : 'nooit', `${clock(REAL.commitAt)} (in de code)`],
    ['goede keten wint', won ? `${clock(s.wonAt!)} · na ${Math.round(s.wonAt! / 60)} uur` : 'nooit', `bij blok ${REAL.overtakeBlock.toLocaleString('nl-NL')}`],
    ['vertrouwen in jou', `${Math.round(s.reputation * 100)}%`, '—'],
    ['gebruikers vertrokken', `${leavers(s)} van ${USERS}`, '—'],
  ]
  return (
    <Overlay label={won ? 'Gered' : 'Te laat'}>
      <p className={cn('font-mono text-[12px]', v.tone === 'btc' ? 'text-btc' : 'text-fault')}>{won ? 'de foute keten is verdwenen' : 'wat als · geen historisch feit'}</p>
      <h1 className="mt-3 text-[clamp(1.5rem,4.6vw,2.2rem)] font-semibold leading-tight">{v.title}</h1>
      {v.costs.length > 0 ? (
        <ul className="mt-4 space-y-1.5 text-[15px] leading-relaxed text-fg-2">
          {v.costs.map((c) => (
            <li key={c} className="flex gap-2">
              <span className="font-mono text-fault">−</span>
              {c}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-[16px] leading-relaxed text-fg-2">
          {won
            ? 'Jij schreef de regel, maar de miners besloten. Ze draaiden hem omdat ze overtuigd waren, niet omdat het moest. Het duurde er wel langer door.'
            : `Na ${DEADLINE / 60} uur draait nog geen meerderheid een werkende reparatie. In deze wereld is de belofte van 21 miljoen gebroken.`}
        </p>
      )}
      <div className="mt-6 grid grid-cols-[1fr_auto_auto] gap-x-4 gap-y-2 font-mono text-[12.5px]">
        <span className="text-[11px] text-fg-3" />
        <span className="text-[11px] text-btc">jouw nacht</span>
        <span className="text-[11px] text-fg-3">echt</span>
        {rows.map(([a, b, c]) => (
          <Row key={a} a={a} b={b} c={c} />
        ))}
      </div>
      <p className="mt-5 border-l-2 border-line-strong pl-3 text-[13.5px] leading-relaxed text-fg-2">
        Echt gebeurd: er bestond die nacht geen manier om alle nodes te bereiken. Twaalf dagen later bracht Satoshi versie 0.3.11 uit, met een alarmsysteem waarvan alleen hij de sleutel had. Hij heeft het zelf nooit
        gebruikt.
      </p>
      <p className="mt-3 font-mono text-[11.5px] text-fg-3">Er is geen beste afloop. Sneller kost vertrouwen, netter kost gebruikers. Probeer een andere weg.</p>
      <div className="mt-7 flex flex-wrap gap-4">
        <Button onClick={onReset}>Nog een keer</Button>
        <Link to="/" className="self-center font-mono text-[12px] text-fg-3 hover:text-btc">
          terug naar het begin
        </Link>
      </div>
    </Overlay>
  )
}

function Row({ a, b, c }: { a: string; b: string; c: string }) {
  return (
    <>
      <span className="text-fg-2">{a}</span>
      <span className="tnum text-fg">{b}</span>
      <span className="tnum text-fg-3">{c}</span>
    </>
  )
}

