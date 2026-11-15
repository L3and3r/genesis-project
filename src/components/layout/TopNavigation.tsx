import { Pause, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { OriginTag } from '@/components/ui'
import { chapterById } from '@/data/chapters/chapters'
import { motion } from 'framer-motion'
import { useGameStore } from '@/store/gameStore'
import { useSaveStatus } from '@/store/storage'
import { useSimulationStore } from '@/store/simulationStore'
import { cn } from '@/utils/cn'
import { formatVirtual } from '@/utils/formatSim'
import { GenesisMark } from './HudFrame'
import { SettingsPopover } from './SettingsPopover'

function VirtualClock() {
  const t = useSimulationStore((s) => s.virtualTime)
  const running = useSimulationStore((s) => s.running)
  const setRunning = useSimulationStore((s) => s.setRunning)
  const { date, time } = formatVirtual(t)
  return (
    <div className="flex items-center gap-3">
      <div className="hidden flex-col items-end leading-none sm:flex">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-fg-3">Virtueel jaar</span>
        <span className="tnum mt-1 font-mono text-[12px] text-fg">
          {date} <span className="text-fg-2">{time}</span>
        </span>
      </div>
      <span className="font-mono text-lg font-medium text-btc sm:hidden">{new Date(t).getUTCFullYear()}</span>
      <OriginTag origin="simulated" />
      <button
        onClick={() => setRunning(!running)}
        aria-label={running ? 'Simulatie pauzeren' : 'Simulatie hervatten'}
        title={running ? 'Simulatie pauzeren' : 'Simulatie hervatten'}
        className="flex h-8 w-8 items-center justify-center border border-line text-fg-2 transition-colors hover:text-fg"
      >
        {running ? <Pause size={13} /> : <Play size={13} />}
      </button>
    </div>
  )
}

function SaveIndicator() {
  const saved = useSaveStatus((s) => s.lastSavedAt)
  const available = useSaveStatus((s) => s.available)
  const label = !available ? 'Opslag niet beschikbaar' : saved ? `Opgeslagen ${formatTime(saved)}` : 'Lokaal opgeslagen'
  return (
    <div
      className="hidden items-center gap-2 lg:flex"
      title={available ? 'Je voortgang wordt bewaard in deze browser, op dit apparaat' : 'Deze browser staat lokale opslag niet toe; voortgang verdwijnt bij herladen'}
      aria-live="polite"
    >
      <span className="relative flex h-1.5 w-1.5">
        {saved && available && (
          <motion.span
            key={saved}
            className="absolute -inset-1 border border-btc"
            initial={{ opacity: 1, scale: 0.6 }}
            animate={{ opacity: 0, scale: 1.8 }}
            transition={{ duration: 0.9 }}
          />
        )}
        <span className={cn('h-1.5 w-1.5', available ? 'bg-btc' : 'border border-fg-3')} />
      </span>
      <span className="tnum font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">{label}</span>
    </div>
  )
}

const formatTime = (ms: number) => new Date(ms).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })

export function TopNavigation() {
  const current = useGameStore((s) => s.currentChapter)
  const chapter = chapterById(current)
  return (
    <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-line bg-bg px-4 sm:px-5">
      <div className="flex min-w-0 items-center gap-4">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Terug naar start">
          <GenesisMark />
          <span className="hidden font-mono text-[10.5px] uppercase tracking-[0.2em] text-fg sm:inline">
            Genesis Project
          </span>
        </Link>
        <span className="hidden h-5 w-px bg-line md:block" />
        {chapter && (
          <div className="hidden min-w-0 flex-col leading-none md:flex">
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-fg-3">Huidig hoofdstuk</span>
            <span className="mt-1 truncate text-[12.5px] text-fg">
              <span className="font-mono text-btc">{chapter.id}</span> · {chapter.title}
            </span>
          </div>
        )}
      </div>
      <div className="flex items-center gap-3 sm:gap-5">
        <VirtualClock />
        <span className="hidden h-5 w-px bg-line lg:block" />
        <SaveIndicator />
        <SettingsPopover />
      </div>
    </header>
  )
}
