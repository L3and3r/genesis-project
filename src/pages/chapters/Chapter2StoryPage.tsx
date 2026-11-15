import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Lock, Mail, Monitor, Search, Send, Stamp } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import { Coin } from '@/game/Coin'
import { MessageCard } from '@/game/Message'
import { Narration } from '@/game/Narration'
import { Stage } from '@/game/Stage'
import { PointerHint } from '@/game/TapTarget'
import { FIRST_BLOCKS, GENESIS_COINBASE_MESSAGE } from '@/data/historical-blocks/firstBlocks'
import { usePlayerStore } from '@/store/playerStore'
import { useGameStore } from '@/store/gameStore'
import { hash256Display, serializeHeader } from '@/utils/bitcoinHeader'
import { cn } from '@/utils/cn'
import { formatInt } from '@/utils/format'

/**
 * Hoofdstuk 02 · The Genesis Block, gespeeld als Satoshi. Vier historische momenten:
 * 1. 3 januari 2009: de krantenkop gaat in het eerste blok;
 * 2. je minet het genesis block (echte header, echte nonce) en krijgt 50 BTC die nooit uitgegeven kunnen worden;
 * 3. 8 januari 2009 (UTC): je kondigt Bitcoin v0.1 aan; Hal Finney doet mee;
 * 4. 12 januari 2009: je stuurt Hal 10 BTC, betaald uit de beloning van blok 9 — de eerste transactie, in blok 170.
 * Bronnen: zie docs/SPELMODUS.md.
 */
const GENESIS = FIRST_BLOCKS[0]
const headerHash = (nonce: number) => hash256Display(serializeHeader({ ...GENESIS, nonce }))

type Phase = 'desk' | 'headline' | 'mine' | 'mining' | 'mined' | 'locked' | 'publish' | 'alone' | 'hal' | 'send' | 'sealed' | 'sent' | 'end'

