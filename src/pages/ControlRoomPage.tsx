import { motion } from 'framer-motion'
import { GlobeNetwork } from '@/components/animations/GlobeNetwork'
import { BlockchainVisualizer } from '@/components/dashboard/BlockchainVisualizer'
import { ChapterProgress } from '@/components/dashboard/ChapterProgress'
import { MiningConsole } from '@/components/dashboard/MiningConsole'
import { NetworkDashboard } from '@/components/dashboard/NetworkDashboard'
import { LockedPanel } from '@/components/dashboard/LockedPanel'
import { NetworkTimeline } from '@/components/dashboard/NetworkTimeline'
import { CoachTour } from '@/components/dashboard/CoachTour'
import { AppLayout, MainContent } from '@/components/layout/AppLayout'
import { Eyebrow, OriginTag, Panel } from '@/components/ui'
import { useMotionAllowed } from '@/hooks/useMotionAllowed'
import { useNetworkSimulation } from '@/hooks/useNetworkSimulation'
import { useDashboardAccess } from '@/hooks/useDashboardAccess'
import { useSimulationStore } from '@/store/simulationStore'
import { formatInt } from '@/utils/format'

function NodePanel() {
  const nodes = useSimulationStore((s) => s.nodes)
  const found = useSimulationStore((s) => s.blocksFound)
  const motionAllowed = useMotionAllowed()
  const { beginner } = useDashboardAccess()
  return (
    <Panel code="NOD.05" title={beginner ? 'Wie houdt de keten bij?' : 'Node network'} aside={<OriginTag origin="simulated" />} className="flex h-full flex-col" bodyClassName="flex flex-1 flex-col">
      <div className="relative -mx-4 -mt-4 min-h-[280px] flex-1">
        <GlobeNetwork nodes={nodes} pulseKey={found} animate={motionAllowed} className="absolute inset-0" />
        <div className="pointer-events-none absolute left-4 top-4">
          <Eyebrow>{beginner ? 'Deelnemers' : 'Actieve nodes'}</Eyebrow>
          <div className="tnum mt-1 font-mono text-2xl text-fg">{formatInt(nodes)}</div>
        </div>
      </div>
      <p className="mt-3 border-t border-line pt-3 font-mono text-[10px] leading-snug text-fg-3">
        Elke node bewaart een volledige kopie van de keten. Een nieuw block verspreidt zich van node naar node.
      </p>
    </Panel>
  )
}

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
}
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
}

export function ControlRoomPage() {
  useNetworkSimulation()
  const { can } = useDashboardAccess()
  return (
    <AppLayout>
      <MainContent>
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="grid gap-3 p-3 sm:gap-4 sm:p-4 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_330px]"
        >
          <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
            <motion.div variants={item}>
              <BlockchainVisualizer />
            </motion.div>
            {/* op smalle schermen staat de volgende stap direct onder de keten */}
            <motion.div variants={item} className="lg:hidden">
              <ChapterProgress />
            </motion.div>
            <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
              <motion.div variants={item} className="h-full min-w-0" data-tour="locked">
                {can('panel.mining') ? <MiningConsole /> : <LockedPanel feature="panel.mining" title="Mining" />}
              </motion.div>
              <motion.div variants={item} className="h-full min-w-0">
                {can('panel.nodes') ? <NodePanel /> : <LockedPanel feature="panel.nodes" title="Node network" />}
              </motion.div>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
            <motion.div variants={item}>
              <NetworkDashboard />
            </motion.div>
            <motion.div variants={item} className="hidden lg:block">
              <ChapterProgress />
            </motion.div>
          </div>
          <motion.div variants={item} className="min-w-0 lg:col-span-2">
            <NetworkTimeline />
          </motion.div>
        </motion.div>
        <CoachTour />
      </MainContent>
    </AppLayout>
  )
}
