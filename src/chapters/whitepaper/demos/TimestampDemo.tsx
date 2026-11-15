import { Newspaper, RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button, OriginTag, Panel } from '@/components/ui'
import { buildChain, type StampItem } from '@/simulation/blockchain/hashChain'
import { cn } from '@/utils/cn'
import type { SectionDemoProps } from './registry'
import { Hash, Note, Step, Verdict } from './parts'

const ORIGINAL: StampItem[] = [
  { time: Date.UTC(2009, 0, 9, 10, 0), data: 'Alice → Bob 0,3 BTC' },
  { time: Date.UTC(2009, 0, 9, 10, 10), data: 'Bob → Carol 0,1 BTC' },
  { time: Date.UTC(2009, 0, 9, 10, 20), data: 'Alice → Charlie 0,2 BTC' },
  { time: Date.UTC(2009, 0, 9, 10, 30), data: 'Carol → Dave 0,05 BTC' },
  { time: Date.UTC(2009, 0, 9, 10, 40), data: 'Dave → Erin 0,02 BTC' },
]
const LAST = ORIGINAL.length - 1

const hhmm = (t: number) => new Date(t).toISOString().slice(11, 16)

/** §3 Timestamp Server: elke hash neemt de vorige mee; wie het verleden wijzigt, breekt alles daarna. */
export function TimestampDemo({ onComplete, completed }: SectionDemoProps) {
  const [items, setItems] = useState(ORIGINAL)
  // hashes die "in de krant" zijn gepubliceerd: die kun je niet meer terughalen
  const published = useMemo(() => buildChain(ORIGINAL), [])
  const current = useMemo(() => buildChain(items), [items])

  const broken = current.map((s, i) => s.hash !== published[i].hash)
  const firstBroken = broken.indexOf(true)
  const nBroken = broken.filter(Boolean).length
  const editedOld = firstBroken !== -1 && firstBroken < LAST

  const edit = (i: number, data: string) => {
    const next = items.map((it, j) => (j === i ? { ...it, data } : it))
    setItems(next)
    const b = buildChain(next).findIndex((s, k) => s.hash !== published[k].hash)
    if (!completed && b !== -1 && b < LAST) onComplete()
  }

  return (
    <Panel
      code="DEMO.03"
      title="Keten van tijdstempels"
      active={!completed}
      aside={
        <div className="flex items-center gap-2">
          <OriginTag origin="simulated" />
          <button onClick={() => setItems(ORIGINAL)} className="text-fg-3 hover:text-fg" aria-label="Herstel de keten" title="Herstel de keten">
            <RotateCcw size={13} />
          </button>
        </div>
      }
    >
      <Step n={1} title="Wijzig een oud item" done={editedOld}>
        <Note>
          Elke regel is een tijdstempel. Zijn hash (echte SHA-256) bevat de vorige hash, de tijd en de inhoud. De gepubliceerde hashes zijn al
          gepubliceerd, zoals Satoshi’s voorbeeld van een krant. Pas de tekst van een vroeg item aan, bijvoorbeeld het bedrag.
        </Note>
      </Step>

      <ol className="mt-4 space-y-0">
        {current.map((s, i) => {
          const bad = broken[i]
          return (
            <li key={i} className="relative">
              {i > 0 && (
                <div
                  aria-hidden
                  className={cn('ml-[19px] h-4 w-px transition-colors', bad ? 'bg-fault' : 'bg-line-strong')}
                />
              )}
              <div className={cn('border p-3 transition-colors', bad ? 'border-fault/70 bg-fault/5' : 'border-line')}>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className={cn('font-mono text-[10.5px] uppercase tracking-[0.14em]', bad ? 'text-fault' : 'text-fg-3')}>
                    #{i} · {hhmm(s.time)} UTC
                  </span>
                  {bad && <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fault">past niet meer</span>}
                </div>
                <label className="mt-2 block">
                  <span className="sr-only">Inhoud van tijdstempel {i}</span>
                  <input
                    value={items[i].data}
                    onChange={(e) => edit(i, e.target.value)}
                    className="w-full border border-line bg-bg px-2.5 py-1.5 font-mono text-[13px] text-fg outline-none focus:border-btc"
                  />
                </label>
                <dl className="mt-2 grid gap-1 text-[11px] sm:grid-cols-2 sm:gap-3">
                  <div className="min-w-0">
                    <dt className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-fg-3">Hash nu</dt>
                    <dd><Hash value={s.hash} tone={bad ? 'fault' : undefined} /></dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-fg-3">
                      <Newspaper size={10} /> Gepubliceerd
                    </dt>
                    <dd><Hash value={published[i].hash} /></dd>
                  </div>
                </dl>
              </div>
            </li>
          )
        })}
      </ol>

      <div className="mt-4 space-y-2" aria-live="polite">
        {firstBroken === -1 ? (
          <Verdict ok>Alle hashes komen overeen met wat gepubliceerd is.</Verdict>
        ) : (
          <>
            <Verdict ok={false}>
              Je wijzigde #{firstBroken}. Daardoor kloppen {nBroken} van de {current.length} gepubliceerde hashes niet meer: dat item
              {nBroken > 1 ? ' én alles wat erna kwam, omdat elke hash de vorige meeneemt' : ''}.
            </Verdict>
            <Note>
              Nieuwe hashes uitrekenen kan iedereen. Maar de oude staan al in de krant. Wie het verleden wil herschrijven, moet ook alles
              wat daarna gepubliceerd is vervangen. In §4 maakt proof-of-work dat bovendien duur.
            </Note>
            <Button variant="ghost" onClick={() => setItems(ORIGINAL)} icon={<RotateCcw size={12} />}>
              Herstel
            </Button>
          </>
        )}
      </div>
    </Panel>
  )
}
