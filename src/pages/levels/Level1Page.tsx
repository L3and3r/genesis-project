import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, RotateCcw, Stamp } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import { Actor } from '@/game/Actor'
import { Draggable, DropZone } from '@/game/dnd'
import { MessageCard, type SealState } from '@/game/Message'
import { Narration } from '@/game/Narration'
import { Stage } from '@/game/Stage'
import { TapTarget } from '@/game/TapTarget'
import { demoKeyPair, signTx, verifyTx } from '@/simulation/transactions/signing'
import type { Tx } from '@/simulation/transactions/utxo'
import { useGameStore } from '@/store/gameStore'
import { sha256Hex } from '@/utils/sha256'

/**
 * Level 1 · Het zegel (whitepaper §1–§2). Eén idee:
 * Mallory verandert een betaling onderweg; een zegel dat alleen Alice kan maken verraadt dat.
 * Het zegel is een echte secp256k1-handtekening over de betaling.
 */
const ALICE = demoKeyPair('alice')
const BOB = demoKeyPair('bob').address
const MALLORY = demoKeyPair('mallory').address
const AMOUNT = 300_000_000
const payment = (n: number, to: string): Tx => ({
  inputs: [{ txid: sha256Hex(`genesis-demo:level1:${n}`), vout: 0 }],
  outputs: [{ to, amount: AMOUNT }],
})

type Phase = 'send' | 'flying' | 'fooled' | 'seal' | 'sealed' | 'flying2' | 'caught' | 'end'
type Spot = 'alice' | 'mallory' | 'bob'
interface Msg {
  n: number
  tx: Tx
  at: Spot
  sig?: Uint8Array
  seal: SealState
}

const EASE = [0.22, 1, 0.36, 1] as const
const fresh = (n: number): Msg => ({ n, tx: payment(n, BOB), at: 'alice', seal: 'none' })

