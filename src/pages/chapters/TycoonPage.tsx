import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Cpu, FastForward, Gift, Megaphone, Pause, Play, Power, RotateCcw } from 'lucide-react'
import { useEffect, useReducer, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import { GenesisMark } from '@/components/layout/HudFrame'
import { MotionToggle } from '@/game/Stage'
import {
  blockSeconds,
  choiceLabel,
  CPU_PRICE,
  decentralisation,
  EVENTS,
  GIFT,
  GOAL,
  goalMet,
  initialState,
  myHashrate,
  nodes,
  SAT,
  step,
  totalHashrate,
  type State,
} from '@/game/tycoon/engine'
import { useGameStore } from '@/store/gameStore'
import { DifficultyLesson, GenesisHashing, OutcomeCard, Quiz } from './tycoonLessons'
import { usePlayerStore } from '@/store/playerStore'
import { cn } from '@/utils/cn'
import { formatInt } from '@/utils/format'

/**
 * Hoofdstuk 02 · Genesis Tycoon (januari – oktober 2009).
 * Jij start het netwerk en laat het groeien. Blokken komen vanzelf; jij kiest waar je in investeert.
 * Win je door alles zelf te minen, dan heb je verloren: het doel is een netwerk zonder baas.
 * Spelregels: src/game/tycoon/engine.ts.
 */
const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec']
const dateOf = (t: number) => {
  const d = new Date(Date.UTC(2009, 0, 3) + t * 60_000)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} 2009`
}
const btcOf = (sats: number) => formatInt(Math.floor(sats / SAT))
const mhs = (hs: number) => `${(hs / 1e6).toLocaleString('nl-NL', { maximumFractionDigits: 0 })} MH/s`
const minutes = (sec: number) => (sec === Infinity ? '—' : sec >= 3600 ? `${(sec / 3600).toLocaleString('nl-NL', { maximumFractionDigits: 1 })} uur` : `${Math.round(sec / 60)} min`)

const reducer = (s: State, e: Parameters<typeof step>[1]) => step(s, e)

export function TycoonPage() {
  const navigate = useNavigate()
  const startChapter = useGameStore((s) => s.startChapter)
  const completeChapter = useGameStore((s) => s.completeChapter)
  const recordDecision = usePlayerStore((s) => s.recordDecision)
  const [s, dispatch] = useReducer(reducer, undefined, () => initialState(Date.now() % 100000))
  useEffect(() => startChapter('02'), [startChapter])

  useEffect(() => {
    const id = window.setInterval(() => dispatch({ type: 'tick' }), 100)
    return () => clearInterval(id)
  }, [])

  const [hashing, setHashing] = useState(false)
  const [quizScore, setQuizScore] = useState<number | null>(null)
  const won = s.ended && goalMet(s)
  useEffect(() => {
    if (quizScore === null) return
    recordDecision({
      id: '02.quiz',
      chapterId: '02',
      decisionType: 'quiz',
      selectedOption: `${quizScore}/3 goed`,
      consequences: [],
    })
  }, [quizScore, recordDecision])
  useEffect(() => {
    if (!won) return
    recordDecision({
      id: '02.network',
      chapterId: '02',
      decisionType: 'tycoon-result',
      selectedOption: `${nodes(s)} computers · ${Math.round(decentralisation(s) * 100)}% bij anderen`,
      consequences: ['Hoofdstuk 02 voltooid'],
    })
    completeChapter('02')
  }, [won, s, recordDecision, completeChapter])

  const event = s.pendingEvent ? EVENTS.find((e) => e.id === s.pendingEvent)! : null
  const dec = decentralisation(s)
  const cooldown = Math.max(0, s.recruitReadyAt - s.t)
  const giftWait = Math.max(0, s.giftReadyAt - s.t)
  const wait = (m: number) => (m >= 24 * 60 ? `nog ${Math.ceil(m / 1440)} dag${Math.ceil(m / 1440) > 1 ? 'en' : ''}` : `nog ${Math.ceil(m / 60)} uur`)

  return (
    <main className="relative flex min-h-dvh flex-col bg-bg sm:p-3">
      <div className="relative flex flex-1 flex-col sm:border sm:border-line-strong">
      {/* bovenbalk */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-6">
        <div className="flex items-center gap-4">
          <Link to="/" aria-label="Naar start">
            <GenesisMark />
          </Link>
          <div className="tnum font-mono text-[18px] text-fg sm:text-[22px]" aria-label="Datum">
            {dateOf(s.t)}
          </div>
          <div role="group" aria-label="Tijdsnelheid" className="flex border border-line">
            {[
              { v: 0, label: 'Pauze', icon: <Pause size={13} /> },
              { v: 1, label: 'Normaal', icon: <Play size={13} /> },
              { v: 2, label: 'Snel', icon: <FastForward size={13} /> },
              {
                v: 3,
                label: 'Zeer snel',
                icon: (
                  <span className="flex">
                    <FastForward size={13} />
                    <FastForward size={13} className="-ml-1.5" />
                  </span>
                ),
              },
            ].map((b) => (
              <button
                key={b.v}
                onClick={() => dispatch({ type: 'speed', speed: b.v })}
                aria-pressed={s.speed === b.v}
                aria-label={b.label}
                title={b.label}
                className={cn('flex h-8 w-9 items-center justify-center', s.speed === b.v ? 'bg-btc text-black' : 'text-fg-2 hover:text-fg')}
              >
                {b.icon}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span className="text-fg-3">DOEL</span>
          <Goal label="computers" value={`${nodes(s)}/${GOAL.nodes}`} ok={nodes(s) >= GOAL.nodes} />
          <Goal label="bij anderen" value={`${Math.round(dec * 100)}%`} ok={dec >= GOAL.decentralisation} />
          <MotionToggle />
        </div>
      </header>

      <div className="grid flex-1 grid-cols-[minmax(0,1fr)] gap-4 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {/* netwerkkaart */}
        <section className="relative flex min-h-[18rem] min-w-0 flex-col border border-line bg-bg-2/60">
          <NetworkMap s={s} />
          <div className="flex items-center gap-1 overflow-hidden border-t border-line px-3 py-2" aria-label="Laatste blokken (oranje = van jou)">
            <span className="mr-2 font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">blokken</span>
            {s.recent.slice(0, 24).map((mine, i) => (
              <span key={`${s.height}-${i}`} className={cn('h-3 w-3 shrink-0', mine ? 'bg-btc' : 'bg-fg-3/60')} />
            ))}
          </div>
        </section>

        {/* cijfers */}
        <aside className="grid grid-cols-2 content-start gap-2 lg:grid-cols-1">
          <Stat label="Blokhoogte" value={formatInt(s.height)} />
          <Stat label="Jouw BTC" value={btcOf(s.btc)} accent />
          <Stat label="Dollars" value={`$${s.dollars.toLocaleString('nl-NL', { maximumFractionDigits: 2 })}`} />
          <Stat label="Rekenkracht" value={mhs(totalHashrate(s))} sub={`jij: ${mhs(myHashrate(s))}`} />
          <Stat label="Tijd per blok" value={minutes(blockSeconds(s))} sub="doel: 10 min" />
          <Stat label="Difficulty" value={s.difficulty.toLocaleString('nl-NL', { maximumFractionDigits: 2 })} />
          <Meter value={dec} />
        </aside>
      </div>

      {/* acties */}
      <footer className="grid grid-cols-2 gap-2 border-t border-line p-3 sm:grid-cols-4 sm:p-4">
        <ActionCard
          icon={<Cpu size={18} />}
          title="Koop een CPU"
          cost={`$${CPU_PRICE}`}
          effect="+2 MH/s voor jou"
          disabled={s.dollars < CPU_PRICE || !s.started}
          onClick={() => dispatch({ type: 'buyCpu' })}
        />
        <ActionCard
          icon={<Megaphone size={18} />}
          title="Vertel erover"
          cost={cooldown > 0 ? wait(cooldown) : 'gratis'}
          effect="kans op een nieuwe gebruiker"
          disabled={cooldown > 0 || !s.started}
          onClick={() => dispatch({ type: 'recruit' })}
        />
        <ActionCard
          icon={<Gift size={18} />}
          title="Geef 50 BTC weg"
          cost={giftWait > 0 ? wait(giftWait) : `${btcOf(GIFT)} BTC`}
          effect="+1 computer, zeker"
          disabled={s.btc < GIFT || giftWait > 0 || !s.started}
          onClick={() => dispatch({ type: 'gift' })}
        />
        <ActionCard
          icon={<Power size={18} />}
          title={s.myMining ? 'Zet je CPU’s uit' : 'Zet je CPU’s aan'}
          cost={`${s.myCpus} CPU`}
          effect={s.myMining ? 'anderen minen meer' : 'jij verdient weer'}
          disabled={!s.started}
          onClick={() => dispatch({ type: 'toggleMining' })}
        />
      </footer>

      {/* gebeurtenissen */}
      <div className="pointer-events-none fixed bottom-28 left-4 z-30 flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-1.5 sm:bottom-24" aria-live="polite">
        <AnimatePresence initial={false}>
          {s.log.slice(0, 3).map((l) => (
            <motion.div
              key={l.id}
              layout
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className={cn('border bg-bg/95 px-3 py-1.5 text-[12.5px]', l.tone === 'btc' ? 'border-btc/60 text-fg' : l.tone === 'fault' ? 'border-fault/60 text-fault' : 'border-line text-fg-2')}
            >
              {l.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* start */}
      <AnimatePresence>
        {!s.started && (
          <Overlay key="start">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-btc">3 januari 2009 · 18:15 UTC</div>
            {hashing ? (
              <div className="mt-5">
                <GenesisHashing onDone={() => dispatch({ type: 'start' })} />
              </div>
            ) : (
              <>
                <h1 className="mt-3 text-[clamp(2rem,6vw,3.2rem)] font-semibold leading-tight tracking-[-0.01em]">Jij bent Satoshi.</h1>
                <p className="mt-3 text-[17px] text-fg-2">
                  Doel: <span className="text-fg">10 computers</span>, en jij minder dan de helft van de rekenkracht.
                </p>
                <div className="mt-8">
                  <Button size="lg" onClick={() => setHashing(true)} icon={<ArrowRight size={15} />}>
                    Mine het genesis block
                  </Button>
                </div>
              </>
            )}
          </Overlay>
        )}

        {event && (
          <Overlay key={event.id}>
            <div className={cn('font-mono text-[10.5px] uppercase tracking-[0.2em]', event.kind === 'history' ? 'text-btc' : 'text-fault')}>
              {event.kind === 'history' ? `Echt gebeurd · ${event.date}` : `Wat als · ${event.date}`}
            </div>
            <p className="mt-4 text-balance text-[clamp(1.3rem,3.5vw,1.9rem)] font-medium leading-snug">{event.text}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {event.choices.map((c, i) => (
                <Button key={c.id} size="lg" variant={i === 0 ? undefined : 'ghost'} onClick={() => dispatch({ type: 'choose', event: event.id, choice: c.id })}>
                  {choiceLabel(s, c)}
                </Button>
              ))}
            </div>
          </Overlay>
        )}

        {s.lesson && (
          <Overlay key="lesson">
            <DifficultyLesson lesson={s.lesson} onDone={() => dispatch({ type: 'dismiss' })} />
          </Overlay>
        )}

        {s.outcome && (
          <Overlay key="outcome">
            <OutcomeCard outcome={s.outcome} onDone={() => dispatch({ type: 'dismiss' })} />
          </Overlay>
        )}

        {s.ended && quizScore === null && (
          <Overlay key="quiz">
            <Quiz onDone={setQuizScore} />
          </Overlay>
        )}

        {s.ended && quizScore !== null && (
          <Overlay key="end">
            <div className={cn('font-mono text-[11px] uppercase tracking-[0.2em]', won ? 'text-btc' : 'text-fault')}>{won ? 'Hoofdstuk 02 voltooid' : 'Doel niet gehaald'}</div>
            <h1 className="mt-3 text-[clamp(2rem,6vw,3.2rem)] font-semibold leading-tight tracking-[-0.01em]">{won ? 'Een netwerk zonder baas.' : 'Nog te veel van jou.'}</h1>
            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              <Stat label="Computers" value={String(nodes(s))} />
              <Stat label="Bij anderen" value={`${Math.round(dec * 100)}%`} />
              <Stat label="Jouw BTC" value={btcOf(s.btc)} />
            </div>
            <p className="mt-4 font-mono text-[12px] text-fg-2">Snelle check: {quizScore} van 3 goed</p>
            <div className="mt-8 flex flex-col items-center gap-3">
              {won ? (
                <Button size="lg" onClick={() => navigate('/chapter/03/play')} icon={<ArrowRight size={15} />}>
                  Verder: de wapenwedloop
                </Button>
              ) : (
                <Button size="lg" onClick={() => window.location.reload()} icon={<RotateCcw size={15} />}>
                  Opnieuw
                </Button>
              )}
              {won && (
                <Link to="/control-room" className="font-mono text-[11px] text-fg-3 hover:text-btc">
                  of naar de Control Room
                </Link>
              )}
            </div>
          </Overlay>
        )}
      </AnimatePresence>
      </div>
    </main>
  )
}

function Overlay({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-bg/85 px-4">
      <motion.div initial={{ y: 12, scale: 0.98 }} animate={{ y: 0, scale: 1 }} className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto border border-line-strong bg-bg-2 px-5 py-7 text-center sm:px-10 sm:py-8">
        {children}
      </motion.div>
    </motion.div>
  )
}

function Goal({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return (
    <span className={cn('border px-2 py-1', ok ? 'border-btc bg-btc/15 text-btc' : 'border-line text-fg-2')}>
      <span className="tnum text-fg">{value}</span> {label}
    </span>
  )
}

function Stat({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="border border-line bg-bg-2/60 px-3 py-2">
      <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fg-3">{label}</div>
      <div className={cn('tnum mt-0.5 font-mono text-[20px] leading-tight', accent ? 'text-btc' : 'text-fg')}>{value}</div>
      {sub && <div className="font-mono text-[10px] text-fg-3">{sub}</div>}
    </div>
  )
}

function Meter({ value }: { value: number }) {
  return (
    <div className="col-span-2 border border-line bg-bg-2/60 px-3 py-2 lg:col-span-1">
      <div className="flex justify-between font-mono text-[9.5px] uppercase tracking-[0.16em] text-fg-3">
        <span>Decentralisatie</span>
        <span className={value >= GOAL.decentralisation ? 'text-btc' : 'text-fault'}>{Math.round(value * 100)}%</span>
      </div>
      <div className="relative mt-2 h-2.5 bg-line" role="meter" aria-label="Decentralisatie" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}>
        <div className={cn('h-full transition-[width] duration-500', value >= GOAL.decentralisation ? 'bg-btc' : 'bg-fault')} style={{ width: `${value * 100}%` }} />
        <span aria-hidden className="absolute -top-1 bottom-[-4px] w-px bg-fg" style={{ left: `${GOAL.decentralisation * 100}%` }} />
      </div>
    </div>
  )
}

function ActionCard({ icon, title, cost, effect, disabled, onClick }: { icon: ReactNode; title: string; cost: string; effect: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="group flex items-start gap-3 border border-line-strong bg-bg-2 p-3 text-left transition-colors hover:border-btc disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line-strong"
    >
      <span className="mt-0.5 text-btc">{icon}</span>
      <span className="min-w-0">
        <span className="block text-[14px] font-medium text-fg">{title}</span>
        <span className="block font-mono text-[11px] text-btc">{cost}</span>
        <span className="block text-[12px] text-fg-3">{effect}</span>
      </span>
    </button>
  )
}

/** Netwerkkaart: jij in het midden, anderen in ringen eromheen; elk nieuw blok flitst bij wie het vond. */
function NetworkMap({ s }: { s: State }) {
  const W = 600
  const H = 380
  const cx = W / 2
  const cy = H / 2
  const pos = (i: number) => {
    const ring = Math.floor(i / 8)
    const a = (i % 8) * (Math.PI / 4) + ring * (Math.PI / 8) - Math.PI / 2
    const r = 95 + ring * 55
    return { x: cx + Math.cos(a) * r * 1.35, y: cy + Math.sin(a) * r * 0.85 }
  }
  // Meer dan drie ringen past niet: de rest tellen we als "+N".
  const shown = s.others.slice(0, 24)
  const more = s.others.length - shown.length
  const lastMine = s.recent[0]
  const lastOther = shown.length ? s.height % shown.length : 0
  const flashAt = lastMine || shown.length === 0 ? { x: cx, y: cy } : pos(lastOther)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full flex-1" role="img" aria-label={`Netwerk met ${nodes(s)} computers`}>
      {shown.map((m, i) => {
        const p = pos(i)
        const q = i < 8 ? { x: cx, y: cy } : pos(i - 8)
        return <line key={`l${m.id}`} x1={q.x} y1={q.y} x2={p.x} y2={p.y} stroke="#f7931a" strokeOpacity={0.25} />
      })}
      {s.started && (
        <motion.circle
          key={`flash-${s.height}`}
          cx={flashAt.x}
          cy={flashAt.y}
          initial={{ r: 8, opacity: 0.9 }}
          animate={{ r: 46, opacity: 0 }}
          transition={{ duration: 0.8 }}
          fill="none"
          stroke="#f7931a"
          strokeWidth={2}
        />
      )}
      {shown.map((m, i) => {
        const p = pos(i)
        return (
          <motion.g key={m.id} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ originX: `${p.x}px`, originY: `${p.y}px` }}>
            <rect x={p.x - 9} y={p.y - 7} width={18} height={13} fill="#1c1309" stroke="#ffd9a3" strokeWidth={1.3} />
            <rect x={p.x - 4} y={p.y + 6} width={8} height={2} fill="#ffd9a3" />
            <text x={p.x} y={p.y + 22} textAnchor="middle" className="fill-fg-3 font-mono text-[9px]">
              {m.name}
            </text>
          </motion.g>
        )
      })}
      {more > 0 && (
        <text x={W - 12} y={H - 12} textAnchor="end" className="fill-fg-2 font-mono text-[11px]">
          +{more} computers
        </text>
      )}
      {/* jij */}
      <g opacity={s.myMining ? 1 : 0.45}>
        <rect x={cx - 18} y={cy - 14} width={36} height={26} fill="#f7931a" />
        <rect x={cx - 8} y={cy + 12} width={16} height={4} fill="#f7931a" />
        <text x={cx} y={cy + 3} textAnchor="middle" className="fill-black font-mono text-[10px] font-semibold">
          {s.myCpus}×
        </text>
        <text x={cx} y={cy + 32} textAnchor="middle" className="fill-fg font-mono text-[10px]">
          Jij{s.myMining ? '' : ' (uit)'}
        </text>
      </g>
    </svg>
  )
}
