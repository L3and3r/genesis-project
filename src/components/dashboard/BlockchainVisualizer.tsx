import { AnimatePresence, motion } from 'framer-motion'
import { Check, Newspaper, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Eyebrow, OriginTag, Panel } from '@/components/ui'
import { FIRST_BLOCKS, GENESIS_COINBASE_MESSAGE } from '@/data/historical-blocks/firstBlocks'
import { useDashboardAccess } from '@/hooks/useDashboardAccess'
import { DEMO_TARGET_ZEROS, type SimBlock } from '@/simulation/blockchain/simChain'
import { useSimulationStore } from '@/store/simulationStore'
import { cn } from '@/utils/cn'
import { formatInt } from '@/utils/format'
import { formatVirtual, leadingZeros, shortHash } from '@/utils/formatSim'

/** Hash met de voorloopnullen (het "bewijs van werk") in oranje. */
export function HashText({ hash, short = true, className }: { hash: string; short?: boolean; className?: string }) {
  const z = leadingZeros(hash)
  const text = short ? shortHash(hash, Math.min(13, Math.max(6, z + 3)), 4) : hash
  const zs = Math.min(z, text.length)
  return (
    <span className={cn('font-mono', className)}>
      <span className="text-btc">{text.slice(0, zs)}</span>
      <span>{text.slice(zs)}</span>
    </span>
  )
}

const CARD = 'w-[124px] sm:w-[164px]'

function BlockCard({
  b,
  selected,
  onSelect,
  fresh,
  simple,
}: {
  b: SimBlock
  selected: boolean
  onSelect: () => void
  fresh: boolean
  simple: boolean
}) {
  const { date, time } = formatVirtual(b.timestamp)
  const real = b.origin === 'historical'
  const genesis = real && b.height === 0
  return (
    <motion.button
      layout
      initial={{ opacity: 0, x: 48, scale: 0.94 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: -24, transition: { duration: 0.3 } }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`${genesis ? 'Genesis block' : `Block ${b.height}`}${real ? ' (echt)' : ' (simulatie)'}`}
      className={cn(
        'group relative shrink-0 border p-3 text-left transition-colors',
        CARD,
        real ? 'bg-card' : 'sim-hatch bg-card/70',
        selected ? 'border-btc/80' : genesis ? 'border-fg-3' : 'border-line hover:border-line-strong',
      )}
    >
      {genesis && <span aria-hidden className="absolute inset-x-0 top-0 h-[2px] bg-btc" />}
      {fresh && (
        <motion.span
          aria-hidden
          className="absolute inset-0 border border-btc"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 1.8, ease: 'easeOut' }}
        />
      )}
      <div className="flex items-center justify-between gap-2">
        <span className={cn('font-mono text-[9.5px] uppercase tracking-[0.16em]', genesis ? 'text-btc' : 'text-fg-3')}>
          {genesis ? 'Genesis' : simple ? 'Blok' : 'Block'}
        </span>
        <span
          className={cn(
            'font-mono text-[8.5px] uppercase tracking-[0.12em]',
            real ? 'text-fg-2' : 'text-btc/80',
          )}
        >
          {real ? (simple ? 'echt' : 'hist') : 'sim'}
        </span>
      </div>
      <div className="tnum mt-1 font-mono text-[22px] leading-none text-fg">#{formatInt(b.height)}</div>
      {simple ? (
        <div className="mt-3 space-y-1 text-[12px] text-fg-2">
          <div className="tnum font-mono text-[11px] text-fg-3">
            {date} · {time}
          </div>
          <div>
            {b.txCount} {b.txCount === 1 ? 'transactie' : 'transacties'}
          </div>
        </div>
      ) : (
        <dl className="mt-3 space-y-1 font-mono text-[10.5px]">
          <div className="flex justify-between gap-2">
            <dt className="text-fg-3">time</dt>
            <dd className="tnum text-fg-2">{time}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-fg-3">date</dt>
            <dd className="tnum text-fg-2">{date}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-fg-3">tx</dt>
            <dd className="tnum text-fg-2">{b.txCount}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-fg-3">hash</dt>
            <dd className="truncate text-fg-2">
              <HashText hash={b.hash} className="text-[10.5px]" />
            </dd>
          </div>
        </dl>
      )}
      {real && b.verified && (
        <span className="absolute bottom-1.5 right-2 text-btc/80" title="Hash nagerekend in je browser">
          <Check size={10} />
        </span>
      )}
    </motion.button>
  )
}

