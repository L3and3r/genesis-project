import { RotateCcw, Scissors } from 'lucide-react'
import { useMemo, useState } from 'react'
import { OriginTag, Panel } from '@/components/ui'
import { hashPair, merkleLevels } from '@/simulation/blockchain/merkle'
import { cn } from '@/utils/cn'
import { formatInt } from '@/utils/format'
import { BLOCK_TXIDS, BLOCK_TXS, HASH_BYTES, HEADER_BYTES, TX_BYTES, YOUR_TX } from './demoBlock'
import type { SectionDemoProps } from './registry'
import { Hash, Note, Readout, Step, Verdict } from './parts'

const LEVELS = merkleLevels(BLOCK_TXIDS) // [bladeren, ..., [root]]
const TOP = LEVELS.length - 1
const ROOT = LEVELS[TOP][0]
const key = (level: number, i: number) => `${level}:${i}`

/** Bladeren onder knoop (level, i) */
const leavesUnder = (level: number, i: number) => {
  const w = 2 ** level
  return Array.from({ length: w }, (_, k) => i * w + k)
}
const containsYours = (level: number, i: number) => leavesUnder(level, i).includes(YOUR_TX)

/** Is deze knoop verborgen omdat een voorouder gesnoeid is? */
function hiddenBy(pruned: Set<string>, level: number, i: number) {
  for (let l = level + 1, j = Math.floor(i / 2); l <= TOP; l++, j = Math.floor(j / 2)) if (pruned.has(key(l, j))) return true
  return false
}

/**
 * Herberekent de root uit wat er na het snoeien over is:
 * gesnoeide knopen leveren alleen hun opgeslagen hash, de rest wordt opnieuw gehasht.
 */
function rootFrom(pruned: Set<string>, level = TOP, i = 0): string {
  if (pruned.has(key(level, i))) return LEVELS[level][i]
  if (level === 0) return BLOCK_TXIDS[i]
  const left = rootFrom(pruned, level - 1, i * 2)
  const rightExists = i * 2 + 1 < LEVELS[level - 1].length
  return hashPair(left, rightExists ? rootFrom(pruned, level - 1, i * 2 + 1) : left)
}

const YEAR_BYTES = HEADER_BYTES * 6 * 24 * 365

