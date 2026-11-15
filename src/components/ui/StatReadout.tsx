import type { ReactNode } from 'react'
import type { DataOrigin } from '@/types/data'
import { cn } from '@/utils/cn'
import { Eyebrow } from './Eyebrow'
import { OriginTag } from './OriginTag'

interface StatReadoutProps {
  label: string
  value: ReactNode
  unit?: string
  origin: DataOrigin
  /** Kleine regel onder de waarde, bv. trend of toelichting */
  meta?: ReactNode
  emphasis?: boolean
  className?: string
}

/** Groot numeriek uitleesveld. Herkomst is verplicht: geen getal zonder bronlabel. */
export function StatReadout({ label, value, unit, origin, meta, emphasis, className }: StatReadoutProps) {
  return (
    <div className={cn('flex flex-col gap-2 border-l py-1 pl-3', emphasis ? 'border-btc' : 'border-line-strong', className)}>
      <div className="flex items-center justify-between gap-2">
        <Eyebrow>{label}</Eyebrow>
        <OriginTag origin={origin} />
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className={cn('tnum font-mono text-2xl font-medium tracking-[-0.01em]', emphasis ? 'text-btc' : 'text-fg')}>{value}</span>
        {unit && <span className="font-mono text-xs text-fg-2">{unit}</span>}
      </div>
      {meta && <div className="font-mono text-[11px] text-fg-3">{meta}</div>}
    </div>
  )
}