function Connector({ flash, kind = 'normal' }: { flash?: boolean; kind?: 'normal' | 'boundary' | 'gap' }) {
  if (kind === 'gap') {
    return (
      <motion.div layout className="flex w-7 shrink-0 items-center justify-center gap-1 sm:w-14" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-px w-1.5 bg-line-strong" />
        ))}
      </motion.div>
    )
  }
  return (
    <motion.div layout className={cn('relative flex shrink-0 items-center', kind === 'boundary' ? 'w-12 sm:w-20' : 'w-5 sm:w-9')} aria-hidden>
      <div className="h-px w-full bg-line-strong" />
      {flash && (
        <motion.div
          className="absolute inset-y-0 left-0 my-auto h-[2px] bg-btc"
          initial={{ width: '0%', opacity: 1 }}
          animate={{ width: '100%', opacity: [1, 1, 0] }}
          transition={{ duration: 1.6, times: [0, 0.5, 1] }}
          style={{ boxShadow: '0 0 10px rgba(247,147,26,0.8)' }}
        />
      )}
      {kind === 'boundary' ? (
        <>
          <span className="absolute left-1/2 top-1/2 h-[120px] w-px -translate-x-1/2 -translate-y-1/2 border-l border-dashed border-btc/50" />
          <span className="absolute left-1/2 top-[calc(50%+66px)] -translate-x-1/2 whitespace-nowrap font-mono text-[8.5px] uppercase tracking-[0.12em] text-btc">
            simulatie →
          </span>
          <span className="absolute left-1/2 top-[calc(50%-78px)] -translate-x-1/2 whitespace-nowrap font-mono text-[8.5px] uppercase tracking-[0.12em] text-fg-3">
            ← echt
          </span>
        </>
      ) : (
        <span className={cn('absolute left-1/2 h-1.5 w-1.5 -translate-x-1/2 border', flash ? 'border-btc bg-btc' : 'border-line-strong bg-bg')} />
      )}
    </motion.div>
  )
}

