import { STATUS_LABEL, type ChapterStatus } from './labels'
import type { EventCategory } from '@/types/data'
import { cn } from '@/utils/cn'

/**
 * Categorie-markering voor tijdlijnen. Onderscheid via vorm én tint,
 * zodat het ook zonder kleurwaarneming leesbaar blijft.
 *  historisch    = cirkel, wit
 *  technologisch = ruit, oranje
 *  economisch    = vierkant, licht oranje
 */
export function CategoryMarker({ category, size = 10, className }: { category: EventCategory; size?: number; className?: string }) {
  const s = { width: size, height: size }
  if (category === 'historical') return <span style={s} className={cn('inline-block rounded-full bg-fg', className)} />
  if (category === 'technology') return <span style={s} className={cn('inline-block rotate-45 bg-btc', className)} />
  return <span style={s} className={cn('inline-block border-2 border-btc-soft', className)} />
}

/** Statusindicator voor hoofdstukken. */
export function StatusIndicator({ status }: { status: ChapterStatus }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em]">
      <span
        className={cn(
          'h-1.5 w-1.5',
          status === 'locked' && 'border border-fg-3',
          status === 'available' && 'bg-fg',
          status === 'in-progress' && 'animate-pulse-dot bg-btc',
          status === 'completed' && 'bg-btc',
        )}
      />
      <span className={cn(status === 'locked' ? 'text-fg-3' : status === 'available' ? 'text-fg-2' : 'text-btc')}>
        {STATUS_LABEL[status]}
      </span>
    </span>
  )
}
