import { useLocation } from 'react-router-dom'
import { cn } from '@/utils/cn'

/** Hoekmarkeringen rond het hele scherm: het "venster" van de commandocentrale. */
export function HudFrame({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-4 z-10 sm:inset-6', className)}>
      <span className="absolute left-0 top-0 h-5 w-5 border-l border-t border-line-strong" />
      <span className="absolute right-0 top-0 h-5 w-5 border-r border-t border-line-strong" />
      <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-line-strong" />
      <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-line-strong" />
    </div>
  )
}

/** Genesis-logo: leeg block → verbinding → oranje block. */
export function GenesisMark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('flex items-center gap-[3px]', className)}>
      <span className="h-2.5 w-2.5 border border-fg-3" />
      <span className="h-px w-1.5 bg-fg-3" />
      <span className="h-2.5 w-2.5 bg-btc" />
    </span>
  )
}

/** Terminalprompt met het huidige pad, zoals de titelbalk van een shell: satoshi@genesis:~/level/1$ */
export function TerminalPath({ className }: { className?: string }) {
  const { pathname } = useLocation()
  const path = pathname === '/' ? '~' : `~${pathname}`
  return (
    <span aria-hidden className={cn('hidden min-w-0 truncate font-mono text-[11px] text-fg-3 sm:inline', className)}>
      <span className="text-btc">satoshi@genesis</span>:{path}$
    </span>
  )
}
