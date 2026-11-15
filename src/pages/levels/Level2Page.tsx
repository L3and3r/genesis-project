import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, RotateCcw, Search } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import { Actor } from '@/game/Actor'
import { BlockCard } from '@/game/Block'
import { Narration } from '@/game/Narration'
import { Stage } from '@/game/Stage'
import { PointerHint, TapTarget } from '@/game/TapTarget'
import { meetsBits, mineRange, workHash } from '@/simulation/mining/miner'
import { useGameStore } from '@/store/gameStore'
import { cn } from '@/utils/cn'
import { formatInt } from '@/utils/format'

/**
 * Level 2 · De keten (whitepaper §3–§4). Vier momenten:
 * 1. betalingen in een rij zetten; elk blok bevat de code van het vorige;
 * 2. Mallory verandert een oud blok: alles erna klopt niet meer, maar opnieuw uitrekenen is makkelijk;
 * 3. nieuwe regel: de code moet met 000 beginnen. Zelf zoeken = minen;
 * 4. Mallory moet nu alles opnieuw minen terwijl het netwerk doorgaat, en verliest de race.
 * De codes zijn echte dubbele SHA-256-hashes; de race in stap 4 is een versnelde weergave.
 */
const START = '0000000000000000000000000000000000000000000000000000000000000000'
const PAYMENTS = ['Alice → Bob 3', 'Bob → Carol 1', 'Carol → Dave 1']
const NEXT = 'Dave → Erin 1'
const BITS = 12 // code begint met 000 (hex)

interface B {
  data: string
  prev: string
  nonce: number
  hash: string
}

/** Keten zonder werkregel: elke code is gewoon de hash van vorige code + inhoud. */
function plainChain(datas: string[]): B[] {
  const out: B[] = []
  let prev = START
  for (const data of datas) {
    const hash = workHash({ prevHash: prev, data }, 0)
    out.push({ data, prev, nonce: 0, hash })
    prev = hash
  }
  return out
}
/** Keten waarin elke code met 000 begint (echt gemined). */
function minedChain(datas: string[]): B[] {
  const out: B[] = []
  let prev = START
  for (const data of datas) {
    const r = mineRange({ prevHash: prev, data }, BITS, 0, 5_000_000)
    out.push({ data, prev, nonce: r.nonce, hash: r.hash })
    prev = r.hash
  }
  return out
}

/**
 * Het minen is echt werk (SHA-256), dus de uitkomst wordt één keer uitgerekend en bewaard.
 * Het level rekent dit vooruit terwijl de speler nog bezig is, zodat een klik nooit blokkeert.
 */
const minedCache: { chain?: B[]; next?: { nonce: number; hash: string } } = {}
function cachedMinedChain(): B[] {
  minedCache.chain ??= minedChain(PAYMENTS)
  return minedCache.chain
}
function cachedNext(prev: string) {
  if (prev !== cachedMinedChain()[PAYMENTS.length - 1].hash) return mineRange({ prevHash: prev, data: NEXT }, BITS, 0, 5_000_000)
  minedCache.next ??= mineRange({ prevHash: prev, data: NEXT }, BITS, 0, 5_000_000)
  return minedCache.next
}

type Phase = 'build' | 'linked' | 'tamper' | 'tampered' | 'recomputed' | 'mine' | 'mining' | 'mined' | 'race' | 'racing' | 'lost' | 'end'

