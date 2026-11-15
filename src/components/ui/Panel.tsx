import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { Eyebrow } from './Eyebrow'

interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  /** Korte systeemcode linksboven, bv. "NET.02" */
  code?: string
  title?: string
  /** Element rechtsboven in de kop (tag, status, actie) */
  aside?: ReactNode
  /** Oranje hoekmarkeringen voor het actieve/belangrijkste paneel */
  active?: boolean
  /** Gearceerde ondergrond: dit paneel toont simulatiegegevens */
  simulated?: boolean
  /** Extra classes voor het inhoudsvlak (bv. flex-kolom die de hoogte vult) */
  bodyClassName?: string
}

/**
 * HUD-paneel: haaks, 1px lijn, hoekmarkeringen in plaats van afgeronde kaarten.
 */
export function Panel({ code, title, aside, active, simulated, className, bodyClassName, children, ...rest }: PanelProps) {
  const tick = active ? 'border-btc' : 'border-line-strong'
  return (
    <div
      className={cn(
        'relative min-w-0 border border-line bg-bg-2/90',
        simulated && 'sim-hatch',
        className,
      )}
      {...rest}
    >
      {/* hoekmarkeringen */}
      <span aria-hidden className={cn('pointer-events-none absolute -left-px -top-px h-2.5 w-2.5 border-l border-t', tick)} />
      <span aria-hidden className={cn('pointer-events-none absolute -right-px -top-px h-2.5 w-2.5 border-r border-t', tick)} />
      <span aria-hidden className={cn('pointer-events-none absolute -bottom-px -left-px h-2.5 w-2.5 border-b border-l', tick)} />
      <span aria-hidden className={cn('pointer-events-none absolute -bottom-px -right-px h-2.5 w-2.5 border-b border-r', tick)} />

      {(code || title || aside) && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-3">
            {code && <Eyebrow tone={active ? 'btc' : 'muted'}>{code}</Eyebrow>}
            {title && <h3 className="truncate text-[13px] font-medium tracking-[-0.01em] text-fg">{title}</h3>}
          </div>
          {aside}
        </div>
      )}
      <div className={cn('p-4', bodyClassName)}>{children}</div>
    </div>
  )
}
