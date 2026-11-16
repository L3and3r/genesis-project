import { AnimatePresence } from 'framer-motion'
import { FastForward, Pause, Play } from 'lucide-react'
import { useCallback, useEffect, useReducer, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { GenesisMark, TerminalPath } from '@/components/layout/HudFrame'
import {
  blockSeconds,
  canBuy,
  canStartPool,
  initialState,
  largest,
  malloryQ,
  myCostPerDay,
  myGhs,
  POOL_COST,
  poolsOpen,
  step,
  TAKEOVER_DAYS,
  totalGhs,
  USERS_GOAL,
  type Input,
  type State,
} from '@/game/era1/engine'
import { HARDWARE, priceAt, type HardwareId } from '@/game/era1/history'
import { MotionToggle } from '@/game/Stage'
import { useGameStore } from '@/store/gameStore'
import { usePlayerStore } from '@/store/playerStore'
import { cn } from '@/utils/cn'
import { End, EventCard, Intro } from './era1/Cards'
import { Command } from './era1/Command'
import { Crisis } from './era1/Crisis'
import { btc, dateOf, duration, hashrate, int, pctOf, usd, wait } from './era1/format'
import { Legend, Ring } from './era1/Ring'

/**
 * Hoofdstuk 03 · Tijdperk 1 · Wapenwedloop (januari 2010 – eerste halving).
 * Spelregels: src/game/era1/engine.ts. Ontwerp en balans: PLAN-SPRINT3.md.
 */
const reducer = (s: State, e: Input | { type: 'reset' }) => (e.type === 'reset' ? initialState(Date.now() % 100_000) : step(s, e))

export function Era1Page() {
  const [s, dispatch] = useReducer(reducer, undefined, () => initialState(Date.now() % 100_000))
  const startChapter = useGameStore((g) => g.startChapter)
  const completeChapter = useGameStore((g) => g.completeChapter)
  const recordDecision = usePlayerStore((p) => p.recordDecision)
  useEffect(() => startChapter('03'), [startChapter])

  // de klok
  useEffect(() => {
    if (s.status !== 'playing') return
    const id = window.setInterval(() => dispatch({ type: 'tick' }), 100)
    return () => clearInterval(id)
  }, [s.status])

  // einde vastleggen
  const recorded = useRef(false)
  useEffect(() => {
    if (s.status !== 'won' || recorded.current) return
    recorded.current = true
    completeChapter('03')
    recordDecision({ id: '03.era1', chapterId: '03', decisionType: 'era-result', selectedOption: `eindstand ${dateOf(s.t)}`, consequences: ['Tijdperk 1 voltooid'] })
  }, [s.status, s.t, completeChapter, recordDecision])

  const act = useCallback((i: Input) => dispatch(i), [])
  useKeys(s, act)

  return (
    <main className="relative flex min-h-dvh flex-col bg-bg sm:p-3">
      <div className="relative flex flex-1 flex-col sm:border sm:border-line-strong">
        <Header s={s} dispatch={act} />
        {s.status === 'intro' && <Intro onStart={() => act({ type: 'start' })} />}
        {(s.status === 'won' || s.status === 'lost') && <End s={s} onRetry={() => { recorded.current = false; dispatch({ type: 'reset' }) }} />}
        {s.status === 'playing' && (s.crisis ? <Crisis s={s} dispatch={act} /> : <Board s={s} dispatch={act} flash={s.found} />)}
        <AnimatePresence mode="wait">{s.status === 'playing' && s.card && <EventCard key={JSON.stringify(s.card).slice(0, 60)} s={s} card={s.card} dispatch={act} />}</AnimatePresence>
      </div>
    </main>
  )
}

function Header({ s, dispatch }: { s: State; dispatch: (i: Input) => void }) {
  const speeds = [
    { v: 0, label: 'Pauze (spatie)', icon: <Pause size={13} /> },
    { v: 1, label: 'Normaal (1)', icon: <Play size={13} /> },
    { v: 2, label: 'Snel (2)', icon: <FastForward size={13} /> },
    {
      v: 3,
      label: 'Zeer snel (3)',
      icon: (
        <span className="flex">
          <FastForward size={13} />
          <FastForward size={13} className="-ml-1.5" />
        </span>
      ),
    },
  ]
  return (
    <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-bg/70 px-4 py-3 sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <Link to="/" aria-label="Naar start">
          <GenesisMark />
        </Link>
        <TerminalPath />
      </div>
      <div className="flex items-center gap-3">
        {s.status === 'playing' && (
          <div role="group" aria-label="Tijdsnelheid" className="flex border border-line">
            {speeds.map((b) => (
              <button
                key={b.v}
                onClick={() => dispatch({ type: 'speed', speed: b.v })}
                aria-label={b.label}
                aria-pressed={s.speed === b.v}
                title={b.label}
                className={cn('flex h-8 w-9 items-center justify-center transition-colors', s.speed === b.v ? 'bg-btc text-black' : 'text-fg-2 hover:text-fg')}
              >
                {b.icon}
              </button>
            ))}
          </div>
        )}
        <MotionToggle />
      </div>
    </header>
  )
}

function Board({ s, dispatch, flash }: { s: State; dispatch: (i: Input) => void; flash: number }) {
  return (
    <div className="grid flex-1 gap-0 lg:grid-cols-[minmax(250px,300px)_1fr_minmax(250px,300px)]">
      <aside className="order-2 border-t border-line p-4 lg:order-1 lg:border-r lg:border-t-0 sm:p-5">
        <You s={s} />
      </aside>
      <section className="order-1 flex flex-col items-center justify-center gap-4 px-4 py-5 lg:order-2" aria-label="Het netwerk">
        <Clock s={s} />
        <Ring s={s} flash={flash} />
        <div className="w-full max-w-sm">
          <Legend s={s} />
        </div>
      </section>
      <aside className="order-3 border-t border-line p-4 lg:border-l lg:border-t-0 sm:p-5">
        <Network s={s} />
      </aside>
      <nav className="order-4 border-t border-line p-3 sm:p-4 lg:col-span-3" aria-label="Acties">
        <Commands s={s} dispatch={dispatch} />
      </nav>
    </div>
  )
}

/** Aftelklok zodra één partij boven de helft zit */
function Clock({ s }: { s: State }) {
  if (s.takeoverDays <= 0) return <div className="h-6" aria-hidden />
  const left = Math.max(0, TAKEOVER_DAYS - s.takeoverDays)
  return (
    <p role="alert" className="tnum h-6 font-mono text-[14px] text-fault">
      {largest(s).name} heeft de meerderheid: nog {left.toLocaleString('nl-NL', { maximumFractionDigits: 1 })} dagen
    </p>
  )
}

function Row({ label, children, sub, accent }: { label: string; children: ReactNode; sub?: ReactNode; accent?: 'btc' | 'fault' }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line/60 py-1.5 font-mono">
      <span className="text-[12px] text-fg-3">{label}</span>
      <span className="text-right">
        <span className={cn('tnum text-[14px]', accent === 'btc' ? 'text-btc' : accent === 'fault' ? 'text-fault' : 'text-fg')}>{children}</span>
        {sub && <span className="block text-[11px] text-fg-3">{sub}</span>}
      </span>
    </div>
  )
}

