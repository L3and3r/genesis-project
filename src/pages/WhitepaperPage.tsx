import { ArrowLeft } from 'lucide-react'
import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { GenesisMark } from '@/components/layout/HudFrame'
import { SectionNav } from '@/chapters/whitepaper/SectionNav'
import { SectionShell } from '@/chapters/whitepaper/SectionShell'
import { SECTIONS, sectionByNumber } from '@/data/whitepaper/sections'
import { useGameStore } from '@/store/gameStore'

const LAST = SECTIONS.length

/** Hoofdstuk 01 speelbaar: de whitepaper sectie voor sectie. Route /chapter/01/play/:n? */
export function WhitepaperPage() {
  const params = useParams()
  const completed = useGameStore((s) => s.completedSections)
  const completeSection = useGameStore((s) => s.completeSection)
  const startChapter = useGameStore((s) => s.startChapter)

  useEffect(() => startChapter('01'), [startChapter])

  // sectie 12 (de lancering) opent pas als 1–11 af zijn
  const isOpen = (n: number) => n < LAST || SECTIONS.slice(0, LAST - 1).every((s) => completed.includes(s.n))

  const firstOpenUndone = SECTIONS.find((s) => !completed.includes(s.n) && isOpen(s.n))?.n ?? 1
  const n = params.n ? Number(params.n) : firstOpenUndone
  const section = sectionByNumber(n)
  if (!section) return <Navigate to="/chapter/01/play" replace />

  return (
    <div className="relative min-h-dvh bg-bg">
      <div className="hud-grid pointer-events-none fixed inset-0" />

      <header className="relative z-20 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <Link to="/" aria-label="Terug naar start">
              <GenesisMark />
            </Link>
            <Link
              to="/chapter/01"
              className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-fg-3 transition-colors hover:text-fg"
            >
              <ArrowLeft size={13} /> 01 · The Whitepaper
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-[13px] text-fg-2 md:inline">Bitcoin: A Peer-to-Peer Electronic Cash System</span>
            <span className="tnum font-mono text-[11px] text-fg-3" aria-label={`${completed.length} van ${LAST} secties afgerond`}>
              {completed.length}/{LAST}
            </span>
            <span className="hidden h-1 w-24 bg-line sm:block" aria-hidden>
              <span className="block h-full bg-btc transition-[width] duration-500" style={{ width: `${(completed.length / LAST) * 100}%` }} />
            </span>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1fr)] gap-8 px-5 pb-24 pt-6 sm:px-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12 lg:pt-10">
        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <SectionNav current={n} completed={completed} isOpen={isOpen} />
        </aside>
        <main key={n}>
          <SectionShell
            section={section}
            completed={completed.includes(n)}
            locked={!isOpen(n)}
            onComplete={() => completeSection(n)}
            prev={n > 1 ? n - 1 : undefined}
            next={n < LAST ? n + 1 : undefined}
          />
        </main>
      </div>
    </div>
  )
}