export function Level1Page() {
  const navigate = useNavigate()
  const recordLevel = useGameStore((s) => s.recordLevel)
  const completeSection = useGameStore((s) => s.completeSection)
  const startChapter = useGameStore((s) => s.startChapter)
  const [phase, setPhase] = useState<Phase>('send')
  const [msg, setMsg] = useState<Msg>(fresh(1))
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms))
  useEffect(() => startChapter('01'), [startChapter])

  useEffect(() => {
    if (phase !== 'caught') return
    recordLevel('1', 3)
    completeSection(1)
    completeSection(2)
  }, [phase, recordLevel, completeSection])

  /** Bericht gaat via Mallory, die de ontvanger verandert, naar Bob. */
  const travel = (then: () => void) => {
    setMsg((m) => ({ ...m, at: 'mallory' }))
    later(800, () => setMsg((m) => ({ ...m, tx: { ...m.tx, outputs: [{ to: MALLORY, amount: AMOUNT }] } })))
    later(1900, () => setMsg((m) => ({ ...m, at: 'bob' })))
    // Bob controleert het zegel met de openbare sleutel van Alice
    later(2600, () => setMsg((m) => (m.sig ? { ...m, seal: verifyTx(m.tx, m.sig, ALICE.publicKey) ? 'ok' : 'broken' } : m)))
    later(2700, then)
  }

  const send = () => {
    if (phase === 'send') {
      setPhase('flying')
      travel(() => setPhase('fooled'))
    } else if (phase === 'sealed') {
      setPhase('flying2')
      travel(() => setPhase('caught'))
    }
  }
  const seal = () => {
    setMsg((m) => ({ ...m, sig: signTx(m.tx, ALICE.secretKey), seal: 'unchecked' }))
    setPhase('sealed')
  }
  const tryAgain = () => {
    setMsg(fresh(2))
    setPhase('seal')
  }
  const replay = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setMsg(fresh(1))
    setPhase('send')
  }

  const canSend = phase === 'send' || phase === 'sealed'
  const to = msg.tx.outputs[0].to === MALLORY ? 'Mallory' : 'Bob'

  const card = <MessageCard from="Alice" to={to} amount="3 BTC" seal={msg.seal} />
  const msgView = (spot: Spot) => {
    if (msg.at !== spot) return null
    if (spot === 'alice' && canSend)
      return (
        <Draggable id="msg" layoutId="msg" label="Betaling van Alice" onTap={send}>
          {card}
        </Draggable>
      )
    return (
      <motion.div layoutId="msg" transition={{ duration: 0.7, ease: EASE }}>
        {card}
      </motion.div>
    )
  }

  const LINES: Record<Exclude<Phase, 'end'>, { line: ReactNode; prompt?: string }> = {
    send: { line: <>Alice betaalt Bob <span className="text-btc">3 BTC</span>.</>, prompt: 'Tik op Bob om het te versturen' },
    flying: { line: 'Onderweg…' },
    fooled: { line: <>Mallory heeft het <span className="text-fault">veranderd</span>! Bob merkt niets.</> },
    seal: { line: <>Alice krijgt een <span className="text-btc">zegel</span>. Alleen zij kan het maken.</>, prompt: 'Tik op het zegel' },
    sealed: { line: 'Het zegel past alleen bij dít bericht.', prompt: 'Tik op Bob om het te versturen' },
    flying2: { line: 'Mallory probeert het weer…' },
    caught: { line: <>Betrapt! Het zegel <span className="text-btc">klopt niet meer</span>.</> },
  }

  return (
    <Stage left={<span className="hidden font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3 sm:inline">Level 1 · Het zegel</span>}>
      <AnimatePresence mode="wait">
        {phase !== 'end' ? (
          <motion.section key="play" exit={{ opacity: 0, transition: { duration: 0.4 } }} className="flex flex-1 flex-col items-center justify-center gap-12 py-6 sm:gap-16">
            <Narration k={phase} line={LINES[phase].line} prompt={LINES[phase].prompt} />

            <div className="grid w-full max-w-3xl grid-cols-3 items-start gap-4 lg:max-w-4xl lg:gap-12">
              {/* Alice, met het zegel als dat aan de beurt is */}
              <Actor kind="alice">
                {phase === 'seal' && (
                  <TapTarget label="Zet het zegel van Alice op de betaling" active framed onTap={seal}>
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-btc-soft bg-btc text-black">
                      <Stamp size={22} />
                    </span>
                  </TapTarget>
                )}
                {msgView('alice')}
              </Actor>

              <Actor
                kind="mallory"
                mood={phase === 'flying' || phase === 'flying2' ? (msg.at === 'mallory' ? 'verandert het…' : 'loert mee') : 'loert mee'}
                moodTone="fault"
              >
                {msgView('mallory')}
              </Actor>

              <DropZone id="bob" accepts={() => canSend} onDrop={send}>
                <TapTarget label="Verstuur de betaling naar Bob" active={canSend} onTap={send}>
                  <Actor
                    kind="bob"
                    target={canSend}
                    mood={phase === 'fooled' ? 'lijkt goed' : phase === 'caught' ? 'nep! geweigerd' : undefined}
                    moodTone={phase === 'caught' ? 'fault' : 'btc'}
                  >
                    {msgView('bob')}
                  </Actor>
                </TapTarget>
              </DropZone>
            </div>

            {(phase === 'fooled' || phase === 'caught') && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
                <Button size="lg" onClick={phase === 'fooled' ? tryAgain : () => setPhase('end')} icon={<ArrowRight size={15} />}>
                  {phase === 'fooled' ? 'Hoe stop je Mallory?' : 'Verder'}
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
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-btc">Level 1 gehaald</div>
            <h1 className="text-[clamp(2.2rem,6vw,3.4rem)] font-semibold leading-none tracking-[-0.04em]">Je betrapte Mallory.</h1>
            <p className="text-balance text-[18px] leading-snug text-fg-2">
              Zo’n zegel heet een <span className="text-fg">digitale handtekening</span>. Bitcoin zet er één op elke betaling.
            </p>
            <div className="mt-4 flex flex-col items-center gap-4">
              <Button size="lg" onClick={() => navigate('/level/2')} icon={<ArrowRight size={15} />}>
                Level 2 · De keten
              </Button>
              <div className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3">
                <button onClick={replay} className="inline-flex items-center gap-1.5 uppercase hover:text-fg">
                  <RotateCcw size={11} /> Opnieuw
                </button>
                <Link to="/chapter/01/play/2" className="hover:text-fg">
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