function You({ s }: { s: State }) {
  const cost = myCostPerDay(s)
  const days = cost > 0 ? s.dollars / cost : Infinity
  const hw = (Object.keys(HARDWARE) as HardwareId[]).filter((k) => s.hw[k] > 0)
  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[12px] text-fg-3">{s.role === 'satoshi' ? 'jij bent satoshi' : 'jij draait een node'}</p>
        <p className="tnum mt-1 font-mono text-[34px] leading-none text-btc">
          {btc(s.btc)} <span className="text-[16px] text-fg-2">BTC</span>
        </p>
        <p className="tnum mt-1 font-mono text-[13px] text-fg-2">≈ {usd((s.btc / 1e8) * s.price)} bij de laatste koers</p>
      </div>
      <div>
        <Row label="spaargeld">{usd(s.dollars)}</Row>
        <Row label="stroom" sub={isFinite(days) ? `genoeg voor ${int(days)} dagen` : undefined} accent={days < 30 ? 'fault' : undefined}>
          {usd(cost)}/dag
        </Row>
        <Row label="rekenkracht" sub={`${pctOf(myGhs(s) / Math.max(1e-9, totalGhs(s)))} van het netwerk`} accent={s.on ? undefined : 'fault'}>
          {s.on ? hashrate(myGhs(s)) : 'uit'}
        </Row>
        <Row label="hardware">{hw.length ? hw.map((k) => `${s.hw[k]}× ${HARDWARE[k].name}`).join(', ') : 'geen'}</Row>
        <Row label="minen">{s.mode === 'solo' ? 'solo' : (s.pools.find((p) => p.id === s.mode)?.name ?? '')}</Row>
        <Row label="reputatie" sub={s.reputation < 3 ? 'vanaf 3: eigen pool' : undefined}>
          <span aria-label={`${s.reputation.toFixed(1)} van 10`}>
            {'▮'.repeat(Math.round(s.reputation))}
            <span className="text-line-strong">{'▮'.repeat(10 - Math.round(s.reputation))}</span>
          </span>
        </Row>
      </div>
      <Log s={s} />
    </div>
  )
}

