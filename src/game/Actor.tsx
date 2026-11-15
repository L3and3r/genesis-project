import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { PointerHint } from './TapTarget'

export type ActorKind = 'alice' | 'bob' | 'charlie' | 'mallory' | 'bank'

const NAME: Record<ActorKind, string> = { alice: 'Alice', bob: 'Bob', charlie: 'Charlie', mallory: 'Mallory', bank: 'Bank' }

/** Eenvoudige geometrische portretten in de HUD-stijl. */
function Portrait({ kind }: { kind: ActorKind }) {
  if (kind === 'bank')
    return (
      <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
        <path d="M6 18 24 8l18 10H6Z" className="fill-none stroke-fg-2" strokeWidth={2} strokeLinejoin="round" />
        {[12, 20, 28, 36].map((x) => (
          <rect key={x} x={x - 1.5} y={21} width={3} height={15} className="fill-fg-2" />
        ))}
        <rect x={6} y={38} width={36} height={3} className="fill-fg-2" />
      </svg>
    )
  const hood = kind === 'mallory'
  return (
    <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
      {hood ? (
        <>
          <path d="M8 46c0-12 6-20 16-20s16 8 16 20" className="fill-bg stroke-fg-3" strokeWidth={2} />
          <path d="M11 30C11 12 18 5 24 5s13 7 13 25c-3-4-7-6-13-6s-10 2-13 6Z" className="fill-bg stroke-fg-3" strokeWidth={2} />
          <circle cx={19.5} cy={19} r={1.8} className="fill-fault" />
          <circle cx={28.5} cy={19} r={1.8} className="fill-fault" />
        </>
      ) : (
        <>
          <circle cx={24} cy={17} r={9} className="fill-none stroke-fg" strokeWidth={2} />
          <path d="M8 46c0-11 7-18 16-18s16 7 16 18" className="fill-none stroke-fg" strokeWidth={2} />
          {kind === 'alice' && <path d="M15 14c2-7 16-9 18 0" className="fill-none stroke-btc" strokeWidth={2} />}
          {kind === 'bob' && <rect x={15} y={7} width={18} height={4} className="fill-fg-2" />}
          {kind === 'charlie' && <path d="M14 20h20" className="stroke-fg-2" strokeWidth={2} />}
        </>
      )}
    </svg>
  )
}

/**
 * Personage met naam, status en een "hand" (slot) voor voorwerpen.
 * `mood` geeft kort weer wat er met dit personage gebeurt.
 */
export function Actor({
  kind,
  mood,
  moodTone = 'fg',
  children,
  dim,
  target,
  className,
}: {
  kind: ActorKind
  mood?: string
  moodTone?: 'fg' | 'btc' | 'fault'
  children?: ReactNode
  dim?: boolean
  /** Dit personage is het doel van de huidige stap: oplichten + handje */
  target?: boolean
  className?: string
}) {
  return (
    <div className={cn('flex min-w-0 flex-col items-center gap-2 transition-opacity', dim && 'opacity-40', className)}>
      <div className={cn('relative h-16 w-16 border p-2 sm:h-20 sm:w-20 lg:h-28 lg:w-28 lg:p-3', kind === 'mallory' ? 'border-fault/50' : 'border-line-strong', 'bg-bg-2')}>
        <Portrait kind={kind} />
        {target && (
          <>
            <PointerHint className="-top-10" />
            <span aria-hidden className="pointer-events-none absolute -inset-1.5 border-2 border-btc" />
            <span aria-hidden className="pointer-events-none absolute -inset-1.5 animate-ping-slow border-2 border-btc/60" />
          </>
        )}
        <span aria-hidden className="absolute -left-px -top-px h-2 w-2 border-l border-t border-btc" />
        <span aria-hidden className="absolute -bottom-px -right-px h-2 w-2 border-b border-r border-btc" />
      </div>
      <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-2 lg:text-[12.5px]">{NAME[kind]}</div>
      <div className="flex min-h-[52px] flex-wrap items-start justify-center gap-1.5">{children}</div>
      <motion.div
        key={mood ?? ''}
        initial={{ opacity: 0, y: -3 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          'min-h-[16px] max-w-[9rem] text-center font-mono text-[10.5px] leading-tight lg:max-w-[12rem] lg:text-[12px]',
          moodTone === 'btc' ? 'text-btc' : moodTone === 'fault' ? 'text-fault' : 'text-fg-3',
        )}
      >
        {mood}
      </motion.div>
    </div>
  )
}
