import { Eyebrow, OriginTag, Panel } from '@/components/ui'
import { DEMO_TARGET_ZEROS } from '@/simulation/blockchain/simChain'
import { useDashboardAccess } from '@/hooks/useDashboardAccess'
import { useSimulationStore } from '@/store/simulationStore'
import { cn } from '@/utils/cn'
import { formatInt } from '@/utils/format'
import { formatHashrate, formatVirtual, leadingZeros, shortHash } from '@/utils/formatSim'

const EXPECTED = 16 ** DEMO_TARGET_ZEROS

/** Live weergave van proof-of-work: deze browser rekent echt hashes uit. */
export function MiningConsole() {
  const c = useSimulationStore((s) => s.candidate)
  const nonce = useSimulationStore((s) => s.nonce)
  const attempts = useSimulationStore((s) => s.candidateAttempts)
  const recent = useSimulationStore((s) => s.recentHashes)
  const local = useSimulationStore((s) => s.localHashrate)
  const lr = formatHashrate(local)
  const { beginner } = useDashboardAccess()
  const lastHash = recent[0] ?? ''

  if (beginner) {
    const z = leadingZeros(lastHash)
    return (
      <Panel code="POW.03" title="Een blok zoeken" aside={<OriginTag origin="simulated" />} className="flex h-full flex-col" bodyClassName="flex flex-1 flex-col">
        <p className="text-[14px] leading-relaxed text-fg-2">
          Deze computer probeert steeds een ander getal. Pas als de uitkomst begint met{' '}
          <span className="font-mono text-btc">{'0'.repeat(DEMO_TARGET_ZEROS)}</span>, is het blok gevonden. Er is geen
          slimme route: alleen heel vaak proberen.
        </p>
        <div className="mt-6">
          <Eyebrow>Laatste poging</Eyebrow>
          <div className="mt-2 truncate font-mono text-[13px] text-fg-2">
            <span className="text-btc">{lastHash.slice(0, z)}</span>
            {lastHash.slice(z, 32)}…
          </div>
        </div>
        <div className="mt-auto grid grid-cols-2 gap-3 border-t border-line pt-4">
          <div>
            <Eyebrow>Pogingen voor dit blok</Eyebrow>
            <div className="tnum mt-1 font-mono text-2xl text-fg">{formatInt(attempts)}</div>
          </div>
          <div>
            <Eyebrow>Per seconde</Eyebrow>
            <div className="tnum mt-1 font-mono text-2xl text-fg">{Math.round(local)}</div>
            <div className="font-mono text-[9.5px] text-fg-3">echt gerekend door je browser</div>
          </div>
        </div>
      </Panel>
    )
  }

  return (
    <Panel code="POW.03" title="Mining" aside={<OriginTag origin="simulated" />} className="flex h-full flex-col" bodyClassName="flex flex-1 flex-col">
      {c && (
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-[10.5px]">
          <span className="text-fg-3">height</span>
          <span className="tnum text-right text-fg-2">{formatInt(c.height)}</span>
          <span className="text-fg-3">prev</span>
          <span className="truncate text-right text-fg-2">{shortHash(c.prevHash, 8, 4)}</span>
          <span className="text-fg-3">merkle</span>
          <span className="truncate text-right text-fg-2">{shortHash(c.merkleRoot, 8, 4)}</span>
          <span className="text-fg-3">time</span>
          <span className="tnum text-right text-fg-2">{formatVirtual(c.timestamp).time}</span>
        </div>
      )}

      <div className="mt-4 flex items-end justify-between border-t border-line pt-3">
        <div>
          <Eyebrow>Nonce</Eyebrow>
          <div className="tnum mt-1 font-mono text-[26px] leading-none text-fg">{formatInt(nonce)}</div>
        </div>
        <div className="text-right">
          <Eyebrow>Target</Eyebrow>
          <div className="mt-1 font-mono text-[13px]">
            <span className="text-btc">{'0'.repeat(DEMO_TARGET_ZEROS)}</span>
            <span className="text-fg-3">xxxxx…</span>
          </div>
        </div>
      </div>

      {/* hashstroom: bewust zonder per-regel animatie (10 updates/s) */}
      <ul className="mt-3 h-[132px] overflow-hidden font-mono text-[10.5px] leading-[16.5px]" aria-hidden>
        {recent.map((h, i) => {
          const z = leadingZeros(h)
          const hit = z >= DEMO_TARGET_ZEROS
          return (
            <li
              key={i}
              style={{ opacity: hit ? 1 : Math.max(0.15, 1 - i * 0.12) }}
              className={cn('truncate', hit ? 'text-btc' : i === 0 ? 'text-fg-2' : 'text-fg-3')}
            >
              <span className={z > 0 ? 'text-btc' : undefined}>{h.slice(0, z)}</span>
              {h.slice(z, 44)}
              {hit && <span className="ml-2 text-[9px] uppercase tracking-[0.14em]">✓ geldig</span>}
            </li>
          )
        })}
      </ul>

      <div className="mt-auto grid grid-cols-2 gap-3 border-t border-line pt-3">
        <div>
          <Eyebrow>Deze browser</Eyebrow>
          <div className="tnum mt-1 font-mono text-sm text-fg">
            {lr.value} <span className="text-[10px] text-fg-3">{lr.unit}</span>
          </div>
          <div className="font-mono text-[9.5px] text-fg-3">echt gerekend</div>
        </div>
        <div>
          <Eyebrow>Pogingen</Eyebrow>
          <div className="tnum mt-1 font-mono text-sm text-fg">{formatInt(attempts)}</div>
          <div className="font-mono text-[9.5px] text-fg-3">gem. ~{formatInt(EXPECTED)} per block</div>
        </div>
      </div>
    </Panel>
  )
}