function CandidateCard({ simple }: { simple: boolean }) {
  const c = useSimulationStore((s) => s.candidate)
  const nonce = useSimulationStore((s) => s.nonce)
  const last = useSimulationStore((s) => s.lastHash)
  const running = useSimulationStore((s) => s.running)
  if (!c) return null
  return (
    <motion.div
      layout
      className={cn('sim-hatch relative shrink-0 border border-dashed border-btc/60 p-3', CARD)}
      aria-label="Volgend blok wordt gezocht"
      data-tour="candidate"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-btc">
          {running ? (simple ? 'Zoeken' : 'Mining') : 'Gepauzeerd'}
        </span>
        <span className={cn('h-1.5 w-1.5 bg-btc', running && 'animate-pulse-dot')} />
      </div>
      <div className="tnum mt-1 font-mono text-[22px] leading-none text-fg-2">#{formatInt(c.height)}</div>
      {simple ? (
        <div className="mt-3">
          <div className="text-[12px] leading-snug text-fg-2">Volgend blok wordt gezocht…</div>
          <div className="relative mt-3 h-px overflow-hidden bg-line-strong">
            {running && (
              <motion.span
                className="absolute inset-y-0 w-1/3 bg-btc"
                animate={{ left: ['-33%', '100%'] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}
          </div>
          <div className="mt-2 font-mono text-[10px] text-fg-3">
            {c.txCount} {c.txCount === 1 ? 'transactie' : 'transacties'} in dit blok
          </div>
        </div>
      ) : (
        <dl className="mt-3 space-y-1 font-mono text-[10.5px]">
          <div className="flex justify-between gap-2">
            <dt className="text-fg-3">nonce</dt>
            <dd className="tnum text-fg">{formatInt(nonce)}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-fg-3">tx</dt>
            <dd className="tnum text-fg-2">{c.txCount}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-fg-3">try</dt>
            <dd className="truncate text-fg-3">{last ? shortHash(last, 5, 3) : '—'}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-fg-3">need</dt>
            <dd className="text-btc">{'0'.repeat(DEMO_TARGET_ZEROS)}…</dd>
          </div>
        </dl>
      )}
    </motion.div>
  )
}

/** Uitleg bij het aangeklikte blok. Het genesis block krijgt zijn eigen verhaal. */
function BlockStory({ b, technical, onClose }: { b: SimBlock; technical: boolean; onClose: () => void }) {
  const real = b.origin === 'historical'
  const genesis = real && b.height === 0
  const reward = FIRST_BLOCKS.find((r) => r.height === b.height)?.rewardAddress
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="mt-3 border-t border-line pt-4"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Eyebrow tone={genesis ? 'btc' : 'fg'}>{genesis ? 'Genesis block · 3 januari 2009' : `Blok #${formatInt(b.height)}`}</Eyebrow>
          <OriginTag origin={real ? 'historical' : 'simulated'} />
          {real && b.verified && (
            <span className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-btc">
              <Check size={10} /> hash nagerekend in je browser
            </span>
          )}
        </div>
        <button onClick={onClose} aria-label="Sluiten" className="text-fg-3 hover:text-fg">
          <X size={14} />
        </button>
      </div>

      {genesis && (
        <figure className="mt-4 flex gap-4 border-l-2 border-btc bg-bg/60 p-4">
          <Newspaper size={20} className="mt-0.5 shrink-0 text-btc" />
          <div>
            <blockquote className="font-mono text-[13px] leading-relaxed text-fg sm:text-[14px]">“{GENESIS_COINBASE_MESSAGE}”</blockquote>
            <figcaption className="mt-2 text-[13px] leading-relaxed text-fg-2">
              Satoshi zette deze krantenkop van die dag letterlijk in het allereerste blok. Een tijdstempel én een statement: het
              ontstond midden in de bankencrisis.
              {technical && (
                <span className="text-fg-3">
                  {' '}
                  De tekst staat in de scriptSig van de coinbase-transactie; die transactie hasht exact naar de merkle root van dit blok.
                </span>
              )}
            </figcaption>
          </div>
        </figure>
      )}

      {!genesis && (
        <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-fg-2">
          {real
            ? `Een echt Bitcoin-blok uit januari 2009. Het bevat alleen de beloning van 50 BTC voor wie het vond: betalingen tussen mensen kwamen pas later.`
            : 'Dit blok heeft jouw simulatie gevonden. Het verwijst naar de hash van het blok ervoor, ook als dat een echt blok is.'}
        </p>
      )}

      {technical && (
        <div className="mt-4 grid gap-x-6 gap-y-3 font-mono text-[10.5px] sm:grid-cols-2 xl:grid-cols-4">
          <div className="min-w-0 xl:col-span-2">
            <Eyebrow>Hash</Eyebrow>
            <div className="mt-1 break-all text-fg-2">
              <HashText hash={b.hash} short={false} />
            </div>
          </div>
          <div className="min-w-0">
            <Eyebrow>Vorige hash</Eyebrow>
            <div className="mt-1 truncate text-fg-3" title={b.prevHash}>
              {genesis ? '000…000 (geen voorganger)' : shortHash(b.prevHash, 12, 6)}
            </div>
          </div>
          <div className="min-w-0">
            <Eyebrow>Nonce · merkle root</Eyebrow>
            <div className="mt-1 truncate text-fg-3">
              <span className="text-fg-2">{formatInt(b.nonce)}</span> · {shortHash(b.merkleRoot, 8, 4)}
            </div>
          </div>
          {reward && (
            <div className="min-w-0 sm:col-span-2 xl:col-span-4">
              <Eyebrow>Beloning 50 BTC naar</Eyebrow>
              <div className="mt-1 truncate text-fg-2">
                {reward}
                {genesis && <span className="text-fg-3"> · deze 50 BTC kunnen nooit worden uitgegeven</span>}
              </div>
            </div>
          )}
          {!real && (
            <div className="min-w-0 sm:col-span-2 xl:col-span-4 text-fg-3">
              Gesimuleerd: echte dubbele SHA-256, maar vereenvoudigde header en demo-target (000…).
            </div>
          )}
        </div>
      )}
    </motion.div>
  )
}

/**
 * De keten: het genesis block staat vast links, daarna de nieuwste blokken
 * en rechts het blok dat nu gezocht wordt. Echte blokken (HIST) en
 * gesimuleerde blokken (SIM) zijn gescheiden door een duidelijke grens.
 */
export function BlockchainVisualizer() {
  const { beginner, can } = useDashboardAccess()
  const technical = !beginner && can('blockDetails')
  const chain = useSimulationStore((s) => s.chain)
  const found = useSimulationStore((s) => s.blocksFound)
  const [selected, setSelected] = useState<number | null>(null)
  const prevFound = useRef(found)
  const [freshHeight, setFreshHeight] = useState<number | null>(null)
  const row = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(3)

  // hoeveel blokken passen er in de vrije ruimte tussen genesis en het zoekende blok?
  useLayoutEffect(() => {
    const el = row.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const sm = window.innerWidth >= 640
      const card = sm ? 164 : 124
      const conn = sm ? 36 : 20
      const boundaryExtra = sm ? 80 - 36 : 48 - 20
      const w = el.clientWidth - boundaryExtra
      setFit(Math.max(0, Math.floor((w + conn) / (card + conn))))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const tip = chain[chain.length - 1]
  useEffect(() => {
    if (found !== prevFound.current && tip) {
      setFreshHeight(tip.height)
      prevFound.current = found
    }
  }, [found, tip])

  const genesis = chain.find((b) => b.height === 0)
  const rest = fit > 0 ? chain.filter((b) => b.height !== 0).slice(-fit) : []
  const hidden = rest.length ? rest[0].height - 1 : Math.max(0, (tip?.height ?? 0))
  const sel = selected === null ? null : chain.find((b) => b.height === selected) ?? null

  const toggle = (h: number) => setSelected((cur) => (cur === h ? null : h))

  return (
    <Panel
      code="CHN.01"
      title={beginner ? 'De blockchain' : 'Blockchain'}
      active
      data-tour="blockchain"
      aside={
        <div className="flex items-center gap-1.5">
          <OriginTag origin="historical" />
          <OriginTag origin="simulated" />
        </div>
      }
    >
      {beginner && (
        <p className="mb-1 max-w-2xl text-[14px] leading-relaxed text-fg-2">
          Een keten van blokken. Elk blok verwijst naar het blok ervoor. De eerste blokken zijn{' '}
          <span className="text-fg">echt, uit januari 2009</span>; daarna bouwt jouw simulatie verder.{' '}
          <span className="text-fg-3">Klik op het genesis block.</span>
        </p>
      )}
      <div className="relative -mx-4 overflow-x-clip">
        <div className="flex items-center px-3 py-3 sm:px-4">
          {genesis && (
            <BlockCard
              b={genesis}
              simple={beginner}
              selected={sel?.height === 0}
              onSelect={() => toggle(0)}
              fresh={false}
            />
          )}
          {hidden > 0 && <Connector kind="gap" />}
          {hidden === 0 && rest.length > 0 && <Connector />}
          <div ref={row} className="flex min-w-0 flex-1 items-center justify-end overflow-x-clip">
            <AnimatePresence initial={false} mode="popLayout">
              {rest.map((b, i) => {
                const prev = i === 0 ? null : rest[i - 1]
                const boundary = prev?.origin === 'historical' && b.origin === 'simulated'
                return (
                  <div key={b.height} className="flex items-center">
                    {i > 0 && <Connector kind={boundary ? 'boundary' : 'normal'} flash={!boundary && b.height === freshHeight} />}
                    <BlockCard
                      b={b}
                      simple={beginner}
                      selected={sel?.height === b.height}
                      onSelect={() => toggle(b.height)}
                      fresh={b.height === freshHeight}
                    />
                  </div>
                )
              })}
            </AnimatePresence>
          </div>
          <Connector kind={tip?.origin === 'historical' ? 'boundary' : 'normal'} />
          <CandidateCard simple={beginner} />
        </div>
      </div>
      {hidden > 0 && (
        <div className="-mt-1 pl-1 font-mono text-[9.5px] text-fg-3">
          {formatInt(hidden)} {hidden === 1 ? 'blok' : 'blokken'} tussen genesis en hier niet getoond
        </div>
      )}

      <AnimatePresence mode="wait">
        {sel && <BlockStory key={sel.height} b={sel} technical={technical} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </Panel>
  )
}
