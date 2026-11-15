import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Hourglass, Monitor, RotateCcw, Search } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import { Narration } from '@/game/Narration'
import { Stage } from '@/game/Stage'
import { PointerHint } from '@/game/TapTarget'
import { attackerSuccessProbability } from '@/simulation/governance/attack'
import { useGameStore } from '@/store/gameStore'
import { cn } from '@/utils/cn'

/**
 * Level 3 · De race (whitepaper §5 en §11). Twee momenten:
 * 1. twee blokken tegelijk: de computers splitsen, het volgende blok beslist, iedereen volgt de langste keten;
 * 2. Bob wacht blokken af: de kans dat Mallory (10% rekenkracht) de betaling terugdraait,
 *    berekend met de formule uit de whitepaper, zakt met elk blok.
 */
type Branch = 'a' | 'b'
const COMPUTERS: Branch[] = ['a', 'a', 'a', 'a', 'b', 'b'] // 4 van de 6 zagen blok 4a eerst
const MALLORY_SHARE = 0.1
const SAFE = 0.01

type Phase = 'split' | 'resolved' | 'wait' | 'safe' | 'end'

const pct = (p: number) =>
  p >= 0.995 ? '100%' : p >= 0.01 ? `${Math.round(p * 100)}%` : `${(p * 100).toLocaleString('nl-NL', { maximumFractionDigits: 2 })}%`

export function Level3Page() {
  const navigate = useNavigate()
  const recordLevel = useGameStore((s) => s.recordLevel)
  const completeSection = useGameStore((s) => s.completeSection)
  const startChapter = useGameStore((s) => s.startChapter)
  const completeChapter = useGameStore((s) => s.completeChapter)
  const [phase, setPhase] = useState<Phase>('split')
  const [winner, setWinner] = useState<Branch | null>(null)
  const [confirmations, setConfirmations] = useState(0)
  useEffect(() => startChapter('01'), [startChapter])

  const chance = attackerSuccessProbability(MALLORY_SHARE, confirmations)

  useEffect(() => {
    if (phase !== 'safe') return
    recordLevel('3', 3)
    completeSection(5)
    completeSection(11)
    // level 3 sluit hoofdstuk 01 af; levels 4–6 zijn extra
    completeChapter('01')
  }, [phase, recordLevel, completeSection, completeChapter])

  const mineNext = () => {
    // wie het volgende blok vindt is toeval, gewogen naar het aantal computers per tak
    const w = COMPUTERS[Math.floor(Math.random() * COMPUTERS.length)]
    setWinner(w)
    setPhase('resolved')
  }
  const waitBlock = () => {
    const z = confirmations + 1
    setConfirmations(z)
    if (attackerSuccessProbability(MALLORY_SHARE, z) < SAFE) setPhase('safe')
  }
  const replay = () => {
    setWinner(null)
    setConfirmations(0)
    setPhase('split')
  }

  const LINES: Record<Exclude<Phase, 'end'>, { line: ReactNode; prompt?: string }> = {
    split: { line: <>Twee miners vinden <span className="text-btc">tegelijk</span> blok 4.</>, prompt: 'Tik op Zoek voor het volgende blok' },
    resolved: { line: <>Blok 5 hangt aan tak {winner?.toUpperCase()}. <span className="text-btc">Iedereen stapt over.</span></> },
    wait: { line: <>Mallory betaalt Bob. Wanneer is het <span className="text-btc">echt</span> van hem?</>, prompt: 'Tik op Wacht een blok' },
    safe: { line: <>Na {confirmations} blokken: <span className="text-btc">minder dan 1 op 100</span>.</> },
  }

  return (
    <Stage left={<span className="hidden font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3 sm:inline">Level 3 · De race</span>}>
      <AnimatePresence mode="wait">
        {phase !== 'end' ? (
          <motion.section key="play" exit={{ opacity: 0, transition: { duration: 0.4 } }} className="flex flex-1 flex-col items-center justify-center gap-10 py-6 sm:gap-14">
            <Narration k={phase === 'wait' && confirmations > 0 ? `wait-${confirmations}` : phase} line={LINES[phase].line} prompt={LINES[phase].prompt} />

            {(phase === 'split' || phase === 'resolved') && <Fork winner={winner} />}

            {phase === 'split' && <SearchButton onTap={mineNext} />}

            {(phase === 'wait' || phase === 'safe') && (
              <div className="flex w-full max-w-md flex-col items-center gap-6">
                <div className="text-center">
                  <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3">Kans dat Mallory het terugdraait</div>
                  <motion.div
                    key={confirmations}
                    initial={{ scale: 1.15, opacity: 0.6 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={cn('tnum mt-2 font-mono text-[clamp(3rem,10vw,5rem)] font-semibold leading-none', chance < SAFE ? 'text-btc' : 'text-fault')}
                  >
                    {pct(chance)}
                  </motion.div>
                  <div className="mx-auto mt-3 h-2 w-64 max-w-full bg-line" aria-hidden>
                    <div className={cn('h-full transition-[width] duration-500', chance < SAFE ? 'bg-btc' : 'bg-fault')} style={{ width: `${Math.max(1, chance * 100)}%` }} />
                  </div>
                  <div className="mt-2 font-mono text-[11px] text-fg-3">Mallory heeft 10% van alle rekenkracht</div>
                </div>

                <div className="flex items-center gap-1.5" aria-label={`${confirmations} blokken gewacht`}>
                  <span className="mr-1 border border-btc bg-btc/20 px-1.5 py-1 font-mono text-[10px] text-fg">Bob</span>
                  {Array.from({ length: confirmations }, (_, i) => (
                    <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} className="h-7 w-7 border border-btc bg-btc/80" />
                  ))}
                </div>

                {phase === 'wait' && (
                  <button
                    onClick={waitBlock}
                    aria-label="Wacht een blok"
                    className="relative flex h-14 items-center gap-3 border-2 border-btc bg-btc/10 px-7 font-mono text-[14px] uppercase tracking-[0.2em] text-btc transition-colors hover:bg-btc hover:text-black"
                  >
                    <PointerHint />
                    <Hourglass size={17} /> Wacht een blok
                  </button>
                )}
              </div>
            )}

            {(phase === 'resolved' || phase === 'safe') && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
                <Button size="lg" onClick={() => setPhase(phase === 'resolved' ? 'wait' : 'end')} icon={<ArrowRight size={15} />}>
                  Verder
                </Button>
              </motion.div>
            )}
          </motion.section>
        ) : (
          <motion.section
            key="end"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center gap-6 py-8 text-center"
          >
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-btc">Hoofdstuk 01 voltooid</div>
            <h1 className="text-[clamp(2.2rem,6vw,3.4rem)] font-semibold leading-none tracking-[-0.01em]">Niemand hoeft te stemmen.</h1>
            <p className="text-balance text-[18px] leading-snug text-fg-2">
              Iedereen volgt de keten met het meeste werk. En hoe meer blokken er op je betaling liggen, <span className="text-fg">hoe zekerder hij is</span>.
            </p>
            <div className="mt-4 flex flex-col items-center gap-4">
              <Button size="lg" onClick={() => navigate('/chapter/02/play')} icon={<ArrowRight size={15} />}>
                Hoofdstuk 02 · Jij bent Satoshi
              </Button>
              <Link to="/level/4" className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-2 hover:text-btc">
                Of speel eerst de extra levels (4–6)
              </Link>
              <div className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3">
                <button onClick={replay} className="inline-flex items-center gap-1.5 uppercase hover:text-fg">
                  <RotateCcw size={11} /> Opnieuw
                </button>
                <Link to="/chapter/01/play/11" className="hover:text-fg">
                  Hoe werkt het echt?
                </Link>
                <Link to="/" className="hover:text-fg">
                  Start
                </Link>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </Stage>
  )
}

function SearchButton({ onTap }: { onTap: () => void }) {
  return (
    <button
      onClick={onTap}
      aria-label="Zoek het volgende blok"
      className="relative flex h-14 items-center gap-3 border-2 border-btc bg-btc/10 px-8 font-mono text-[14px] uppercase tracking-[0.2em] text-btc transition-colors hover:bg-btc hover:text-black"
    >
      <PointerHint />
      <Search size={17} /> Zoek
    </button>
  )
}

function Box({ label, tone }: { label: string; tone: 'ok' | 'win' | 'lose' | 'plain' }) {
  return (
    <motion.span
      layout
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: tone === 'lose' ? 0.45 : 1 }}
      className={cn(
        'flex h-12 w-12 shrink-0 items-center justify-center border font-mono text-[12px] sm:h-14 sm:w-14',
        tone === 'win' ? 'border-btc bg-btc text-black' : tone === 'lose' ? 'border-dashed border-fault text-fault line-through' : tone === 'ok' ? 'border-btc/70 bg-bg-2 text-fg' : 'border-line-strong bg-bg-2 text-fg-2',
      )}
    >
      {label}
    </motion.span>
  )
}

