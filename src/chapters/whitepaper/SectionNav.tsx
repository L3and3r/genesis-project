import { Check, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SECTIONS } from '@/data/whitepaper/sections'
import { cn } from '@/utils/cn'

interface SectionNavProps {
  current: number
  completed: number[]
  /** Is sectie n bereikbaar? */
  isOpen: (n: number) => boolean
}

/** Inhoudsopgave van de whitepaper: verticaal op desktop, horizontale strook op mobiel. */
export function SectionNav({ current, completed, isOpen }: SectionNavProps) {
  return (
    <>
      <nav aria-label="Secties van de whitepaper" className="hidden lg:block">
        <ol className="space-y-px">
          {SECTIONS.map((s) => {
            const done = completed.includes(s.n)
            const open = isOpen(s.n)
            const active = s.n === current
            const inner = (
              <span
                className={cn(
                  'group flex items-start gap-3 border-l px-3 py-2 transition-colors',
                  active ? 'border-btc bg-bg-2' : 'border-line hover:bg-bg-2/60',
                  !open && 'opacity-50',
                )}
              >
                <span className={cn('tnum w-5 shrink-0 text-right font-mono text-[11px] leading-5', active ? 'text-btc' : 'text-fg-3')}>
                  {s.n}.
                </span>
                <span className={cn('flex-1 text-[13px] leading-5', active ? 'text-fg' : done ? 'text-fg-2' : 'text-fg-2')}>{s.title}</span>
                <span className="mt-1 shrink-0">
                  {done ? <Check size={12} className="text-btc" /> : !open ? <Lock size={11} className="text-fg-3" /> : null}
                </span>
              </span>
            )
            return (
              <li key={s.n}>
                {open ? (
                  <Link to={`/chapter/01/play/${s.n}`} aria-current={active ? 'page' : undefined} aria-label={`Sectie ${s.n}: ${s.title}${done ? ' (afgerond)' : ''}`}>
                    {inner}
                  </Link>
                ) : (
                  <span aria-disabled title="Rond eerst de secties 1 tot en met 11 af">
                    {inner}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      </nav>

      {/* mobiel */}
      <nav aria-label="Secties van de whitepaper" className="-mx-5 overflow-x-auto px-5 lg:hidden">
        <ol className="flex gap-1.5">
          {SECTIONS.map((s) => {
            const done = completed.includes(s.n)
            const open = isOpen(s.n)
            const active = s.n === current
            const cls = cn(
              'tnum flex h-9 w-9 shrink-0 items-center justify-center border font-mono text-[12px]',
              active ? 'border-btc text-btc' : done ? 'border-btc/40 bg-btc/10 text-fg' : 'border-line text-fg-2',
              !open && 'opacity-40',
            )
            return (
              <li key={s.n}>
                {open ? (
                  <Link to={`/chapter/01/play/${s.n}`} className={cls} aria-label={`Sectie ${s.n}: ${s.title}`} aria-current={active ? 'page' : undefined}>
                    {s.n}
                  </Link>
                ) : (
                  <span className={cls} aria-disabled>
                    <Lock size={11} />
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}