function Log({ s }: { s: State }) {
  return (
    <div>
      <p className="font-mono text-[12px] text-fg-3">logboek</p>
      <ol className="mt-2 space-y-1 font-mono text-[12px] leading-snug" aria-live="polite">
        {s.log.slice(0, 6).map((l, i) => (
          <li key={l.id} className={cn(l.tone === 'btc' ? 'text-btc' : l.tone === 'fault' ? 'text-fault' : 'text-fg-2', i > 2 && 'opacity-60')}>
            <span className="text-fg-3">{dateOf(l.t).replace(/ \d{4}$/, '')} </span>
            {l.text}
          </li>
        ))}
      </ol>
    </div>
  )
}

function Network({ s }: { s: State }) {
  const p = priceAt(s.t)
  const q = poolsOpen(s) || s.seen.includes('parity') ? malloryQ(s) : null
  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[12px] text-fg-3">gebruikers</p>
        <p className="tnum mt-1 font-mono text-[28px] leading-none text-fg">{int(s.users)}</p>
        <div className="relative mt-2 h-1.5 bg-bg-2" aria-hidden>
          <div className="h-full bg-fg-2 transition-[width] duration-500" style={{ width: `${Math.min(100, (s.users / USERS_GOAL) * 100)}%` }} />
        </div>
        <p className="mt-1 font-mono text-[11px] text-fg-3">
          doel {int(USERS_GOAL)} · vertrouwen {pctOf(s.trust)}
        </p>
      </div>
      <div>
        <Row label="koers" sub={p.label}>
          {p.approx ? '≈ ' : ''}
          {usd(s.price)}
        </Row>
        <Row label="rekenkracht">{hashrate(totalGhs(s))}</Row>
        <Row label="difficulty">{int(s.difficulty)}</Row>
        <Row label="tijd per blok" accent={blockSeconds(s) < 420 ? 'btc' : undefined}>
          {duration(blockSeconds(s))}
        </Row>
        <Row label="beloning">50 BTC</Row>
      </div>
      {q !== null && (
        <div className="border border-line p-3">
          <p className="font-mono text-[12px] text-fg-3">als Mallory nu rekenkracht huurt</p>
          <p className={cn('tnum mt-1 font-mono text-[24px] leading-none', q > 0.3 ? 'text-fault' : q > 0.15 ? 'text-[#e0642f]' : 'text-fg')}>{pctOf(q)}</p>
          <p className="mt-1 text-[12px] leading-snug text-fg-3">Meer eerlijke rekenkracht maakt haar kleiner. Een pool boven de helft geeft haar alles.</p>
        </div>
      )}
    </div>
  )
}

