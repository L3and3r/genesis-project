import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { CategoryMarker, Eyebrow, OriginTag, Panel } from '@/components/ui'
import { HISTORICAL_EVENTS, TIMELINE_END, TIMELINE_START, timelinePosition } from '@/data/historical-events/timeline'
import { useSimulationStore } from '@/store/simulationStore'
import { cn } from '@/utils/cn'
import { formatVirtual } from '@/utils/formatSim'

const posOfMs = (ms: number) => {
  const a = Date.UTC(TIMELINE_START, 0, 1)
  const b = Date.UTC(TIMELINE_END, 11, 31)
  return Math.min(1, Math.max(0, (ms - a) / (b - a)))
}

/** Kiest labels die minstens `minGap` (fractie van de breedte) uit elkaar liggen; laatste altijd. */
function spacedLabels(positions: number[], minGap: number): Set<number> {
  const shown = new Set<number>()
  let last = -Infinity
  const end = positions[positions.length - 1]
  positions.forEach((p, i) => {
    const isLast = i === positions.length - 1
    if (isLast || (p - last >= minGap && end - p >= minGap)) {
      shown.add(i)
      last = p
    }
  })
  return shown
}

/**
 * Compacte historische tijdlijn onderaan de Control Room.
 * De gebeurtenissen zijn historisch; de "nu"-markering is de virtuele tijd van de simulatie.
 */
export function NetworkTimeline() {
  const navigate = useNavigate()
  const vt = useSimulationStore((s) => s.virtualTime)
  const now = posOfMs(vt)
  const labels = spacedLabels(HISTORICAL_EVENTS.map((e) => timelinePosition(e.date)), 0.1)

  return (
    <Panel
      code="TML.04"
      title="Belangrijke gebeurtenissen"
      aside={
        <div className="flex items-center gap-2">
          <OriginTag origin="historical" />
          <span className="hidden font-mono text-[10px] text-fg-3 sm:inline">markering =</span>
          <OriginTag origin="simulated" />
        </div>
      }
    >
      <div className="-mx-4 overflow-x-auto">
        <div className="relative mx-10 h-[104px] min-w-[720px]">
          <div className="absolute inset-x-0 top-[34px] h-px bg-line-strong" />
          <motion.div className="absolute left-0 top-[34px] h-px bg-btc" animate={{ width: `${now * 100}%` }} />
          {/* virtuele "nu" */}
          <motion.div className="absolute top-0 -translate-x-1/2" animate={{ left: `${now * 100}%` }}>
            <div className="whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.12em] text-btc">
              {formatVirtual(vt).date}
            </div>
            <div className="mx-auto mt-1 h-[22px] w-px bg-btc" />
          </motion.div>

          {HISTORICAL_EVENTS.map((e, i) => {
            const p = timelinePosition(e.date)
            const past = p <= now
            return (
              <button
                key={e.id}
                onClick={() => navigate('/timeline')}
                title={`${e.date.slice(0, 4)} — ${e.title}${past ? '' : ' (nog niet bereikt in je simulatie)'}`}
                className={cn('group absolute top-[34px] flex -translate-x-1/2 flex-col items-center', !past && 'opacity-40 hover:opacity-80')}
                style={{ left: `${p * 100}%` }}
              >
                <span className="flex h-3 -translate-y-1/2 items-center">
                  <CategoryMarker category={e.category} size={7} />
                </span>
                {labels.has(i) && (
                  <>
                    <span className={cn('tnum font-mono text-[9.5px]', past ? 'text-fg-2' : 'text-fg-3')}>
                      {e.date.slice(0, 4)}
                    </span>
                    <span className="mt-0.5 max-w-[84px] text-center text-[10px] leading-tight text-fg-3 group-hover:text-fg">
                      {e.title}
                    </span>
                  </>
                )}
              </button>
            )
          })}
        </div>
      </div>
      <Eyebrow className="mt-1 block">Gedimde gebeurtenissen liggen nog in de toekomst van je simulatie</Eyebrow>
    </Panel>
  )
}
