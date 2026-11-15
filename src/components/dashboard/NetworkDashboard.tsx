import { Lock } from 'lucide-react'
import { OriginTag, Panel } from '@/components/ui'
import { chapterById } from '@/data/chapters/chapters'
import { FEATURES, type FeatureId } from '@/data/dashboard/features'
import { useDashboardAccess } from '@/hooks/useDashboardAccess'
import { blockSubsidySats, formatSatsAsBTC, HALVING_INTERVAL, issuedSupplySats } from '@/simulation/monetary/subsidy'
import { useSimulationStore } from '@/store/simulationStore'
import type { DataOrigin } from '@/types/data'
import { formatInt } from '@/utils/format'
import { formatHashrate } from '@/utils/formatSim'
import { NetworkStatCard } from './NetworkStatCard'

interface StatDef {
  feature: FeatureId
  /** Gewone taal (Beginner) */
  plain: string
  /** Technische term */
  tech: string
  /** Eén zin uitleg voor Beginner */
  explain: string
  origin: DataOrigin
}

const STATS: StatDef[] = [
  { feature: 'stat.height', plain: 'Blokken in de keten', tech: 'Block height', origin: 'simulated',
    explain: 'Hoeveel blokken er al aan de keten hangen.' },
  { feature: 'stat.reward', plain: 'Nieuwe bitcoin per blok', tech: 'Current block reward', origin: 'protocol',
    explain: 'Wie een blok vindt, krijgt dit als beloning. Zo ontstaan nieuwe bitcoins.' },
  { feature: 'stat.hashrate', plain: 'Rekenkracht', tech: 'Network hashrate', origin: 'simulated',
    explain: 'Hoeveel pogingen per seconde alle miners samen doen.' },
  { feature: 'stat.difficulty', plain: 'Moeilijkheid', tech: 'Mining difficulty', origin: 'protocol',
    explain: 'Hoe lastig het is om een geldig blok te vinden.' },
  { feature: 'stat.supply', plain: 'Bitcoin in omloop', tech: 'Total BTC supply', origin: 'simulated',
    explain: 'Alle bitcoin die tot nu toe is uitgegeven.' },
  { feature: 'stat.mempool', plain: 'Wachtende betalingen', tech: 'Mempool transactions', origin: 'simulated',
    explain: 'Betalingen die wachten tot ze in een blok komen.' },
  { feature: 'stat.nodes', plain: 'Deelnemers', tech: 'Active nodes', origin: 'simulated',
    explain: 'Computers die een kopie van de keten bijhouden en controleren.' },
]

/**
 * Network Statistics, meegroeiend met de hoofdstukken.
 * Elke waarde heeft een herkomstlabel (SIM / RULE).
 */
export function NetworkDashboard() {
  const { can, beginner, level } = useDashboardAccess()
  const chain = useSimulationStore((s) => s.chain)
  const mempool = useSimulationStore((s) => s.mempool)
  const nodes = useSimulationStore((s) => s.nodes)
  const hashrate = useSimulationStore((s) => s.networkHashrate)
  const hrHist = useSimulationStore((s) => s.hashrateHistory)
  const mpHist = useSimulationStore((s) => s.mempoolHistory)

  const height = chain[chain.length - 1]?.height ?? 0
  const nextHeight = height + 1
  const toHalving = HALVING_INTERVAL - (nextHeight % HALVING_INTERVAL)
  const hr = formatHashrate(hashrate)
  const deep = level === 'deep-dive'

  // technische toelichting (Intermediate / Deep Dive)
  const techMeta: Record<FeatureId, string> = {
    'stat.height': 'Lengte van de gesimuleerde keten',
    'stat.reward': `Halving over ${formatInt(toHalving)} blocks${deep ? ' · 50 BTC >> ⌊height / 210.000⌋' : ''}`,
    'stat.hashrate': 'Fictief, schaalt met het aantal nodes',
    'stat.difficulty': 'Protocolminimum, zoals in 2009 · demo-target: hash begint met 000',
    'stat.supply': `Uitgifteregel op de gesimuleerde keten${deep ? ' · integer in satoshis' : ''}`,
    'stat.mempool': 'Onbevestigde transacties',
    'stat.nodes': 'Fictief, groeit met elk block',
  } as Record<FeatureId, string>

  const values: Partial<Record<FeatureId, { value: number | string; unit?: string; history?: number[] }>> = {
    'stat.height': { value: height },
    'stat.reward': { value: formatSatsAsBTC(blockSubsidySats(nextHeight)), unit: 'BTC' },
    'stat.hashrate': { value: hr.value, unit: hr.unit, history: hrHist },
    'stat.difficulty': { value: '1' },
    'stat.supply': { value: formatSatsAsBTC(issuedSupplySats(height)), unit: 'BTC' },
    'stat.mempool': { value: mempool, history: beginner ? undefined : mpHist },
    'stat.nodes': { value: nodes },
  }

  const open = STATS.filter((s) => can(s.feature))
  const locked = STATS.filter((s) => !can(s.feature))

  return (
    <Panel
      code="NET.02"
      title={beginner ? 'Je netwerk' : 'Network statistics'}
      aside={
        <div className="flex gap-1">
          <OriginTag origin="simulated" />
          {open.some((s) => s.origin === 'protocol') && <OriginTag origin="protocol" />}
        </div>
      }
      data-tour="stats"
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
        {open.map((s, i) => {
          const v = values[s.feature]!
          return (
            <NetworkStatCard
              key={s.feature}
              label={beginner ? s.plain : s.tech}
              sublabel={beginner ? s.tech : undefined}
              value={v.value}
              unit={v.unit}
              origin={s.origin}
              history={beginner ? undefined : v.history}
              emphasis={i === 0}
              meta={beginner ? s.explain : techMeta[s.feature]}
            />
          )
        })}
      </div>

      {locked.length > 0 && (
        <div className="mt-6 border-t border-line pt-4">
          <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fg-3">
            Nog {locked.length} {locked.length === 1 ? 'meetwaarde' : 'meetwaarden'} te ontdekken
          </div>
          <ul className="mt-3 space-y-2.5">
            {locked.map((s) => {
              const ch = chapterById(FEATURES[s.feature].unlockAfter ?? '')
              return (
                <li key={s.feature} className="flex items-start gap-2.5" title={FEATURES[s.feature].teaser}>
                  <Lock size={11} className="mt-0.5 shrink-0 text-fg-3/70" />
                  <span className="flex-1 text-[12px] leading-snug text-fg-3">{beginner ? s.plain : s.tech}</span>
                  {ch && <span className="shrink-0 font-mono text-[10px] text-fg-3/80">{ch.id}</span>}
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </Panel>
  )
}