function Commands({ s, dispatch }: { s: State; dispatch: (i: Input) => void }) {
  const hwCmd = (id: HardwareId, k: string) => {
    const h = HARDWARE[id]
    const available = s.t >= h.from
    return (
      <Command
        key={id}
        k={k}
        label={`koop ${h.name.toLowerCase()}`}
        hint={!available ? `vanaf ${dateOf(h.from)}` : `$${h.price} · +${hashrate(h.ghs)} · ${usd((h.watt * 24 * 0.15) / 1000)}/dag`}
        disabled={!canBuy(s, id)}
        onClick={() => dispatch({ type: 'buy', hw: id })}
      />
    )
  }
  const mine = s.pools.find((p) => p.id === 'mine')
  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        {hwCmd('cpu', 'C')}
        {hwCmd('gpu', 'G')}
        {hwCmd('fpga', 'P')}
        <Command k="V" label="verkoop 25% BTC" hint={s.btc > 0 ? `≈ ${usd((s.btc / 4 / 1e8) * s.price)}` : 'je hebt geen BTC'} disabled={s.btc <= 0} onClick={() => dispatch({ type: 'sell', fraction: 0.25 })} />
        <Command k="U" label={s.on ? 'zet miners uit' : 'zet miners aan'} hint={s.on ? 'bespaar stroom' : 'weer minen'} active={!s.on} onClick={() => dispatch({ type: 'toggle' })} />
        <Command
          k="T"
          label="vertel erover"
          hint={s.t < s.tellReadyAt ? `weer over ${wait(s.tellReadyAt - s.t)}` : 'meer gebruikers, meer reputatie'}
          disabled={s.t < s.tellReadyAt}
          onClick={() => dispatch({ type: 'tell' })}
        />
        <Command
          k="W"
          label="waarschuw de community"
          hint={!poolsOpen(s) ? 'zodra er pools zijn' : s.t < s.warnReadyAt ? `weer over ${wait(s.warnReadyAt - s.t)}` : `${topPool(s)} verliest miners`}
          disabled={!poolsOpen(s) || s.t < s.warnReadyAt}
          onClick={() => dispatch({ type: 'warn' })}
        />
        {mine ? (
          <Command k="E" label={s.poolCapped ? 'open jouw pool' : 'begrens jouw pool'} hint={s.poolCapped ? 'neemt nu geen nieuwe miners aan' : 'stop met nieuwe miners aannemen'} active={s.poolCapped} onClick={() => dispatch({ type: 'capPool' })} />
        ) : (
          <Command
            k="E"
            label="begin een eigen pool"
            hint={!poolsOpen(s) ? 'zodra er pools zijn' : s.reputation < 3 ? 'reputatie 3 nodig' : `$${POOL_COST}`}
            disabled={!canStartPool(s)}
            onClick={() => dispatch({ type: 'startPool' })}
          />
        )}
      </div>
      {poolsOpen(s) && (
        <div role="radiogroup" aria-label="Waar je mint" className="flex flex-wrap items-center gap-2 font-mono text-[12px]">
          <span className="text-fg-3">mine bij:</span>
          {[{ id: 'solo' as const, name: 'solo', fee: 0 }, ...s.pools].map((p) => (
            <button
              key={p.id}
              role="radio"
              aria-checked={s.mode === p.id}
              onClick={() => dispatch({ type: 'pool', mode: p.id })}
              className={cn('border px-2.5 py-1 transition-colors', s.mode === p.id ? 'border-btc bg-btc text-black' : 'border-line text-fg-2 hover:border-fg-3 hover:text-fg')}
            >
              {p.name}
              {p.fee > 0 && <span className={s.mode === p.id ? 'text-black/70' : 'text-fg-3'}> {Math.round(p.fee * 100)}%</span>}
            </button>
          ))}
          <span className="text-fg-3">solo: wisselvallig · pool: elke dag een beetje</span>
        </div>
      )}
    </div>
  )
}

const topPool = (s: State) => [...s.pools].sort((a, b) => b.ghs - a.ghs)[0]?.name ?? 'de grootste pool'

/** Sneltoetsen: spatie pauze, 1-3 snelheid, letters voor acties */
function useKeys(s: State, dispatch: (i: Input) => void) {
  const ref = useRef(s)
  useEffect(() => {
    ref.current = s
  }, [s])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return
      const st = ref.current
      if (st.status !== 'playing' || st.card) return
      const key = e.key.toLowerCase()
      if (key === ' ' && t?.tagName !== 'BUTTON') {
        e.preventDefault()
        dispatch({ type: 'speed', speed: st.speed === 0 ? 1 : 0 })
        return
      }
      if (['1', '2', '3'].includes(key)) return dispatch({ type: 'speed', speed: Number(key) })
      if (st.crisis) {
        const map: Record<string, 'fix' | 'forum' | 'list' | 'miners' | 'alert'> = { r: 'fix', f: 'forum', m: 'list', b: 'miners', a: 'alert' }
        if (map[key]) dispatch({ type: 'crisis', action: map[key] })
        return
      }
      const actions: Record<string, Input> = {
        c: { type: 'buy', hw: 'cpu' },
        g: { type: 'buy', hw: 'gpu' },
        p: { type: 'buy', hw: 'fpga' },
        v: { type: 'sell', fraction: 0.25 },
        u: { type: 'toggle' },
        t: { type: 'tell' },
        w: { type: 'warn' },
        e: st.pools.some((p) => p.id === 'mine') ? { type: 'capPool' } : { type: 'startPool' },
      }
      if (actions[key]) dispatch(actions[key])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dispatch])
}
