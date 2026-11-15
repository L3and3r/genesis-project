import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, RotateCcw, Scissors, ShieldCheck, Smartphone, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import { Narration } from '@/game/Narration'
import { Stage } from '@/game/Stage'
import { PointerHint } from '@/game/TapTarget'
import { BLOCK_TXIDS, BLOCK_TXS, HASH_BYTES, TX_BYTES, YOUR_TX } from '@/chapters/whitepaper/demos/demoBlock'
import { hashPair, merkleProof, merkleRoot } from '@/simulation/blockchain/merkle'
import { useGameStore } from '@/store/gameStore'
import { cn } from '@/utils/cn'
import { formatInt } from '@/utils/format'
import { sha256dHex } from '@/utils/sha256'

/**
 * Level 5 · Licht reizen (whitepaper §7–§8).
 * 1. Snoeien: van het blok blijft alleen jouw betaling plus drie codes over.
 * 2. Controleren: met die drie codes reken je zelf de code van het blok na (merkle-bewijs).
 * 3. Mallory's verzonnen betaling valt door dezelfde controle.
 * Alle codes zijn echte dubbele SHA-256 (merkle-boom zoals in Bitcoin).
 */
const ROOT = merkleRoot(BLOCK_TXIDS)
const PROOF = merkleProof(BLOCK_TXIDS, YOUR_TX)
const FAKE_TXID = sha256dHex('genesis-demo:tx:Mallory → jou 5 BTC')

function climb(start: string) {
  const out = [start]
  for (const s of PROOF) {
    const h = out[out.length - 1]
    out.push(s.right ? hashPair(h, s.hash) : hashPair(s.hash, h))
  }
  return out
}
const REAL = climb(BLOCK_TXIDS[YOUR_TX])
const FAKE = climb(FAKE_TXID)
const short = (h: string) => h.slice(0, 6)

const FULL_BYTES = BLOCK_TXS.length * TX_BYTES
const LIGHT_BYTES = TX_BYTES + PROOF.length * HASH_BYTES

type Phase = 'store' | 'pruned' | 'check' | 'checked' | 'fake' | 'caught' | 'end'

