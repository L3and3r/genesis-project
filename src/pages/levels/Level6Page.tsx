import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, RotateCcw, Store } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import { Actor } from '@/game/Actor'
import { ChoiceCards } from '@/game/ChoiceCards'
import { Coin } from '@/game/Coin'
import { Narration } from '@/game/Narration'
import { Stage } from '@/game/Stage'
import { PointerHint } from '@/game/TapTarget'
import { useGameStore } from '@/store/gameStore'
import { cn } from '@/utils/cn'

/**
 * Level 6 · Munten en privacy (whitepaper §9–§10).
 * 1. Met losse munten (2, 3, 5) een fiets van 6 betalen: munten gaan samen in één transactie
 *    en splitsen in betaling + wisselgeld.
 * 2. Mallory speurt in de openbare transactie: geen naam, wel een spoor (samen uitgegeven = één eigenaar).
 */
const COINS = [
  { id: 'a', value: 2, addr: '1q7k' },
  { id: 'b', value: 3, addr: '3fz2' },
  { id: 'c', value: 5, addr: '8hmu' },
]
const PRICE = 6

type Phase = 'pay' | 'paid' | 'spy' | 'answered' | 'end'

export function Level6Page() {
  const navigate = useNavigate()
  const recordLevel = useGameStore((s) => s.recordLevel)
  const completeSection = useGameStore((s) => s.completeSection)
  const startChapter = useGameStore((s) => s.startChapter)
  const [phase, setPhase] = useState<Phase>('pay')
  const [picked, setPicked] = useState<string[]>([])
  const [answer, setAnswer] = useState<string | null>(null)
  useEffect(() => startChapter('01'), [startChapter])

  const used = COINS.filter((c) => picked.includes(c.id))
  const sum = used.reduce((s, c) => s + c.value, 0)
  const change = sum - PRICE

  useEffect(() => {
    if (phase !== 'answered' || answer !== 'link') return
    recordLevel('6', 3)
    completeSection(9)
    completeSection(10)
  }, [phase, answer, recordLevel, completeSection])

  const pick = (id: string) => {
    if (phase !== 'pay' || picked.includes(id)) return
    const next = [...picked, id]
    setPicked(next)
    if (COINS.filter((c) => next.includes(c.id)).reduce((s, c) => s + c.value, 0) >= PRICE) setTimeout(() => setPhase('paid'), 500)
  }
  const choose = (id: string) => {
    setAnswer(id)
    if (id === 'link') setPhase('answered')
  }
  const replay = () => {
    setPicked([])
    setAnswer(null)
    setPhase('pay')
  }

  const LINES: Record<Exclude<Phase, 'end'>, { line: ReactNode; prompt?: string }> = {
    pay: { line: <>Je koopt een fiets van <span className="text-btc">6 BTC</span>. Je hebt losse munten.</>, prompt: `Tik op munten tot je genoeg hebt (${sum} van ${PRICE})` },
    paid: {
      line: change > 0 ? <>Munten samen erin, <span className="text-btc">wisselgeld</span> eruit.</> : <>Precies genoeg. Munten samen erin, betaling eruit.</>,
    },
    spy: { line: <>Mallory speurt. Iedereen kan deze transactie zien. <span className="text-fault">Wat ziet zij?</span></> },
    answered: { line: <>Geen naam, maar wel een <span className="text-btc">spoor</span>.</> },
  }

  return (
    <Stage left={<span className="hidden font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3 sm:inline">Extra level 6 · Munten en privacy</span>}>
      <AnimatePresence mode="wait">
        {phase !== 'end' ? (
          <motion.section key="play" exit={{ opacity: 0, transition: { duration: 0.4 } }} className="flex flex-1 flex-col items-center justify-center gap-10 py-6 sm:gap-14">
            <Narration k={phase === 'pay' ? `pay-${sum}` : phase} line={LINES[phase].line} prompt={LINES[phase].prompt} />

            {(phase === 'pay' || phase === 'paid') && (
              <div className="grid w-full max-w-3xl grid-cols-[1fr_auto_1fr] items-start gap-3 lg:gap-10">
                {/* jij */}
                <div className="flex flex-col items-center gap-3">
                  <div className="flex h-16 w-16 items-center justify-center border border-btc/70 bg-bg-2 font-mono text-[12px] uppercase tracking-[0.14em] text-fg sm:h-20 sm:w-20">Jij</div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {COINS.filter((c) => !picked.includes(c.id)).map((c, i) => (
                      <motion.button
                        key={c.id}
                        layoutId={`coin-${c.id}`}
                        onClick={() => pick(c.id)}
                        aria-label={`Munt van ${c.value} BTC`}
                        className="relative rounded-full"
                      >
                        {phase === 'pay' && i === 0 && picked.length === 0 && <PointerHint />}
                        <Coin value={String(c.value)} />
                      </motion.button>
                    ))}
                    {phase === 'paid' && change > 0 && (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.9, type: 'spring' }} className="inline-flex" aria-label={`Wisselgeld ${change} BTC`}>
                        <Coin value={String(change)} />
                      </motion.span>
                    )}
                  </div>
                </div>

                {/* de transactie */}
                <div className="flex min-w-[6.5rem] flex-col items-center gap-2 border border-dashed border-line-strong px-3 py-3">
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fg-3">Transactie</div>
                  <div className="flex min-h-12 flex-wrap justify-center gap-1.5">
                    {phase === 'pay' &&
                      used.map((c) => (
                        <motion.span key={c.id} layoutId={`coin-${c.id}`} className="inline-flex">
                          <Coin small value={String(c.value)} />
                        </motion.span>
                      ))}
                    {phase === 'paid' && (
                      <motion.span initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="font-mono text-[22px] text-btc">
                        {sum}
                      </motion.span>
                    )}
                  </div>
                  <div className="tnum font-mono text-[12px] text-fg-2">
                    {sum} / {PRICE}
                  </div>
                </div>

                {/* winkel */}
                <div className="flex flex-col items-center gap-3">
                  <div className="flex h-16 w-16 items-center justify-center border border-line-strong bg-bg-2 text-fg-2 sm:h-20 sm:w-20">
                    <Store size={26} />
                  </div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-2">Winkel</div>
                  {phase === 'paid' && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, type: 'spring' }} className="inline-flex">
                      <Coin value={String(PRICE)} />
                    </motion.span>
                  )}
                </div>
              </div>
            )}

            {phase === 'paid' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}>
                <Button size="lg" onClick={() => setPhase('spy')} icon={<ArrowRight size={15} />}>
                  Verder
                </Button>
              </motion.div>
            )}

            {(phase === 'spy' || phase === 'answered') && (
              <div className="flex w-full flex-col items-center gap-8">
                <div className="flex items-center gap-6">
                  <Actor kind="mallory" mood="speurt" moodTone="fault" />
                  {/* wat iedereen ziet */}
                  <div className="border border-line-strong bg-bg-2 p-3 font-mono text-[12px]">
                    <div className="text-[9.5px] uppercase tracking-[0.16em] text-fg-3">Openbaar</div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="space-y-1">
                        {used.map((c) => (
                          <div key={c.id} className={cn('border px-2 py-0.5', phase === 'answered' ? 'border-fault text-fault' : 'border-line text-fg')}>
                            {c.addr} · {c.value}
                          </div>
                        ))}
                      </div>
                      <span className="text-fg-3">→</span>
                      <div className="space-y-1 text-fg">
                        <div className="border border-line px-2 py-0.5">9wre · {PRICE}</div>
                        {change > 0 && <div className="border border-line px-2 py-0.5">5dnc · {change}</div>}
                      </div>
                    </div>
                  </div>
                </div>

                {phase === 'spy' && (
                  <div className="w-full">
                    <ChoiceCards
                      label="Wat ziet Mallory?"
                      onChoose={choose}
                      choices={[
                        { id: 'name', title: 'Jouw naam' },
                        { id: 'link', title: 'Dat deze munten bij elkaar horen' },
                        { id: 'nothing', title: 'Helemaal niets' },
                      ]}
                    />
                    {answer && answer !== 'link' && (
                      <p role="status" className="mt-4 text-center text-[15px] text-fault">
                        {answer === 'name' ? 'Nee, er staan geen namen in, alleen adressen.' : 'Toch wel: elke transactie is openbaar.'}
                      </p>
                    )}
                  </div>
                )}
                {phase === 'answered' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-6 text-center">
                    <p className="max-w-md text-balance text-[17px] leading-snug text-fg-2">
                      Wie munten samen uitgeeft, verraadt dat ze van één persoon zijn.
                    </p>
                    <Button size="lg" onClick={() => setPhase('end')} icon={<ArrowRight size={15} />}>
                      Verder
                    </Button>
                  </motion.div>
                )}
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
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-btc">Extra level 6 gehaald</div>
            <h1 className="text-[clamp(2.2rem,6vw,3.4rem)] font-semibold leading-none tracking-[-0.01em]">Munten zonder naam.</h1>
            <p className="text-balance text-[18px] leading-snug text-fg-2">
              Iedereen ziet de transacties, niemand ziet wie je bent. <span className="text-fg">Een nieuw adres per betaling</span> houdt je spoor klein.
            </p>
            <div className="mt-4 flex flex-col items-center gap-4">
              <Button size="lg" onClick={() => navigate('/chapter/02/play')} icon={<ArrowRight size={15} />}>
                Hoofdstuk 02 · Jij bent Satoshi
              </Button>
              <div className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3">
                <button onClick={replay} className="inline-flex items-center gap-1.5 uppercase hover:text-fg">
                  <RotateCcw size={11} /> Opnieuw
                </button>
                <Link to="/chapter/01/play/10" className="hover:text-fg">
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
