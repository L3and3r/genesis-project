import { ChevronLeft, ChevronRight, Pickaxe, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Button, OriginTag, Panel } from '@/components/ui'
import { cn } from '@/utils/cn'
import type { SectionDemoProps } from './registry'
import { Note, Readout, Step, Verdict } from './parts'

/* ───────────── deel 1 · de zes stappen ───────────── */

const STEPS = [
  { title: 'Transacties gaan naar alle nodes', text: 'Alice stuurt haar transactie naar de nodes die ze kent. Die sturen hem door, tot (bijna) iedereen hem heeft.' },
  { title: 'Elke node verzamelt ze in een blok', text: 'Iedere miner zet de nieuwe transacties in zijn eigen kandidaatblok, met de hash van het laatste blok als vorige hash.' },
  { title: 'Elke node zoekt proof-of-work', text: 'Alle miners proberen tegelijk nonces, ieder voor zijn eigen kandidaatblok. Wie het eerst een geldige hash vindt, is willekeurig, maar gewogen naar rekenkracht.' },
  { title: 'Wie het vindt, stuurt het blok rond', text: 'Node C vindt een geldige hash en stuurt het blok naar de andere nodes.' },
  { title: 'Nodes controleren het blok', text: 'Elke node controleert zelf: klopt de proof-of-work, zijn alle handtekeningen geldig, is geen input al uitgegeven? Pas dan accepteert hij het blok.' },
  { title: 'Acceptatie = verder bouwen', text: 'Een node laat zien dat hij het blok accepteert door aan het volgende te werken, met de hash van dit blok als vorige hash. Er wordt niet gestemd.' },
]

const NODES = [
  { id: 'A', x: 60, y: 50 },
  { id: 'B', x: 170, y: 28 },
  { id: 'C', x: 270, y: 70 },
  { id: 'D', x: 250, y: 160 },
  { id: 'E', x: 140, y: 180 },
  { id: 'F', x: 45, y: 140 },
]
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 4], [1, 3], [2, 4],
]
const ORIGIN = 0 // Alice' node
const FINDER = 2 // node C vindt het blok

function SixSteps({ step }: { step: number }) {
  const s = step + 1 // 1..6
  const edgeOn = (a: number, b: number) => (s === 1 ? true : s === 4 ? a === FINDER || b === FINDER : false)
  return (
    <svg viewBox="0 0 320 210" className="w-full" role="img" aria-label={`Stap ${s}: ${STEPS[step].title}`}>
      {EDGES.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={NODES[a].x}
          y1={NODES[a].y}
          x2={NODES[b].x}
          y2={NODES[b].y}
          className={cn('transition-colors duration-500', edgeOn(a, b) ? 'stroke-btc' : 'stroke-line-strong')}
          strokeWidth={edgeOn(a, b) ? 1.5 : 1}
          strokeDasharray={s === 1 || s === 4 ? '4 3' : undefined}
        />
      ))}
      {NODES.map((n, i) => {
        const finder = i === FINDER && s >= 4
        return (
          <g key={n.id} transform={`translate(${n.x} ${n.y})`}>
            <rect
              x={-14}
              y={-14}
              width={28}
              height={28}
              className={cn(
                'transition-colors duration-500',
                finder ? 'fill-btc stroke-btc' : s === 3 ? 'fill-bg-2 stroke-btc' : 'fill-bg-2 stroke-line-strong',
                s === 3 && 'animate-pulse',
              )}
            />
            <text textAnchor="middle" dy={4} className={cn('font-mono text-[11px]', finder ? 'fill-black' : 'fill-fg')}>
              {n.id}
            </text>
            {/* transactie aanwezig */}
            {s >= 1 && <circle cx={14} cy={-14} r={3} className="fill-btc" />}
            {/* kandidaatblok */}
            {s >= 2 && s <= 3 && <rect x={-9} y={18} width={18} height={9} className="fill-none stroke-fg-3" />}
            {/* gecontroleerd */}
            {s >= 5 && !finder && (
              <text x={0} y={30} textAnchor="middle" className="fill-btc font-mono text-[10px]">
                ✓
              </text>
            )}
            {/* bouwt verder */}
            {s === 6 && (
              <text x={0} y={42} textAnchor="middle" className="fill-fg-3 font-mono text-[8px]">
                → #101
              </text>
            )}
          </g>
        )
      })}
      {s === 1 && (
        <text x={NODES[ORIGIN].x} y={NODES[ORIGIN].y - 22} textAnchor="middle" className="fill-btc font-mono text-[9px]">
          Alice
        </text>
      )}
    </svg>
  )
}

