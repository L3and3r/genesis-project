import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, RotateCcw, Search } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import { Actor } from '@/game/Actor'
import { ChoiceCards } from '@/game/ChoiceCards'
import { Coin } from '@/game/Coin'
import { Narration } from '@/game/Narration'
import { Stage } from '@/game/Stage'
import { PointerHint } from '@/game/TapTarget'
import { incentiveComparison } from '@/simulation/governance/attack'
import { useGameStore } from '@/store/gameStore'
import { SATS_PER_BTC } from '@/utils/btcAmount'
import { cn } from '@/utils/cn'
import { formatInt } from '@/utils/format'

/**
 * Level 4 · De beloning (whitepaper §6).
 * 1. Je vindt een blok en krijgt 50 nieuwe munten.
 * 2. Mallory vraagt je (30% rekenkracht) haar te helpen 1.000 BTC terug te stelen.
 * 3. De verwachte opbrengst van beide keuzes, berekend met het model uit §6/§11.
 */
const SHARE = 0.3
const BLOCKS = 144 // ±1 dag
const REWARD = 50 * SATS_PER_BTC
const STAKE = 1_000 * SATS_PER_BTC
const CONFIRMATIONS = 6
const R = incentiveComparison({ share: SHARE, blocks: BLOCKS, rewardSats: REWARD, stakeSats: STAKE, confirmations: CONFIRMATIONS })
const btc = (sats: number) => formatInt(Math.round(sats / SATS_PER_BTC))
const RATIO = Math.round(R.honest / R.attack)

type Phase = 'find' | 'found' | 'offer' | 'reveal' | 'end'

