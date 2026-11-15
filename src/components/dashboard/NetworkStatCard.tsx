import type { ReactNode } from 'react'
import { AnimatedCounter } from '@/components/animations/AnimatedCounter'
import { Eyebrow, OriginTag } from '@/components/ui'
import type { DataOrigin } from '@/types/data'
import { cn } from '@/utils/cn'

interface NetworkStatCardProps {
  label: string
  /** Kleine tweede regel onder het label, bv. de technische term */
  sublabel?: string
  /** Getal → telt geanimeerd; string → direct getoond */
  value: number | string
  format?: (n: number) => string
  unit?: string
  origin: DataOrigin
  meta?: ReactNode
  history?: number[]
  emphasis?: boolean
}

function Sparkline({ data }: { data: number[] }) {
  if (data.length < 2) return null
  const min = Math.min(...data)
  const max = Math.max(...data)
  const span = max - min || 1
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${28 - ((v - min) / span) * 24}`).join(' ')
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-6 w-20 shrink-0" aria-hidden>
      <polyline points={pts} fill="none" stroke="#F7931A" strokeWidth={1.2} vectorEffect="non-scaling-stroke" strokeOpacity={0.8} />
    </svg>
  )
}

/** Eén statistiek: label, herkomstlabel, groot getal, optioneel sparkline en toelichting. */
export function NetworkStatCard({ label, sublabel, value, format, unit, origin, meta, history, emphasis }: NetworkStatCardProps) {
  return (
    <div className={cn('border-l py-0.5 pl-3', emphasis ? 'border-btc' : 'border-line-strong')}>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          {sublabel ? (
            <>
              <div className="truncate text-[13px] font-medium text-fg-2">{label}</div>
              <div className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-fg-3">{sublabel}</div>
            </>
          ) : (
            <Eyebrow>{label}</Eyebrow>
          )}
        </div>
        <OriginTag origin={origin} />
      </div>
      <div className="mt-1.5 flex items-end justify-between gap-3">
        <div className="flex min-w-0 items-baseline gap-1.5">
          {typeof value === 'number' ? (
            <AnimatedCounter
              value={value}
              format={format}
              className={cn('tnum truncate font-mono text-[22px] font-medium leading-none tracking-[-0.01em]', emphasis ? 'text-btc' : 'text-fg')}
            />
          ) : (
            <span className={cn('tnum truncate font-mono text-[22px] font-medium leading-none tracking-[-0.01em]', emphasis ? 'text-btc' : 'text-fg')}>
              {value}
            </span>
          )}
          {unit && <span className="font-mono text-[11px] text-fg-2">{unit}</span>}
        </div>
        {history && <Sparkline data={history} />}
      </div>
      {meta && <div className="mt-1.5 font-mono text-[10px] leading-snug text-fg-3">{meta}</div>}
    </div>
  )
}