/** §7 Reclaiming Disk Space: snoei de merkle-boom; de root blijft gelijk. */
export function PruneDemo({ onComplete, completed }: SectionDemoProps) {
  const [pruned, setPruned] = useState<Set<string>>(new Set())
  const [refused, setRefused] = useState(false)

  const root = useMemo(() => rootFrom(pruned), [pruned])
  const keptTxs = BLOCK_TXS.map((_, i) => i).filter((i) => !hiddenBy(pruned, 0, i) && !pruned.has(key(0, i)))
  const storedHashes = [...pruned].filter((k) => {
    const [l, i] = k.split(':').map(Number)
    return !hiddenBy(pruned, l, i)
  }).length
  const bytes = keptTxs.length * TX_BYTES + storedHashes * HASH_BYTES
  const onlyYours = keptTxs.length === 1 && keptTxs[0] === YOUR_TX

  const toggle = (level: number, i: number) => {
    if (level === TOP) return
    if (containsYours(level, i)) {
      setRefused(true)
      return
    }
    setRefused(false)
    const k = key(level, i)
    const next = new Set(pruned)
    if (next.has(k)) next.delete(k)
    else {
      next.add(k)
      // gesnoeide nakomelingen zijn overbodig zodra een voorouder gesnoeid is
      for (const d of [...next]) {
        const [l, j] = d.split(':').map(Number)
        if (l < level && Math.floor(j / 2 ** (level - l)) === i) next.delete(d)
      }
    }
    setPruned(next)
    const left = BLOCK_TXS.map((_, x) => x).filter((x) => !hiddenBy(next, 0, x) && !next.has(key(0, x)))
    if (!completed && left.length === 1 && left[0] === YOUR_TX) onComplete()
  }

  return (
    <div className="space-y-4">
      <Panel
        code="DEMO.07"
        title="Snoei de merkle-boom"
        active={!completed}
        aside={
          <div className="flex items-center gap-2">
            <OriginTag origin="simulated" />
            <button onClick={() => setPruned(new Set())} className="text-fg-3 hover:text-fg" aria-label="Boom herstellen" title="Boom herstellen">
              <RotateCcw size={13} />
            </button>
          </div>
        }
      >
        <Step n={1} title="Gooi alles weg behalve jouw transactie" done={onlyYours}>
          <Note>
            Een blok met acht transacties. De bladeren zijn txid’s; elk niveau erboven is de dubbele SHA-256 van twee kinderen, net als in
            Bitcoin. Alleen de root staat in de block header. Klik op een knoop om die tak te snoeien: je bewaart dan alleen zijn hash. Hoe hoger
            je knipt, hoe minder je bewaart.
          </Note>
        </Step>

        {/* boom */}
        <div className="mt-4 overflow-x-auto">
          <div className="min-w-[288px] space-y-2">
            {[...LEVELS.keys()].reverse().map((level) => (
              <div key={level} className="grid grid-cols-8 gap-1">
                {LEVELS[level].map((h, i) => {
                  const hidden = hiddenBy(pruned, level, i)
                  const isPruned = pruned.has(key(level, i))
                  const mine = containsYours(level, i)
                  const isRoot = level === TOP
                  const label = isRoot ? 'Merkle root' : level === 0 ? BLOCK_TXS[i] : `Knoop niveau ${level}, ${i + 1}`
                  return (
                    <button
                      key={i}
                      onClick={() => toggle(level, i)}
                      disabled={hidden || isRoot}
                      aria-pressed={isPruned}
                      aria-label={`${label}${isPruned ? ' (gesnoeid)' : ''}`}
                      title={label}
                      style={{ gridColumn: `span ${2 ** level} / span ${2 ** level}` }}
                      className={cn(
                        'min-w-0 border px-1 py-1.5 text-center font-mono text-[10px] transition-colors',
                        hidden && 'invisible',
                        isRoot && 'cursor-default border-btc text-btc',
                        !isRoot && isPruned && 'border-dashed border-fg-3 bg-bg text-fg-3',
                        !isRoot && !isPruned && mine && 'border-btc/70 text-fg',
                        !isRoot && !isPruned && !mine && 'border-line text-fg-2 hover:border-fg-2',
                      )}
                    >
                      {isPruned && <Scissors size={9} className="mr-1 inline" />}
                      {h.slice(0, level === 0 ? 4 : 8)}
                      {level === 0 && !isPruned && <div className={cn('mt-0.5 truncate text-[9px]', mine ? 'text-btc' : 'text-fg-3')}>{i === YOUR_TX ? 'jij' : `tx ${i}`}</div>}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <Readout label="Volledige tx" value={keptTxs.length} />
          <Readout label="Bewaarde hashes" value={storedHashes} />
          <Readout label="Opslag" value={`${formatInt(bytes)} B`} />
        </div>
        <div className="mt-2 font-mono text-[11px] text-fg-3">
          ongesnoeid: {formatInt(BLOCK_TXS.length * TX_BYTES)} B · tx ±{TX_BYTES} B (indicatief) · hash {HASH_BYTES} B
        </div>

        <div className="mt-4 space-y-2" aria-live="polite">
          <Verdict ok={root === ROOT}>
            Herberekende root <Hash value={root} /> {root === ROOT ? 'is gelijk aan de root in de header.' : 'wijkt af.'}
          </Verdict>
          {refused && <Verdict ok={false}>Deze tak bevat jouw transactie. Die wil je juist bewaren.</Verdict>}
          {onlyYours && (
            <Note className="text-fg">
              Over: jouw transactie plus {storedHashes} hash{storedHashes === 1 ? '' : 'es'}.{' '}
              {storedHashes === 3
                ? 'Minimaler kan niet: log₂ 8 = 3. Precies dit setje is een merkle-bewijs, de basis van §8.'
                : 'Het kan met minder: knip hoger in de boom. Het minimum is 3 (log₂ 8).'}
            </Note>
          )}
        </div>
      </Panel>

      <Panel code="DISK" title="Alleen headers bewaren" aside={<OriginTag origin="protocol" />}>
        <div className="font-mono text-[13px] text-fg-2">
          {HEADER_BYTES} B × 6 per uur × 24 × 365 = <span className="text-fg">{formatInt(YEAR_BYTES)} B</span> ≈{' '}
          <span className="text-btc">{(YEAR_BYTES / 1e6).toLocaleString('nl-NL', { maximumFractionDigits: 1 })} MB per jaar</span>
        </div>
        <Note className="mt-2">Zelfs na decennia passen alle headers op een telefoon. De transacties zelf zijn wat ruimte kost.</Note>
      </Panel>
    </div>
  )
}