export function Level4Page() {
  const navigate = useNavigate()
  const recordLevel = useGameStore((s) => s.recordLevel)
  const completeSection = useGameStore((s) => s.completeSection)
  const startChapter = useGameStore((s) => s.startChapter)
  const [phase, setPhase] = useState<Phase>('find')
  const [wallet, setWallet] = useState(0)
  const [choice, setChoice] = useState<'honest' | 'attack' | null>(null)
  useEffect(() => startChapter('01'), [startChapter])

  useEffect(() => {
    if (phase !== 'reveal') return
    recordLevel('4', choice === 'honest' ? 3 : 2)
    completeSection(6)
  }, [phase, choice, recordLevel, completeSection])

  const find = () => {
    setPhase('found')
    setWallet(50)
  }
  const choose = (id: string) => {
    setChoice(id as 'honest' | 'attack')
    setPhase('reveal')
  }
  const replay = () => {
    setWallet(0)
    setChoice(null)
    setPhase('find')
  }

  const LINES: Record<Exclude<Phase, 'end'>, { line: ReactNode; prompt?: string }> = {
    find: { line: <>Wie een blok vindt, krijgt <span className="text-btc">50 nieuwe munten</span>.</>, prompt: 'Tik op Zoek' },
    found: { line: <>Gevonden! Zo komen <span className="text-btc">nieuwe munten</span> in de wereld.</> },
    offer: { line: <>Mallory: “Help me 1.000 BTC terug te stelen. <span className="text-fault">Jij mag alles houden.</span>”</> },
    reveal: {
      line:
        choice === 'honest' ? (
          <>Slim. Eerlijk levert gemiddeld <span className="text-btc">{RATIO}× meer</span> op.</>
        ) : (
          <>Slechte deal: valsspelen levert gemiddeld <span className="text-fault">{RATIO}× minder</span> op.</>
        ),
    },
  }

  return (
    <Stage left={<span className="hidden font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3 sm:inline">Extra level 4 · De beloning</span>}>
      <AnimatePresence mode="wait">
        {phase !== 'end' ? (
          <motion.section key="play" exit={{ opacity: 0, transition: { duration: 0.4 } }} className="flex flex-1 flex-col items-center justify-center gap-10 py-6 sm:gap-14">
            <Narration k={phase} line={LINES[phase].line} prompt={LINES[phase].prompt} />

            {(phase === 'find' || phase === 'found') && (
              <div className="flex flex-col items-center gap-8">
                <div className="flex items-end gap-8">
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex h-16 w-16 items-center justify-center border border-btc/70 bg-bg-2 font-mono text-[12px] uppercase tracking-[0.14em] text-fg lg:h-24 lg:w-24">Jij</div>
                    <div className="tnum font-mono text-[18px] text-fg">
                      <span className="text-btc">{wallet}</span> BTC
                    </div>
                  </div>
                  {/* munten die binnenvallen */}
                  <div className="relative h-24 w-32" aria-hidden>
                    {phase === 'found' &&
                      Array.from({ length: 6 }, (_, i) => (
                        <motion.span
                          key={i}
                          className="absolute"
                          style={{ left: `${(i % 3) * 34}%`, top: 0 }}
                          initial={{ y: -60, opacity: 0, rotate: -30 }}
                          animate={{ y: i < 3 ? 10 : 46, opacity: 1, rotate: 0 }}
                          transition={{ delay: i * 0.08, type: 'spring', stiffness: 260, damping: 16 }}
                        >
                          <Coin small value="" />
                        </motion.span>
                      ))}
                  </div>
                </div>
                {phase === 'find' && (
                  <button
                    onClick={find}
                    aria-label="Zoek een blok"
                    className="relative flex h-14 items-center gap-3 border-2 border-btc bg-btc/10 px-8 font-mono text-[14px] uppercase tracking-[0.2em] text-btc transition-colors hover:bg-btc hover:text-black"
                  >
                    <PointerHint />
                    <Search size={17} /> Zoek
                  </button>
                )}
                {phase === 'found' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
                    <Button size="lg" onClick={() => setPhase('offer')} icon={<ArrowRight size={15} />}>
                      Verder
                    </Button>
                  </motion.div>
                )}
              </div>
            )}

            {phase === 'offer' && (
              <div className="flex w-full flex-col items-center gap-8">
                <div className="flex items-start gap-10">
                  <Actor kind="mallory" mood="10% rekenkracht" moodTone="fault" />
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex h-16 w-16 items-center justify-center border border-btc/70 bg-bg-2 font-mono text-[12px] uppercase tracking-[0.14em] text-fg sm:h-20 sm:w-20 lg:h-28 lg:w-28">Jij</div>
                    <div className="font-mono text-[10.5px] text-btc lg:text-[12px]">30% rekenkracht</div>
                  </div>
                </div>
                <ChoiceCards
                  label="Wat doe je?"
                  onChoose={choose}
                  choices={[
                    { id: 'honest', title: 'Eerlijk minen', hint: `Een dag minen: ± ${btc(R.honest)} BTC` },
                    { id: 'attack', title: 'Mallory helpen', hint: '1.000 BTC buit, als het lukt' },
                  ]}
                />
              </div>
            )}

            {phase === 'reveal' && (
              <div className="w-full max-w-lg space-y-5">
                <Bar label="Eerlijk minen" value={R.honest} max={R.honest} sub={`30% van ${BLOCKS} blokken × 50 BTC`} chosen={choice === 'honest'} />
                <Bar
                  label="Mallory helpen"
                  value={R.attack}
                  max={R.honest}
                  sub={`lukt maar ${Math.round(R.pSuccess * 100)}% van de keren`}
                  chosen={choice === 'attack'}
                  fault
                />
                <p className="pt-2 text-center text-[15px] text-fg-2">Mislukt het, dan is je hele dag werk weggegooid.</p>
                <div className="flex justify-center pt-2">
                  <Button size="lg" onClick={() => setPhase('end')} icon={<ArrowRight size={15} />}>
                    Verder
                  </Button>
                </div>
              </div>
            )}
          </motion.section>
        ) : (
          <motion.section
            key="end"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center gap-6 py-8 text-center"
          >
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-btc">Extra level 4 gehaald</div>
            <h1 className="text-[clamp(2.2rem,6vw,3.4rem)] font-semibold leading-none tracking-[-0.04em]">Eerlijk loont.</h1>
            <p className="text-balance text-[18px] leading-snug text-fg-2">
              De beloning zorgt dat zelfs wie veel rekenkracht heeft, <span className="text-fg">liever meebouwt dan aanvalt</span>.
            </p>
            <div className="mt-4 flex flex-col items-center gap-4">
              <Button size="lg" onClick={() => navigate('/level/5')} icon={<ArrowRight size={15} />}>
                Level 5 · Licht reizen
              </Button>
              <div className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3">
                <button onClick={replay} className="inline-flex items-center gap-1.5 uppercase hover:text-fg">
                  <RotateCcw size={11} /> Opnieuw
                </button>
                <Link to="/chapter/01/play/6" className="hover:text-fg">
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

function Bar({ label, value, max, sub, chosen, fault }: { label: string; value: number; max: number; sub: string; chosen: boolean; fault?: boolean }) {
  return (
    <div className={cn('border p-3', chosen ? (fault ? 'border-fault/70' : 'border-btc/70') : 'border-line')}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[15px] text-fg">
          {label} {chosen && <span className="ml-1 font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">jouw keuze</span>}
        </span>
        <span className={cn('tnum font-mono text-[18px]', fault ? 'text-fault' : 'text-btc')}>{btc(value)} BTC</span>
      </div>
      <div className="mt-2 h-3 bg-line" aria-hidden>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(value / max) * 100}%` }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className={cn('h-full', fault ? 'bg-fault' : 'bg-btc')}
        />
      </div>
      <div className="mt-1.5 font-mono text-[11px] text-fg-3">gemiddeld per dag · {sub}</div>
    </div>
  )
}
