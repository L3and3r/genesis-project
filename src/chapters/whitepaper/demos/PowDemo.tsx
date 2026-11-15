import { Hammer, Pause, Play, RotateCcw, StepForward } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, OriginTag, Panel } from '@/components/ui'
import { expectedAttempts, meetsBits, mineRange, workHash, type WorkItem } from '@/simulation/mining/miner'
import { cn } from '@/utils/cn'
import { formatInt } from '@/utils/format'
import type { SectionDemoProps } from './registry'
import { Hash, Note, Readout, Step, Verdict } from './parts'

const GENESIS_HASH = '000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f'
const LEVELS = [8, 12, 16, 20] as const
/** Moeilijkheid van de kleine keten in deel 2 */
const CHAIN_BITS = 12
const FRAME_BUDGET_MS = 12

/** Draait werk in stukjes per animatieframe, zodat de pagina soepel blijft. */
function useFrameLoop() {
  const [running, setRunning] = useState(false)
  const raf = useRef(0)
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const stop = () => {
    cancelAnimationFrame(raf.current)
    setRunning(false)
  }
  /** `slice` krijgt een tijdsbudget en geeft true terug als het klaar is. */
  const run = (slice: (budgetMs: number) => boolean) => {
    cancelAnimationFrame(raf.current)
    setRunning(true)
    const tick = () => {
      if (slice(FRAME_BUDGET_MS)) setRunning(false)
      else raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }
  return { running, run, stop }
}

/** Mine `w` vanaf `start` binnen een tijdsbudget. */
function mineFor(w: WorkItem, bits: number, start: number, budgetMs: number) {
  const t0 = performance.now()
  let nonce = start
  let tried = 0
  let r = mineRange(w, bits, nonce, 400)
  tried += r.tried
  while (!r.found && performance.now() - t0 < budgetMs) {
    nonce = r.nonce
    r = mineRange(w, bits, nonce, 400)
    tried += r.tried
  }
  return { ...r, tried }
}

interface ChainBlock {
  data: string
  prevHash: string
  nonce: number
  hash: string
}

const CHAIN_DATA = ['Blok 1 · Alice → Bob 0,3', 'Blok 2 · Bob → Carol 0,1', 'Blok 3 · Carol → Dave 0,05', 'Blok 4 · Dave → Erin 0,02']

function mineChain(): ChainBlock[] {
  const out: ChainBlock[] = []
  let prev = GENESIS_HASH
  for (const data of CHAIN_DATA) {
    const r = mineRange({ prevHash: prev, data }, CHAIN_BITS, 0, 10_000_000)
    out.push({ data, prevHash: prev, nonce: r.nonce, hash: r.hash })
    prev = r.hash
  }
  return out
}

/** Een blok is geldig als zijn hash bij de inhoud past, aan het target voldoet en de vorige hash klopt. */
function validity(chain: ChainBlock[]) {
  const out: { hash: string; powOk: boolean; linkOk: boolean; parentOk: boolean }[] = []
  chain.forEach((b, i) => {
    const h = workHash({ prevHash: b.prevHash, data: b.data }, b.nonce)
    // de verwijzing moet kloppen met de hash die het vorige blok nú heeft
    const linkOk = i === 0 ? b.prevHash === GENESIS_HASH : b.prevHash === out[i - 1].hash
    const parentOk = i === 0 || (out[i - 1].powOk && out[i - 1].linkOk && out[i - 1].parentOk)
    out.push({ hash: h, powOk: meetsBits(h, CHAIN_BITS), linkOk, parentOk })
  })
  return out
}

/** §4 Proof-of-Work: zelf een geldige hash vinden en daarna het verleden herschrijven. */
export function PowDemo({ onComplete, completed }: SectionDemoProps) {
  // ── deel 1 · minen
  const [bits, setBits] = useState<number>(12)
  const [nonce, setNonce] = useState(0)
  const [tried, setTried] = useState(0)
  const [found, setFound] = useState<{ nonce: number; hash: string } | null>(null)
  const [lastHash, setLastHash] = useState(() => workHash({ prevHash: GENESIS_HASH, data: CHAIN_DATA[0] }, 0))
  const [everFound, setEverFound] = useState(false)
  const miner = useFrameLoop()
  const work: WorkItem = { prevHash: GENESIS_HASH, data: CHAIN_DATA[0] }

  const resetMine = (b = bits) => {
    miner.stop()
    setBits(b)
    setNonce(0)
    setTried(0)
    setFound(null)
    setLastHash(workHash(work, 0))
  }

  const tryOne = () => {
    const h = workHash(work, nonce)
    setLastHash(h)
    setTried((t) => t + 1)
    if (meetsBits(h, bits)) {
      setFound({ nonce, hash: h })
      setEverFound(true)
    } else setNonce((n) => n + 1)
  }

  const startMining = () => {
    let n = nonce
    let total = tried
    miner.run((budget) => {
      const r = mineFor(work, bits, n, budget)
      total += r.tried
      setTried(total)
      setLastHash(r.hash)
      if (r.found) {
        setNonce(r.nonce)
        setFound({ nonce: r.nonce, hash: r.hash })
        setEverFound(true)
        return true
      }
      n = r.nonce
      setNonce(n)
      return false
    })
  }

  // ── deel 2 · herschrijven
  const original = useMemo(() => mineChain(), [])
  const [chain, setChain] = useState<ChainBlock[]>(original)
  const [rewriteTried, setRewriteTried] = useState(0)
  const [rewritten, setRewritten] = useState(false)
  const rewriter = useFrameLoop()
  const checks = validity(chain)
  const firstBad = checks.findIndex((c) => !c.powOk || !c.linkOk)
  const isOk = (c: (typeof checks)[number]) => c.powOk && c.linkOk && c.parentOk
  const edited = chain.some((b, i) => b.data !== original[i].data)

  useEffect(() => {
    if (!completed && everFound && rewritten) onComplete()
  }, [completed, everFound, rewritten, onComplete])

  const editBlock = (i: number, data: string) => {
    rewriter.stop()
    setRewritten(false)
    setRewriteTried(0)
    setChain((c) => c.map((b, j) => (j === i ? { ...b, data } : b)))
  }

  const rewrite = () => {
    if (firstBad === -1) return
    let i = firstBad
    let n = 0
    let total = 0
    let local = chain.map((b) => ({ ...b }))
    rewriter.run((budget) => {
      const prevHash = i === 0 ? GENESIS_HASH : local[i - 1].hash
      const r = mineFor({ prevHash, data: local[i].data }, CHAIN_BITS, n, budget)
      total += r.tried
      setRewriteTried(total)
      if (r.found) {
        local = local.map((b, j) => (j === i ? { ...b, prevHash, nonce: r.nonce, hash: r.hash } : b))
        setChain(local)
        i += 1
        n = 0
        if (i >= local.length) {
          setRewritten(true)
          return true
        }
      } else n = r.nonce
      return false
    })
  }

  const zerosHex = Math.floor(bits / 4)
  const progress = Math.min(100, (tried / expectedAttempts(bits)) * 100)

  return (
    <div className="space-y-4">
      <Panel code="DEMO.04" title="Mine een blok" active={!completed} aside={<OriginTag origin="simulated" />}>
        <div className="space-y-6">
          <Step n={1} title="Kies de moeilijkheid" done={tried > 0}>
            <Note>
              De hash (dubbele SHA-256, zoals Bitcoin) moet met een aantal nul-bits beginnen. Elk extra bit verdubbelt het verwachte werk. Er
              valt niets te berekenen of te slim af te zijn: je probeert gewoon nonces tot er één past.
            </Note>
            <div role="radiogroup" aria-label="Moeilijkheid" className="mt-3 inline-flex flex-wrap border border-line">
              {LEVELS.map((b) => (
                <button
                  key={b}
                  role="radio"
                  aria-checked={bits === b}
                  onClick={() => resetMine(b)}
                  disabled={miner.running}
                  className={cn(
                    'px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.12em] transition-colors disabled:opacity-50',
                    bits === b ? 'bg-btc text-black' : 'text-fg-2 hover:text-fg',
                  )}
                >
                  {b} bits · ~{formatInt(expectedAttempts(b))}
                </button>
              ))}
            </div>
          </Step>

          <Step n={2} title="Zoek een nonce die werkt" done={Boolean(found)}>
            <div className="border border-line bg-bg p-3 font-mono text-[12px] leading-relaxed">
              <div className="text-fg-3">vorige hash</div>
              <Hash value={GENESIS_HASH} />
              <div className="mt-2 text-fg-3">inhoud</div>
              <div className="text-fg-2">{work.data}</div>
              <div className="mt-2 text-fg-3">nonce</div>
              <div className="tnum text-[15px] text-fg">{formatInt(found ? found.nonce : nonce)}</div>
              <div className="mt-2 text-fg-3">hash</div>
              <Hash value={found ? found.hash : lastHash} short={false} className="text-[11.5px]" />
              <div className="mt-2 text-fg-3">target</div>
              <div className="text-fg-2">
                begint met {bits} nul-bits{zerosHex > 0 ? ` (${'0'.repeat(zerosHex)}… in hex)` : ''}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="ghost" onClick={tryOne} disabled={miner.running || Boolean(found)} icon={<StepForward size={13} />}>
                Probeer één nonce
              </Button>
              {miner.running ? (
                <Button variant="ghost" onClick={miner.stop} icon={<Pause size={13} />}>
                  Pauze
                </Button>
              ) : (
                <Button onClick={startMining} disabled={Boolean(found)} icon={<Play size={13} />}>
                  Start mining
                </Button>
              )}
              {(found || tried > 0) && !miner.running && (
                <Button variant="quiet" onClick={() => resetMine()} icon={<RotateCcw size={12} />}>
                  Opnieuw
                </Button>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Readout label="Pogingen" value={formatInt(tried)} />
              <Readout label="Verwacht gemiddeld" value={formatInt(expectedAttempts(bits))} />
            </div>
            <div className="mt-2 h-1 bg-line" aria-hidden>
              <div className="h-full bg-btc transition-[width] duration-200" style={{ width: `${progress}%` }} />
            </div>

            <div className="mt-3" aria-live="polite">
              {found ? (
                <Verdict ok>
                  Gevonden na {formatInt(tried)} pogingen. Controleren kost iedereen maar één hash; vinden kostte er {formatInt(tried)}. Die
                  asymmetrie is proof-of-work.
                </Verdict>
              ) : tried > 0 && !miner.running ? (
                <Note>Nog geen geldige hash. Elke poging is los: eerdere mislukkingen brengen je niet dichterbij.</Note>
              ) : null}
            </div>
          </Step>
        </div>
      </Panel>

      <Panel
        code="DEMO.04B"
        title="Herschrijf het verleden"
        active={!completed && everFound}
        aside={<OriginTag origin="simulated" />}
      >
        <Step n={3} title="Wijzig blok 2 en maak de keten weer geldig" done={rewritten}>
          <Note>
            Een kleine keten van vier blokken, elk gemined op {CHAIN_BITS} bits. Pas de inhoud van blok 2 aan. Zijn nonce past dan niet meer, en
            omdat elk blok de hash van het vorige bevat, vallen de blokken erna ook om.
          </Note>
          {!everFound && <Note className="mt-2 text-fg-3">Vind eerst hierboven een geldige hash.</Note>}
        </Step>

        <ol className="mt-4 grid gap-2 sm:grid-cols-2">
          {chain.map((b, i) => {
            const c = checks[i]
            const ok = isOk(c)
            return (
              <li key={i} className={cn('min-w-0 border p-3 transition-colors', ok ? 'border-line' : 'border-fault/70 bg-fault/5')}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">Blok {i + 1}</span>
                  <span className={cn('font-mono text-[10px] uppercase tracking-[0.14em]', ok ? 'text-btc' : 'text-fault')}>
                    {ok ? 'geldig' : !c.powOk ? 'nonce past niet' : !c.linkOk ? 'verwijst naar oude hash' : 'bouwt op ongeldig blok'}
                  </span>
                </div>
                <label className="mt-2 block">
                  <span className="sr-only">Inhoud van blok {i + 1}</span>
                  <input
                    value={b.data}
                    onChange={(e) => editBlock(i, e.target.value)}
                    disabled={!everFound || rewriter.running}
                    className="w-full border border-line bg-bg px-2 py-1 font-mono text-[12px] text-fg outline-none focus:border-btc disabled:opacity-60"
                  />
                </label>
                <div className="mt-2 flex items-baseline justify-between gap-2 font-mono text-[11px] text-fg-3">
                  <span>nonce {formatInt(b.nonce)}</span>
                </div>
                <Hash value={c.hash} tone={ok ? undefined : 'fault'} className="text-[11px]" />
              </li>
            )
          })}
        </ol>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button onClick={rewrite} disabled={firstBad === -1 || rewriter.running || !everFound} icon={<Hammer size={13} />}>
            Herschrijf vanaf blok {firstBad === -1 ? '…' : firstBad + 1}
          </Button>
          {edited && !rewriter.running && (
            <Button
              variant="quiet"
              onClick={() => {
                setChain(original)
                setRewritten(false)
                setRewriteTried(0)
              }}
              icon={<RotateCcw size={12} />}
            >
              Origineel
            </Button>
          )}
        </div>

        <div className="mt-4 space-y-2" aria-live="polite">
          {(rewriter.running || rewritten) && (
            <div className="grid grid-cols-2 gap-3">
              <Readout label="Pogingen herschrijven" value={formatInt(rewriteTried)} />
              <Readout label="Nog te minen" value={`${firstBad === -1 ? 0 : chain.length - firstBad} blok(ken)`} />
            </div>
          )}
          {rewritten && (
            <>
              <Verdict ok>
                De keten is weer geldig, maar het kostte {formatInt(rewriteTried)} hashes: al het werk van het gewijzigde blok én elk blok
                erna.
              </Verdict>
              <Note>
                In het echte netwerk minet de rest intussen gewoon door. Elk nieuw blok maakt jouw achterstand groter. Hoe kansloos die race
                is, rekent §11 uit. Daarom kun je een transactie na een paar blokken als definitief beschouwen.
              </Note>
            </>
          )}
        </div>
      </Panel>
    </div>
  )
}
