import { useReducedMotion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { NodeNetwork } from '@/components/animations/NodeNetwork'
import { GenesisMark } from '@/components/layout/HudFrame'
import { useMotionAllowed } from '@/hooks/useMotionAllowed'
import { useSettingsStore } from '@/store/settingsStore'
import { DnDProvider } from './dnd'

/** Beweging aan/uit; ook gebruikt in de Genesis Tycoon. */
export function MotionToggle() {
  const reduced = useSettingsStore((s) => s.reducedMotion)
  const setReduced = useSettingsStore((s) => s.setReducedMotion)
  const system = useReducedMotion()
  const on = !system && !reduced
  return (
    <button
      onClick={() => setReduced(!reduced)}
      disabled={!!system}
      className="flex items-center gap-2 p-2 font-mono text-[10px] uppercase tracking-[0.18em] text-fg-3 transition-colors hover:text-fg disabled:hover:text-fg-3"
      aria-pressed={!on}
      title={system ? 'Beweging is beperkt door je systeeminstelling' : on ? 'Animaties verminderen' : 'Animaties aanzetten'}
    >
      {on ? <Pause size={11} /> : <Play size={11} />}
      <span className="hidden sm:inline">{system ? 'Beweging uit · systeem' : on ? 'Beweging aan' : 'Beweging uit'}</span>
    </button>
  )
}

/**
 * Speelveld: volledig scherm, bewegend netwerk op de achtergrond,
 * een smalle balk bovenin en verder alleen de scène.
 */
export function Stage({ children, right, left }: { children: ReactNode; right?: ReactNode; left?: ReactNode }) {
  const motion = useMotionAllowed()
  return (
    <DnDProvider>
      <main className="relative flex min-h-dvh flex-col overflow-hidden bg-bg">
        <NodeNetwork animate={motion} className="pointer-events-none absolute inset-0 opacity-35" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(8,8,8,0.85)_80%)]" />
        <header className="relative z-20 flex items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <Link to="/control-room" aria-label="Naar de Control Room">
              <GenesisMark />
            </Link>
            {left}
          </div>
          <div className="flex items-center gap-3">
            {right}
            <MotionToggle />
          </div>
        </header>
        <div className="relative z-10 flex flex-1 flex-col px-4 pb-10 sm:px-8">{children}</div>
      </main>
    </DnDProvider>
  )
}
