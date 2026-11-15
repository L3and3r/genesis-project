import { Check, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

/** Genummerde stap binnen een demo. */
export function Step({ n, title, done, children, className }: { n: number | string; title: string; done?: boolean; children: ReactNode; className?: string }) {
  return (
    <section className={cn('min-w-0', className)} aria-label={`Stap ${n}: ${title}`}>
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            'inline-flex h-5 min-w-5 items-center justify-center border px-1 font-mono text-[10px]',
            done ? 'border-btc bg-btc text-black' : 'border-line-strong text-fg-2',
          )}
        >
          {done ? <Check size={11} strokeWidth={3} /> : n}
        </span>
        <h4 className="text-[13px] font-medium text-fg">{title}</h4>
      </div>
      <div className="mt-3">{children}</div>
    </section>
  )
}

/** Hash in mono; voorloopnullen oranje. `short` toont begin…eind. */
export function Hash({
  value,
  short = true,
  tone,
  zeros: markZeros = true,
  className,
}: {
  value: string
  short?: boolean
  tone?: 'fault' | 'muted'
  /** Voorloopnullen oranje (alleen zinvol bij hashes, niet bij sleutels of handtekeningen) */
  zeros?: boolean
  className?: string
}) {
  const zeros = markZeros ? (value.match(/^0*/)?.[0].length ?? 0) : 0
  const shown = short && value.length > 20 ? `${value.slice(0, Math.max(12, zeros + 4))}…${value.slice(-6)}` : value
  const z = Math.min(zeros, shown.length)
  return (
    <code
      title={value}
      className={cn(
        'break-all font-mono text-[12px]',
        tone === 'fault' ? 'text-fault line-through decoration-fault/60' : tone === 'muted' ? 'text-fg-3' : 'text-fg-2',
        className,
      )}
    >
      {tone !== 'fault' && z > 0 && <span className="text-btc">{shown.slice(0, z)}</span>}
      {tone !== 'fault' ? shown.slice(z) : shown}
    </code>
  )
}

/** Uitkomst van een controle: geldig (oranje vinkje) of ongeldig (rood kruis). */
export function Verdict({ ok, children, className }: { ok: boolean; children: ReactNode; className?: string }) {
  return (
    <p role="status" className={cn('flex items-start gap-2 text-[13.5px] leading-snug', ok ? 'text-fg' : 'text-fault', className)}>
      <span className={cn('mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center', ok ? 'bg-btc text-black' : 'bg-fault text-black')}>
        {ok ? <Check size={11} strokeWidth={3} /> : <X size={11} strokeWidth={3} />}
      </span>
      <span>{children}</span>
    </p>
  )
}

/** Klein label + waarde in mono, voor bedragen en tellers. */
export function Readout({ label, value, className }: { label: string; value: ReactNode; className?: string }) {
  return (
    <div className={cn('min-w-0', className)}>
      <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fg-3">{label}</div>
      <div className="tnum mt-1 truncate font-mono text-[14px] text-fg">{value}</div>
    </div>
  )
}

/** Rustige uitleg onder een demo-onderdeel. */
export function Note({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('text-[13px] leading-relaxed text-fg-2', className)}>{children}</p>
}
