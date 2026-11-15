import { Link, NavLink } from 'react-router-dom'
import { cn } from '@/utils/cn'
import { GenesisMark } from './HudFrame'

interface JourneyHeaderProps {
  /** bv. "00 · Before Bitcoin" */
  crumb?: string
}

const LINKS = [
  { to: '/before-bitcoin', label: 'Probleem' },
  { to: '/timeline', label: 'Tijdlijn' },
  { to: '/control-room', label: 'Control Room' },
]

/** Slanke kopbalk voor de verhaalschermen (vóór de Control Room met volledige layout). */
export function JourneyHeader({ crumb }: JourneyHeaderProps) {
  return (
    <header className="relative z-20 flex items-center justify-between gap-4 px-5 pt-6 sm:px-10 sm:pt-8">
      <div className="flex min-w-0 items-center gap-4">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Terug naar start">
          <GenesisMark />
          <span className="hidden font-mono text-[10.5px] uppercase tracking-[0.2em] text-fg-2 sm:inline">
            Genesis Project
          </span>
        </Link>
        {crumb && (
          <>
            <span className="hidden h-3 w-px bg-line-strong sm:block" />
            <span className="hidden truncate font-mono text-[10.5px] uppercase tracking-[0.18em] text-btc sm:block">{crumb}</span>
          </>
        )}
      </div>
      <nav className="flex items-center gap-1 sm:gap-2" aria-label="Hoofdnavigatie">
        {LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              cn(
                'whitespace-nowrap px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors sm:text-[10.5px]',
                isActive ? 'text-fg' : 'text-fg-3 hover:text-fg-2',
              )
            }
          >
            {({ isActive }) => (
              <span className="flex items-center gap-1.5">
                <span className={cn('h-1 w-1', isActive ? 'bg-btc' : 'bg-transparent')} />
                {l.label}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
