import type { DataOrigin } from '@/types/data'
import { cn } from '@/utils/cn'

const LABEL: Record<DataOrigin, { short: string; long: string }> = {
  historical: { short: 'HIST', long: 'Historisch gegeven' },
  simulated: { short: 'SIM', long: 'Simulatie — fictief' },
  protocol: { short: 'RULE', long: 'Protocolregel' },
}

/**
 * Herkomstlabel. Vaste visuele taal door de hele app:
 * - historisch  = doorgetrokken lijn, wit
 * - simulatie   = gestreepte lijn, oranje
 * - protocol    = gevuld, grijs
 */
export function OriginTag({ origin, className }: { origin: DataOrigin; className?: string }) {
  const { short, long } = LABEL[origin]
  return (
    <span
      title={long}
      aria-label={long}
      className={cn(
        'inline-flex select-none items-center gap-1.5 px-1.5 py-[3px] font-mono text-[9.5px] font-semibold leading-none tracking-[0.14em]',
        origin === 'historical' && 'border border-fg-2/60 text-fg',
        origin === 'simulated' && 'border border-dashed border-btc/80 text-btc',
        origin === 'protocol' && 'border border-transparent bg-line text-fg-2',
        className,
      )}
    >
      {origin === 'simulated' && <span className="h-1 w-1 animate-pulse-dot rounded-full bg-btc" />}
      {short}
    </span>
  )
}