export function Level2Page() {
  const navigate = useNavigate()
  const recordLevel = useGameStore((s) => s.recordLevel)
  const completeSection = useGameStore((s) => s.completeSection)
  const startChapter = useGameStore((s) => s.startChapter)
  const [phase, setPhase] = useState<Phase>('build')
  const [chain, setChain] = useState<B[]>([])
  const [tries, setTries] = useState(0)
  const [flicker, setFlicker] = useState('')
  const [honest, setHonest] = useState(0)
  const [mallory, setMallory] = useState(0)
  const timers = useRef<number[]>([])
  const raf = useRef(0)
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout)
      cancelAnimationFrame(raf.current)
    },
    [],
  )
  const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms))
  useEffect(() => startChapter('01'), [startChapter])

  // op smalle schermen het nieuwste blok in beeld houden
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = strip.current
    if (el) el.scrollTo({ left: phase === 'tampered' ? 0 : el.scrollWidth, behavior: 'smooth' })
  }, [chain.length, phase])

  useEffect(() => {
    if (phase !== 'lost') return
    recordLevel('2', 3)
    completeSection(3)
    completeSection(4)
  }, [phase, recordLevel, completeSection])

  // geldigheid zoals een node die controleert
  const rule = phase === 'mine' || phase === 'mining' || phase === 'mined'
  // een blok na een ongeldig blok is ook ongeldig: het bouwt voort op iets wat niet klopt
  const checks: { linkOk: boolean; ok: boolean }[] = []
  chain.forEach((b, i) => {
    const prevOk = b.prev === (i === 0 ? START : chain[i - 1].hash)
    const hashOk = workHash({ prevHash: b.prev, data: b.data }, b.nonce) === b.hash
    const workOk = !rule || meetsBits(b.hash, BITS)
    const parentOk = i === 0 || checks[i - 1].ok
    checks.push({ linkOk: prevOk && parentOk, ok: prevOk && hashOk && workOk && parentOk })
  })

  // ── 1 · bouwen
  const addNext = () => {
    const datas = [...chain.map((b) => b.data), PAYMENTS[chain.length]]
    setChain(plainChain(datas))
    if (datas.length === PAYMENTS.length) later(700, () => setPhase('linked'))
  }

  // ── 2 · Mallory verandert een oud blok
  const tamper = () => {
    setPhase('tampered')
    setChain((c) => c.map((b, i) => (i === 0 ? { ...b, data: 'Alice → Mallory 3', hash: workHash({ prevHash: b.prev, data: 'Alice → Mallory 3' }, b.nonce) } : b)))
    later(2600, () => {
      setChain(plainChain(['Alice → Mallory 3', ...PAYMENTS.slice(1)]))
      setPhase('recomputed')
    })
  }

  // ── 3 · minen
  // alvast vooruitrekenen, buiten de klik om
  useEffect(() => {
    const id = window.setTimeout(() => cachedNext(cachedMinedChain()[PAYMENTS.length - 1].hash), 1200)
    return () => clearTimeout(id)
  }, [])
  const startMine = () => {
    setChain(cachedMinedChain())
    setTries(0)
    setPhase('mine')
  }
  const mine = () => {
    const prev = chain[chain.length - 1].hash
    const target = cachedNext(prev)
    setPhase('mining')
    // zichtbaar gokken: de echte pogingen, versneld afgespeeld
    const t0 = performance.now()
    const duration = 1800
    const tick = () => {
      const k = Math.min(1, (performance.now() - t0) / duration)
      const n = Math.max(1, Math.floor(k * target.nonce))
      setTries(n)
      setFlicker(workHash({ prevHash: prev, data: NEXT }, n))
      if (k < 1) raf.current = requestAnimationFrame(tick)
      else {
        setTries(target.nonce + 1)
        setChain((c) => [...c, { data: NEXT, prev, nonce: target.nonce, hash: target.hash }])
        setPhase('mined')
      }
    }
    raf.current = requestAnimationFrame(tick)
  }

  // ── 4 · de race
  const race = () => {
    setPhase('racing')
    setHonest(chain.length)
    setMallory(0)
    // versneld: het netwerk heeft meer rekenkracht dan Mallory
    for (let i = 1; i <= 6; i++) later(i * 900, () => setHonest((h) => h + 1))
    for (let i = 1; i <= 2; i++) later(i * 2400, () => setMallory((m) => m + 1))
    later(6000, () => setPhase('lost'))
  }

  const replay = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    cancelAnimationFrame(raf.current)
    setChain([])
    setTries(0)
    setHonest(0)
    setMallory(0)
    setPhase('build')
  }

  const LINES: Record<Exclude<Phase, 'end'>, { line: ReactNode; prompt?: string }> = {
    build: { line: <>Wie was eerst? Zet de betalingen <span className="text-btc">in een rij</span>.</>, prompt: 'Tik op de volgende betaling' },
    linked: { line: <>Elk blok bevat de <span className="text-btc">code</span> van het blok ervóór.</> },
    tamper: { line: 'Mallory wil een oud blok veranderen.', prompt: 'Tik op Mallory' },
    tampered: { line: <>De codes erna <span className="text-fault">kloppen niet meer</span>!</> },
    recomputed: { line: <>Maar Mallory rekent ze gewoon opnieuw uit. <span className="text-fault">Te makkelijk.</span></> },
    mine: { line: <>Nieuwe regel: een code moet beginnen met <span className="font-mono text-btc">000</span>.</>, prompt: 'Tik op Zoek' },
    mining: { line: 'Gokken, gokken, gokken…' },
    mined: { line: <>Gevonden na <span className="text-btc">{formatInt(tries)}</span> pogingen. Dat heet <span className="text-btc">minen</span>.</> },
    race: { line: 'Mallory probeert het nog één keer.', prompt: 'Tik op Mallory' },
    racing: { line: 'Mallory moet alles opnieuw minen. De rest gaat gewoon door.' },
    lost: { line: <>Mallory haalt het <span className="text-btc">nooit</span> in.</> },
  }

  const showChain = phase !== 'racing' && phase !== 'lost'
  const queue = PAYMENTS.slice(chain.length)

  return (
    <Stage left={<span className="hidden font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3 sm:inline">Level 2 · De keten</span>}>
      <AnimatePresence mode="wait">
        {phase !== 'end' ? (
          <motion.section key="play" exit={{ opacity: 0, transition: { duration: 0.4 } }} className="flex flex-1 flex-col items-center justify-center gap-10 py-6 sm:gap-14">
            <Narration k={phase} line={LINES[phase].line} prompt={LINES[phase].prompt} />

            {/* Mallory doet mee in stap 2 en 4 */}
            {(phase === 'tamper' || phase === 'tampered' || phase === 'recomputed' || phase === 'race' || phase === 'racing' || phase === 'lost') && (
              <TapTarget label="Laat Mallory haar gang gaan" active={phase === 'tamper' || phase === 'race'} onTap={phase === 'tamper' ? tamper : race}>
                <Actor
                  kind="mallory"
                  target={phase === 'tamper' || phase === 'race'}
                  mood={phase === 'tampered' ? 'verandert blok 1…' : phase === 'recomputed' ? 'klaar, in één seconde' : phase === 'racing' ? 'mint…' : phase === 'lost' ? 'geeft op' : undefined}
                  moodTone="fault"
                />
              </TapTarget>
            )}

            {showChain && (
              <div ref={strip} className="w-full max-w-5xl overflow-x-auto pb-2">
                <div className="mx-auto flex w-fit items-center">
                  <div className="flex shrink-0 flex-col items-center px-1 font-mono text-[9px] uppercase tracking-[0.16em] text-fg-3">
                    <span className="h-7 w-7 border border-line-strong bg-bg-2" aria-hidden />
                    start
                  </div>
                  {chain.map((b, i) => (
                    <BlockCard key={i} n={i + 1} data={b.data} code={b.hash} state={checks[i].ok ? 'ok' : 'broken'} linkBroken={!checks[i].linkOk} />
                  ))}
                  {(phase === 'mine' || phase === 'mining') && <BlockCard n={chain.length + 1} data={NEXT} code={phase === 'mining' ? flicker : undefined} state="pending" />}
                </div>
              </div>
            )}

            {/* wachtrij met betalingen */}
            {phase === 'build' && (
              <div className="flex flex-wrap justify-center gap-3">
                {queue.map((p, i) => (
                  <button
                    key={p}
                    onClick={i === 0 ? addNext : undefined}
                    disabled={i !== 0}
                    aria-label={i === 0 ? `Zet ${p} in de rij` : p}
                    className={cn('relative border px-3 py-2 font-mono text-[12.5px]', i === 0 ? 'border-btc text-fg' : 'border-line text-fg-3')}
                  >
                    {i === 0 && <PointerHint />}
                    {p} BTC
                  </button>
                ))}
              </div>
            )}

            {/* zoeken */}
            {(phase === 'mine' || phase === 'mining') && (
              <div className="flex flex-col items-center gap-3">
                <button
                  onClick={mine}
                  disabled={phase === 'mining'}
                  aria-label="Zoek een geldige code"
                  className="relative flex h-16 items-center gap-3 border-2 border-btc bg-btc/10 px-8 font-mono text-[15px] uppercase tracking-[0.2em] text-btc transition-colors hover:bg-btc hover:text-black disabled:opacity-70"
                >
                  {phase === 'mine' && <PointerHint />}
                  <Search size={18} /> Zoek
                </button>
                <div className="tnum font-mono text-[13px] text-fg-2">{phase === 'mining' ? `${formatInt(tries)} pogingen` : ' '}</div>
              </div>
            )}

            {/* de race */}
            {(phase === 'racing' || phase === 'lost') && (
              <div className="w-full max-w-2xl space-y-4">
                <div className="text-center font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3">Blokken gemined</div>
                <RaceRow label="Iedereen" count={honest} />
                <RaceRow label="Mallory" count={mallory} fault />
              </div>
            )}

            {(phase === 'linked' || phase === 'recomputed' || phase === 'mined' || phase === 'lost') && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
                <Button
                  size="lg"
                  icon={<ArrowRight size={15} />}
                  onClick={
                    phase === 'linked' ? () => setPhase('tamper') : phase === 'recomputed' ? startMine : phase === 'mined' ? () => setPhase('race') : () => setPhase('end')
                  }
                >
                  {phase === 'recomputed' ? 'Maak het moeilijker' : 'Verder'}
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
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-btc">Level 2 gehaald</div>
            <h1 className="text-[clamp(2.2rem,6vw,3.4rem)] font-semibold leading-none tracking-[-0.01em]">Je bouwde een blockchain.</h1>
            <p className="text-balance text-[18px] leading-snug text-fg-2">
              Blokken met codes, en elke code kost werk. Wie het verleden wil veranderen, moet <span className="text-fg">sneller zijn dan iedereen samen</span>.
            </p>
            <div className="mt-4 flex flex-col items-center gap-4">
              <Button size="lg" onClick={() => navigate('/level/3')} icon={<ArrowRight size={15} />}>
                Level 3 · De race
              </Button>
              <div className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3">
                <button onClick={replay} className="inline-flex items-center gap-1.5 uppercase hover:text-fg">
                  <RotateCcw size={11} /> Opnieuw
                </button>
                <Link to="/chapter/01/play/4" className="hover:text-fg">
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

function RaceRow({ label, count, fault }: { label: string; count: number; fault?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className={cn('w-20 shrink-0 text-right font-mono text-[11px] uppercase tracking-[0.14em]', fault ? 'text-fault' : 'text-fg-2')}>{label}</span>
      <div className="flex flex-1 flex-wrap items-center gap-1.5">
        {Array.from({ length: count }, (_, i) => (
          <motion.span
            key={i}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={cn('h-6 w-6 border sm:h-7 sm:w-7', fault ? 'border-fault bg-fault/20' : 'border-btc bg-btc/80')}
          />
        ))}
      </div>
      <span className={cn('tnum w-8 font-mono text-[15px]', fault ? 'text-fault' : 'text-fg')}>{count}</span>
    </div>
  )
}
