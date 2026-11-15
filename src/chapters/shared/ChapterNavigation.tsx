import { ArrowLeft, ChevronLeft, ChevronRight, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GenesisMark } from '@/components/layout/HudFrame'
import { CHAPTERS } from '@/data/chapters/chapters'
import { useGameStore } from '@/store/gameStore'
import { cn } from '@/utils/cn'

/** Knop naar het vorige of volgende hoofdstuk. */
function NavBtn({ c, dir, unlocked }: { c?: (typeof CHAPTERS)[number]; dir: 'prev' | 'next'; unlocked: string[] }) {
  if (!c) return <span className="h-9 w-9" />
  const open = unlocked.includes(c.id)
  const Icon = dir === 'prev' ? ChevronLeft : ChevronRight
  const label = `${dir === 'prev' ? 'Vorig' : 'Volgend'} hoofdstuk: ${c.id} · ${c.title}${open ? '' : ' (vergrendeld)'}`
  return (
    <Link
      to={`/chapter/${c.id}`}
      aria-label={label}
      title={label}
      className={cn(
        'flex h-9 items-center gap-1.5 border border-line px-2.5 font-mono text-[10.5px] transition-colors',
        open ? 'text-fg-2 hover:border-line-strong hover:text-fg' : 'text-fg-3/60',
      )}
    >
      {dir === 'prev' && <Icon size={14} />}
      <span>{c.id}</span>
      {!open && <Lock size={10} />}
      {dir === 'next' && <Icon size={14} />}
    </Link>
  )
}

/** Kopbalk van een hoofdstuk: terug naar overzicht + vorige/volgende hoofdstuk. */
export function ChapterNavigation({ id }: { id: string }) {
  const unlocked = useGameStore((s) => s.unlockedChapters)
  const i = CHAPTERS.findIndex((c) => c.id === id)
  const prev = CHAPTERS[i - 1]
  const next = CHAPTERS[i + 1]

  return (
    <header className="relative z-20 flex items-center justify-between gap-4 px-5 pt-6 sm:px-10 sm:pt-8">
      <div className="flex items-center gap-4">
        <Link to="/" aria-label="Terug naar start">
          <GenesisMark />
        </Link>
        <Link
          to="/chapters"
          className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-fg-3 transition-colors hover:text-fg"
        >
          <ArrowLeft size={13} /> Chapters
        </Link>
      </div>
      <nav aria-label="Hoofdstuknavigatie" className="flex items-center gap-2">
        <NavBtn c={prev} dir="prev" unlocked={unlocked} />
        <NavBtn c={next} dir="next" unlocked={unlocked} />
      </nav>
    </header>
  )
}