/** Keten die zich splitst in tak A en B, met de computers die elke tak volgen. */
function Fork({ winner }: { winner: Branch | null }) {
  const branchRow = (b: Branch) => {
    const lose = winner !== null && winner !== b
    return (
      <div className="flex items-center gap-2">
        <span aria-hidden className={cn('h-0.5 w-5', lose ? 'bg-fault/50' : 'bg-btc/70')} />
        <Box label={`4${b.toUpperCase()}`} tone={lose ? 'lose' : 'ok'} />
        {winner === b && (
          <>
            <span aria-hidden className="h-0.5 w-3 bg-btc" />
            <Box label="5" tone="win" />
          </>
        )}
      </div>
    )
  }
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-8">
      <div className="flex items-center gap-2">
        {['1', '2', '3'].map((n, i) => (
          <span key={n} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden className="h-0.5 w-3 bg-btc/70" />}
            <Box label={n} tone="plain" />
          </span>
        ))}
        <div className="flex flex-col gap-3">
          {branchRow('a')}
          {branchRow('b')}
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3" aria-label="Computers in het netwerk">
        {COMPUTERS.map((b, i) => {
          const follows = winner ?? b
          const switched = winner !== null && b !== winner
          return (
            <motion.div key={i} layout className="flex w-14 flex-col items-center gap-1">
              <Monitor size={26} className={cn('transition-colors', switched ? 'text-btc' : 'text-fg-2')} />
              <span className={cn('font-mono text-[10px] uppercase tracking-[0.12em]', switched ? 'text-btc' : 'text-fg-3')}>
                {switched ? 'stapt over' : `tak ${follows.toUpperCase()}`}
              </span>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