export function Level5Page() {
  const navigate = useNavigate()
  const recordLevel = useGameStore((s) => s.recordLevel)
  const completeSection = useGameStore((s) => s.completeSection)
  const startChapter = useGameStore((s) => s.startChapter)
  const [phase, setPhase] = useState<Phase>('store')
  const [steps, setSteps] = useState(0)
  useEffect(() => startChapter('01'), [startChapter])

  useEffect(() => {
    if (phase !== 'caught') return
    recordLevel('5', 3)
    completeSection(7)
    completeSection(8)
  }, [phase, recordLevel, completeSection])

  const step = () => {
    const n = steps + 1
    setSteps(n)
    if (n === PROOF.length) setPhase('checked')
  }
  const checkFake = () => {
    setSteps(PROOF.length)
    setPhase('caught')
  }
  const replay = () => {
    setSteps(0)
    setPhase('store')
  }

  const pruned = phase !== 'store'
  const LINES: Record<Exclude<Phase, 'end'>, { line: ReactNode; prompt?: string }> = {
    store: { line: <>Je telefoon hoeft niet <span className="text-btc">het hele blok</span> te bewaren.</>, prompt: 'Tik op Snoei' },
    pruned: { line: <>Jouw betaling en <span className="text-btc">3 codes</span>. Meer heb je niet nodig.</> },
    check: { line: <>Zit jouw betaling echt in <span className="text-btc">blok 201</span>?</>, prompt: `Tik op Controleer (${steps + 1} van ${PROOF.length})` },
    checked: { line: <>Klopt! Zonder het <span className="text-btc">hele blok</span> te downloaden.</> },
    fake: { line: <>Mallory: “Jij kreeg ook <span className="text-fault">5 BTC</span> van mij!”</>, prompt: 'Tik op Controleer' },
    caught: { line: <>Klopt niet. <span className="text-fault">Mallory liegt.</span></> },
  }

  const checking = phase === 'check' || phase === 'checked' || phase === 'fake' || phase === 'caught'
  const fakeMode = phase === 'fake' || phase === 'caught'
  const path = fakeMode ? FAKE : REAL
  const shown = fakeMode ? (phase === 'caught' ? PROOF.length : 0) : steps

  return (
    <Stage left={<span className="hidden font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3 sm:inline">Extra level 5 · Licht reizen</span>}>
      <AnimatePresence mode="wait">
        {phase !== 'end' ? (
          <motion.section key="play" exit={{ opacity: 0, transition: { duration: 0.4 } }} className="flex flex-1 flex-col items-center justify-center gap-10 py-6 sm:gap-12">
            <Narration k={phase === 'check' ? `check-${steps}` : phase} line={LINES[phase].line} prompt={LINES[phase].prompt} />

            {/* 1 · snoeien */}
            {(phase === 'store' || phase === 'pruned') && (
              <div className="flex w-full max-w-2xl flex-col items-center gap-8">
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                  {BLOCK_TXS.map((t, i) => {
                    const mine = i === YOUR_TX
                    return (
                      <motion.div
                        key={t}
                        animate={pruned && !mine ? { opacity: 0.12, scale: 0.85 } : { opacity: 1, scale: mine && pruned ? 1.08 : 1 }}
                        transition={{ delay: pruned ? i * 0.05 : 0, duration: 0.4 }}
                        className={cn(
                          'flex h-16 w-[4.5rem] flex-col justify-between border p-1.5 font-mono text-[9px] leading-tight sm:w-20',
                          mine ? 'border-btc bg-btc/10 text-fg' : 'border-line-strong bg-bg-2 text-fg-2',
                        )}
                      >
                        <span className="text-fg-3">{mine ? 'JIJ' : `tx ${i}`}</span>
                        <span className="line-clamp-2">{t}</span>
                      </motion.div>
                    )
                  })}
                </div>

                {pruned && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="flex flex-wrap justify-center gap-2">
                    {PROOF.map((p) => (
                      <span key={p.hash} className="border border-btc/60 bg-bg-2 px-2.5 py-1.5 font-mono text-[12px] text-btc">
                        code {short(p.hash)}
                      </span>
                    ))}
                  </motion.div>
                )}

                <div className="flex w-full max-w-sm items-center gap-3">
                  <Smartphone size={22} className="shrink-0 text-fg-2" />
                  <div className="h-3 flex-1 bg-line" aria-hidden>
                    <motion.div className="h-full bg-btc" animate={{ width: `${((pruned ? LIGHT_BYTES : FULL_BYTES) / FULL_BYTES) * 100}%` }} transition={{ duration: 0.8 }} />
                  </div>
                  <span className="tnum w-20 text-right font-mono text-[13px] text-fg">{formatInt(pruned ? LIGHT_BYTES : FULL_BYTES)} B</span>
                </div>

                {phase === 'store' ? (
                  <BigButton label="Snoei het blok" onTap={() => setPhase('pruned')} icon={<Scissors size={17} />} text="Snoei" />
                ) : (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
                    <Button size="lg" onClick={() => setPhase('check')} icon={<ArrowRight size={15} />}>
                      Verder
                    </Button>
                  </motion.div>
                )}
              </div>
            )}

            {/* 2 · controleren */}
            {checking && (
              <div className="flex w-full max-w-md flex-col items-center gap-6">
                <ol className="w-full space-y-2 font-mono text-[13px]">
                  <li className={cn('flex items-center justify-between gap-3 border px-3 py-2', fakeMode ? 'border-fault/60' : 'border-btc/60')}>
                    <span className={fakeMode ? 'text-fault' : 'text-fg'}>{fakeMode ? 'Mallory → jou 5 BTC' : 'jouw betaling'}</span>
                    <span className="text-fg-2">{short(path[0])}</span>
                  </li>
                  {PROOF.slice(0, shown).map((p, i) => (
                    <motion.li
                      key={`${fakeMode}-${i}`}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: fakeMode ? i * 0.25 : 0 }}
                      className="flex items-center justify-between gap-3 border border-line px-3 py-2"
                    >
                      <span className="text-fg-3">
                        + code <span className="text-btc">{short(p.hash)}</span> →
                      </span>
                      <span className="text-fg">{short(path[i + 1])}</span>
                    </motion.li>
                  ))}
                </ol>

                <div
                  className={cn(
                    'flex w-full items-center justify-between gap-3 border-2 px-3 py-2.5 font-mono text-[13px]',
                    shown === PROOF.length ? (path[PROOF.length] === ROOT ? 'border-btc bg-btc/10' : 'border-fault bg-fault/10') : 'border-line-strong',
                  )}
                >
                  <span className="text-fg-2">code in blok 201</span>
                  <span className="flex items-center gap-2 text-fg">
                    {short(ROOT)}
                    {shown === PROOF.length &&
                      (path[PROOF.length] === ROOT ? <Check size={16} className="text-btc" /> : <X size={16} className="text-fault" />)}
                  </span>
                </div>

                {(phase === 'check' || phase === 'fake') && (
                  <BigButton label="Controleer" onTap={phase === 'check' ? step : checkFake} icon={<ShieldCheck size={17} />} text="Controleer" />
                )}
                {(phase === 'checked' || phase === 'caught') && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
                    <Button
                      size="lg"
                      onClick={() => {
                        if (phase === 'checked') setPhase('fake')
                        else setPhase('end')
                      }}
                      icon={<ArrowRight size={15} />}
                    >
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
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-btc">Extra level 5 gehaald</div>
            <h1 className="text-[clamp(2.2rem,6vw,3.4rem)] font-semibold leading-none tracking-[-0.01em]">Je reist licht.</h1>
            <p className="text-balance text-[18px] leading-snug text-fg-2">
              Een telefoon hoeft niet alles te bewaren. <span className="text-fg">Een paar codes bewijzen genoeg.</span>
            </p>
            <div className="mt-4 flex flex-col items-center gap-4">
              <Button size="lg" onClick={() => navigate('/level/6')} icon={<ArrowRight size={15} />}>
                Level 6 · Munten en privacy
              </Button>
              <div className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3">
                <button onClick={replay} className="inline-flex items-center gap-1.5 uppercase hover:text-fg">
                  <RotateCcw size={11} /> Opnieuw
                </button>
                <Link to="/chapter/01/play/8" className="hover:text-fg">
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

function BigButton({ label, onTap, icon, text }: { label: string; onTap: () => void; icon: ReactNode; text: string }) {
  return (
    <button
      onClick={onTap}
      aria-label={label}
      className="relative flex h-14 items-center gap-3 border-2 border-btc bg-btc/10 px-8 font-mono text-[14px] uppercase tracking-[0.2em] text-btc transition-colors hover:bg-btc hover:text-black"
    >
      <PointerHint />
      {icon} {text}
    </button>
  )
}