/* ───────────── deel 2 · splitsing ───────────── */

type Branch = 'a' | 'b'
interface ForkNode {
  id: string
  /** Welk blok #101 zag deze node het eerst? */
  first: Branch
  hashrate: number
}
const FORK_NODES: ForkNode[] = [
  { id: 'A', first: 'a', hashrate: 25 },
  { id: 'B', first: 'a', hashrate: 15 },
  { id: 'C', first: 'a', hashrate: 15 },
  { id: 'D', first: 'b', hashrate: 20 },
  { id: 'E', first: 'b', hashrate: 15 },
  { id: 'F', first: 'b', hashrate: 10 },
]
const shareOf = (b: Branch) => FORK_NODES.filter((n) => n.first === b).reduce((s, n) => s + n.hashrate, 0)

const QUIZ = [
  { id: 'orphan', text: 'Het blok verdwijnt uit de keten; zijn transacties gaan terug naar de wachtrij', ok: true },
  { id: 'both', text: 'Beide blokken blijven geldig naast elkaar', ok: false },
  { id: 'vote', text: 'De nodes stemmen alsnog welk blok ze willen houden', ok: false },
]

/** §5 Network: de zes stappen en een splitsing die zichzelf oplost. */
export function NetworkDemo({ onComplete, completed }: SectionDemoProps) {
  const [step, setStep] = useState(0)
  const [winner, setWinner] = useState<{ branch: Branch; finder: string } | null>(null)
  const [answer, setAnswer] = useState<string | null>(null)

  const mineNext = () => {
    // wie het volgende blok vindt is willekeurig, gewogen naar rekenkracht
    let r = Math.random() * 100
    let finder = FORK_NODES[0]
    for (const n of FORK_NODES) {
      r -= n.hashrate
      if (r <= 0) {
        finder = n
        break
      }
    }
    setWinner({ branch: finder.first, finder: finder.id })
    setAnswer(null)
  }

  const choose = (id: string) => {
    setAnswer(id)
    if (!completed && QUIZ.find((q) => q.id === id)?.ok) onComplete()
  }

  const loser: Branch | null = winner ? (winner.branch === 'a' ? 'b' : 'a') : null
  const tipOf = (n: ForkNode): string => (winner ? `#102${winner.branch}` : `#101${n.first}`)

  return (
    <div className="space-y-4">
      <Panel code="DEMO.05" title="De zes stappen van het netwerk" active={!completed} aside={<OriginTag origin="protocol" />}>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
          <div className="border border-line bg-bg p-2">
            <SixSteps step={step} />
          </div>
          <div className="min-w-0">
            <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-btc">Stap {step + 1} / 6</div>
            <h4 className="mt-1 text-[15px] font-medium text-fg">{STEPS[step].title}</h4>
            <Note className="mt-2">{STEPS[step].text}</Note>
            <div className="mt-4 flex gap-2">
              <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} aria-label="Vorige stap">
                <ChevronLeft size={14} />
              </Button>
              <Button variant="ghost" onClick={() => setStep((s) => Math.min(5, s + 1))} disabled={step === 5} aria-label="Volgende stap">
                <ChevronRight size={14} />
              </Button>
            </div>
          </div>
        </div>
      </Panel>

      <Panel code="DEMO.05B" title="Twee blokken tegelijk" active={!completed} aside={<OriginTag origin="simulated" />}>
        <div className="space-y-6">
          <Step n={1} title="Een splitsing" done={Boolean(winner)}>
            <Note>
              Node A en node D vinden bijna tegelijk een geldig blok #101. Door vertraging in het netwerk ziet de ene helft eerst blok{' '}
              <b className="text-fg">101a</b>, de andere helft eerst <b className="text-fg">101b</b>. Elke node bouwt verder op het blok dat
              hij het eerst zag. Beide zijn geldig.
            </Note>

            {/* ketens */}
            <div className="mt-4 overflow-x-auto">
              <div className="flex min-w-[340px] items-center gap-2 font-mono text-[11px]">
                <div className="border border-line px-2 py-1.5 text-fg-2">#100</div>
                <div className="flex flex-col gap-2">
                  {(['a', 'b'] as Branch[]).map((b) => (
                    <div key={b} className="flex items-center gap-2">
                      <span className="h-px w-4 bg-line-strong" />
                      <div
                        className={cn(
                          'border px-2 py-1.5 transition-colors',
                          loser === b ? 'border-dashed border-fault/70 text-fault line-through' : 'border-btc/60 text-fg',
                        )}
                      >
                        #101{b}
                      </div>
                      {winner?.branch === b && (
                        <>
                          <span className="h-px w-4 bg-btc" />
                          <div className="border border-btc bg-btc/10 px-2 py-1.5 text-btc">#102{b}</div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* nodes */}
            <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {FORK_NODES.map((n) => {
                const switched = winner && n.first !== winner.branch
                return (
                  <li key={n.id} className={cn('border p-2 text-center', switched ? 'border-btc' : 'border-line')}>
                    <div className="font-mono text-[12px] text-fg">Node {n.id}</div>
                    <div className="mt-0.5 font-mono text-[10px] text-fg-3">{n.hashrate}% kracht</div>
                    <div className={cn('mt-1 font-mono text-[11px]', switched ? 'text-btc' : 'text-fg-2')}>volgt {tipOf(n)}</div>
                    {switched && <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-btc">gewisseld</div>}
                  </li>
                )
              })}
            </ul>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <Readout label="Kracht op tak a" value={`${shareOf('a')}%`} />
              <Readout label="Kracht op tak b" value={`${shareOf('b')}%`} />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={() => mineNext()} icon={<Pickaxe size={13} />}>
                {winner ? 'Nog een keer' : 'Mine het volgende blok'}
              </Button>
              {winner && (
                <Button variant="quiet" onClick={() => setWinner(null)} icon={<RotateCcw size={12} />}>
                  Terug naar de splitsing
                </Button>
              )}
            </div>
            <Note className="mt-2 text-fg-3">
              Wie het volgende blok vindt, is toeval, gewogen naar rekenkracht: tak a heeft {shareOf('a')}% kans, tak b {shareOf('b')}%.
            </Note>

            {winner && (
              <div className="mt-4 space-y-2" aria-live="polite">
                <Verdict ok>
                  Node {winner.finder} vond #102 bovenop #101{winner.branch}. Die tak is nu langer (meer werk). Alle nodes op tak {loser}{' '}
                  stappen over, zonder overleg: ze volgen gewoon de keten met het meeste werk.
                </Verdict>
              </div>
            )}
          </Step>

          {winner && (
            <Step n={2} title={`Wat gebeurt er met blok #101${loser}?`} done={QUIZ.find((q) => q.id === answer)?.ok}>
              <div role="radiogroup" aria-label={`Wat gebeurt er met blok #101${loser}`} className="grid gap-1.5">
                {QUIZ.map((q) => (
                  <button
                    key={q.id}
                    role="radio"
                    aria-checked={answer === q.id}
                    onClick={() => choose(q.id)}
                    className={cn(
                      'border px-3 py-2 text-left text-[13.5px] transition-colors',
                      answer === q.id ? (q.ok ? 'border-btc bg-btc/10 text-fg' : 'border-fault text-fault') : 'border-line text-fg-2 hover:border-line-strong',
                    )}
                  >
                    {q.text}
                  </button>
                ))}
              </div>
              {answer && (
                <Verdict ok={Boolean(QUIZ.find((q) => q.id === answer)?.ok)} className="mt-3">
                  {QUIZ.find((q) => q.id === answer)?.ok
                    ? `Klopt. #101${loser} wordt een "stale" blok. De beloning van de miner vervalt; transacties die niet ook in de winnende tak zitten, gaan terug naar de wachtrij. Daarom wacht je op een paar bevestigingen.`
                    : 'Nee. Er is maar één geschiedenis: de keten met het meeste werk. Een blok buiten die keten telt niet mee.'}
                </Verdict>
              )}
            </Step>
          )}
          {winner && (
            <Note className="text-fg-3">
              De paper zegt “de langste keten”. Bitcoin kiest preciezer de keten met het meeste opgetelde werk; bij gelijke moeilijkheid is dat
              hetzelfde.
            </Note>
          )}
        </div>
      </Panel>
    </div>
  )
}