export function Chapter2StoryPage() {
  const navigate = useNavigate()
  const startChapter = useGameStore((s) => s.startChapter)
  const completeChapter = useGameStore((s) => s.completeChapter)
  const recordDecision = usePlayerStore((s) => s.recordDecision)
  const [phase, setPhase] = useState<Phase>('desk')
  const [nonce, setNonce] = useState(0)
  const [flicker, setFlicker] = useState('')
  const raf = useRef(0)
  const timers = useRef<number[]>([])
  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current)
      timers.current.forEach(clearTimeout)
    },
    [],
  )
  const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms))
  useEffect(() => startChapter('02'), [startChapter])

  useEffect(() => {
    if (phase !== 'sent') return
    recordDecision({
      id: '02.launch-network',
      chapterId: '02',
      decisionType: 'launch-network',
      selectedOption: 'launch',
      consequences: ['Genesis block gemined', 'Bitcoin v0.1 aangekondigd', 'Eerste transactie aan Hal Finney'],
    })
    completeChapter('02')
  }, [phase, recordDecision, completeChapter])

  const mine = () => {
    setPhase('mining')
    const t0 = performance.now()
    const duration = 2600
    const tick = () => {
      const k = Math.min(1, (performance.now() - t0) / duration)
      // versneld: van 0 naar de echte nonce, met echte (mislukte) hashes van de echte header
      const n = Math.floor(GENESIS.nonce * k * k)
      setNonce(n)
      setFlicker(headerHash(n))
      if (k < 1) raf.current = requestAnimationFrame(tick)
      else {
        setNonce(GENESIS.nonce)
        setFlicker(headerHash(GENESIS.nonce))
        setPhase('mined')
      }
    }
    raf.current = requestAnimationFrame(tick)
  }

  const publish = () => {
    setPhase('alone')
    later(2600, () => setPhase('hal'))
  }

  const send = () => {
    setPhase('sent')
  }

  const LINES: Record<Exclude<Phase, 'end'>, { line: ReactNode; prompt?: string }> = {
    desk: { line: <>3 januari 2009. <span className="text-btc">Jij bent Satoshi.</span></>, prompt: 'Tik op de krantenkop' },
    headline: { line: <>De kop gaat in je eerste blok. <span className="text-btc">Voor altijd.</span></> },
    mine: { line: 'Nu zoeken. Je bent de enige miner op aarde.', prompt: 'Tik op Zoek' },
    mining: { line: 'Gokken, gokken, gokken…' },
    mined: { line: <>Gevonden! Het <span className="text-btc">genesis block</span>.</> },
    locked: { line: <>Je krijgt 50 BTC. Maar die kun je <span className="text-fault">nooit</span> uitgeven.</> },
    publish: { line: '8 januari. Tijd om het de wereld te vertellen.', prompt: 'Tik op Verstuur' },
    alone: { line: <>Het netwerk: <span className="text-btc">één computer</span>. De jouwe.</> },
    hal: { line: <>Hal Finney doet mee. <span className="text-btc">Je bent niet meer alleen.</span></> },
    send: { line: '12 januari. Je stuurt Hal 10 BTC.', prompt: 'Tik op je zegel' },
    sealed: { line: 'Betaald met de 50 BTC van blok 9: 10 naar Hal, 40 terug.', prompt: 'Tik op Hal' },
    sent: { line: <>De <span className="text-btc">allereerste</span> Bitcoin-betaling. Blok 170.</> },
  }

  const showBlock = ['desk', 'headline', 'mine', 'mining', 'mined', 'locked'].includes(phase)
  const showNetwork = ['publish', 'alone', 'hal'].includes(phase)
  const showPay = ['send', 'sealed', 'sent'].includes(phase)
  const nextButton: Partial<Record<Phase, [string, () => void]>> = {
    headline: ['Verder', () => setPhase('mine')],
    mined: ['Verder', () => setPhase('locked')],
    locked: ['Verder', () => setPhase('publish')],
    hal: ['Verder', () => setPhase('send')],
    sent: ['Verder', () => setPhase('end')],
  }

  return (
    <Stage left={<span className="hidden font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3 sm:inline">Hoofdstuk 02 · The Genesis Block</span>}>
      <AnimatePresence mode="wait">
        {phase !== 'end' ? (
          <motion.section key="play" exit={{ opacity: 0, transition: { duration: 0.4 } }} className="flex flex-1 flex-col items-center justify-center gap-10 py-6 sm:gap-12">
            <Narration k={phase} line={LINES[phase].line} prompt={LINES[phase].prompt} />

            {/* 1–2 · krant en genesis block */}
            {showBlock && (
              <div className="flex w-full max-w-3xl flex-col items-center gap-8 sm:flex-row sm:items-start sm:justify-center">
                {phase === 'desk' && (
                  <motion.button
                    layoutId="headline"
                    onClick={() => setPhase('headline')}
                    aria-label="Zet de krantenkop in het eerste blok"
                    className="relative w-full max-w-sm border border-line-strong bg-[#ece7dc] p-4 text-left text-black lg:max-w-md lg:p-6"
                  >
                    <PointerHint />
                    <div className="border-b border-black/30 pb-1 font-serif text-[11px] uppercase tracking-[0.2em]">Krant · 3 januari 2009</div>
                    <div className="mt-2 font-serif text-[22px] font-semibold leading-tight lg:text-[28px]">Chancellor on brink of second bailout for banks</div>
                    <div className="mt-2 font-serif text-[12px] text-black/60">Britse regering staat op het punt banken opnieuw te redden.</div>
                  </motion.button>
                )}
                {phase !== 'desk' && (
                  <div
                    className={cn(
                      'w-full max-w-sm border-2 bg-bg-2 p-4 font-mono text-[12px] lg:max-w-md lg:p-5 lg:text-[13.5px]',
                      phase === 'mined' || phase === 'locked' ? 'border-btc' : 'border-dashed border-btc/60',
                    )}
                  >
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-fg-3">
                      <span>Blok 0</span>
                      <span>3 jan 2009 · 18:15 UTC</span>
                    </div>
                    <motion.div layoutId="headline" className="mt-2 border-l-2 border-btc pl-2 text-[11.5px] leading-snug text-fg lg:text-[13.5px]">
                      {GENESIS_COINBASE_MESSAGE}
                    </motion.div>
                    <div className="mt-3 text-fg-3">nonce</div>
                    <div className="tnum text-[15px] text-fg lg:text-[20px]">{formatInt(nonce)}</div>
                    <div className="mt-2 text-fg-3">code</div>
                    <div className="break-all text-[11px] text-fg-2">
                      {phase === 'mined' || phase === 'locked' ? (
                        <>
                          <span className="text-btc">{GENESIS.hash.match(/^0*/)?.[0]}</span>
                          {GENESIS.hash.replace(/^0*/, '')}
                        </>
                      ) : (
                        flicker || '················'
                      )}
                    </div>
                  </div>
                )}
                {phase === 'locked' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-2">
                    <span className="relative inline-flex">
                      <Coin value="50" />
                      <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center bg-bg text-fault">
                        <Lock size={14} />
                      </span>
                    </span>
                    <span className="max-w-[12rem] text-center font-mono text-[11px] leading-snug text-fg-3">Door hoe de code is geschreven, tellen deze munten niet mee. Bewust of niet? Niemand weet het.</span>
                  </motion.div>
                )}
              </div>
            )}

            {(phase === 'mine' || phase === 'mining') && (
              <button
                onClick={mine}
                disabled={phase === 'mining'}
                aria-label="Zoek het genesis block"
                className="relative flex h-14 items-center gap-3 border-2 border-btc bg-btc/10 px-8 font-mono text-[14px] uppercase tracking-[0.2em] text-btc transition-colors hover:bg-btc hover:text-black disabled:opacity-70"
              >
                {phase === 'mine' && <PointerHint />}
                <Search size={17} /> Zoek
              </button>
            )}

            {/* 3 · aankondigen en Hal */}
            {showNetwork && (
              <div className="flex w-full max-w-2xl flex-col items-center gap-8">
                {phase === 'publish' ? (
                  <div className="w-full max-w-md border border-line-strong bg-bg-2 p-4 font-mono text-[12px] lg:max-w-lg lg:p-6 lg:text-[13.5px]">
                    <div className="flex items-center gap-2 text-fg-3">
                      <Mail size={14} /> Aan: mailinglijst cryptografie
                    </div>
                    <div className="mt-1 text-fg">Onderwerp: Bitcoin v0.1 released</div>
                    <p className="mt-3 font-sans text-[14px] leading-snug text-fg-2">“Announcing the first release of Bitcoin, a new electronic cash system…”</p>
                    <button
                      onClick={publish}
                      aria-label="Verstuur de aankondiging"
                      className="relative mt-4 inline-flex h-11 items-center gap-2 border-2 border-btc bg-btc/10 px-5 uppercase tracking-[0.18em] text-btc hover:bg-btc hover:text-black"
                    >
                      <PointerHint />
                      <Send size={15} /> Verstuur
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 sm:gap-8">
                    <Node label="Jij · Satoshi" on />
                    <motion.span
                      aria-hidden
                      className="h-0.5 w-16 bg-btc sm:w-32"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: phase === 'hal' ? 1 : 0 }}
                      style={{ originX: 0 }}
                      transition={{ duration: 0.6 }}
                    />
                    <Node label="Hal Finney" on={phase === 'hal'} />
                  </div>
                )}
                {phase === 'hal' && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="font-mono text-[14px] text-fg-2">
                    Hal op Twitter: <span className="text-fg">“Running bitcoin”</span>
                  </motion.p>
                )}
              </div>
            )}

            {/* 4 · de eerste betaling */}
            {showPay && (
              <div className="grid w-full max-w-2xl grid-cols-2 items-start gap-6">
                <div className="flex flex-col items-center gap-3">
                  <Node label="Jij · Satoshi" on />
                  {phase === 'send' && (
                    <button onClick={() => setPhase('sealed')} aria-label="Zet je zegel op de betaling" className="relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-btc-soft bg-btc text-black">
                      <PointerHint />
                      <Stamp size={20} />
                    </button>
                  )}
                  {phase !== 'sent' && (
                    <motion.div layoutId="first-tx">
                      <MessageCard from="Satoshi" to="Hal" amount="10 BTC" seal={phase === 'sealed' ? 'ok' : 'none'} />
                    </motion.div>
                  )}
                  {phase !== 'send' && (
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] text-fg-3">
                      <Coin small value="40" /> wisselgeld
                    </span>
                  )}
                </div>
                <div className="flex flex-col items-center gap-3">
                  {phase === 'sealed' ? (
                    <button onClick={send} aria-label="Stuur de betaling naar Hal" className="relative">
                      <PointerHint className="-top-10" />
                      <Node label="Hal Finney" on target />
                    </button>
                  ) : (
                    <Node label="Hal Finney" on />
                  )}
                  {phase === 'sent' && (
                    <motion.div layoutId="first-tx" transition={{ duration: 0.7 }}>
                      <MessageCard from="Satoshi" to="Hal" amount="10 BTC" seal="ok" />
                    </motion.div>
                  )}
                </div>
              </div>
            )}

            {nextButton[phase] && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
                <Button size="lg" onClick={nextButton[phase]![1]} icon={<ArrowRight size={15} />}>
                  {nextButton[phase]![0]}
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
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-btc">Hoofdstuk 02 voltooid</div>
            <h1 className="text-[clamp(2.2rem,6vw,3.4rem)] font-semibold leading-none tracking-[-0.04em]">Het netwerk leeft.</h1>
            <p className="text-balance text-[18px] leading-snug text-fg-2">
              Eén blok, één aankondiging, één betaling. <span className="text-fg">Vanaf hier groeit het vanzelf.</span>
            </p>
            <div className="mt-4 flex flex-col items-center gap-4">
              <Button size="lg" onClick={() => navigate('/control-room')} icon={<ArrowRight size={15} />}>
                Bekijk je netwerk
              </Button>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-fg-3">Hoofdstuk 03 · Proof of Work volgt</span>
              <div className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3">
                <button
                  onClick={() => {
                    setNonce(0)
                    setFlicker('')
                    setPhase('desk')
                  }}
                  className="uppercase hover:text-fg"
                >
                  Opnieuw
                </button>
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

function Node({ label, on, target }: { label: string; on: boolean; target?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={cn(
          'relative flex h-16 w-16 items-center justify-center border bg-bg-2 transition-colors sm:h-20 sm:w-20',
          on ? 'border-btc text-btc' : 'border-dashed border-line-strong text-fg-3',
        )}
      >
        <Monitor size={28} />
        {target && <span aria-hidden className="pointer-events-none absolute -inset-1.5 animate-ping-slow border-2 border-btc/60" />}
      </div>
      <span className={cn('font-mono text-[11px] uppercase tracking-[0.16em]', on ? 'text-fg' : 'text-fg-3')}>{label}</span>
    </div>
  )
}
