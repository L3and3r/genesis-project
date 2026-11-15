import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface EyebrowProps {
  children: ReactNode
  tone?: 'muted' | 'btc' | 'fg'
  className?: string
}

/** Kleine mono-label in hoofdletters, voor systeemcodes en sectiekoppen. */
export function Eyebrow({ children, tone = 'muted', className }: EyebrowProps) {
  return (
    <span
      className={cn(
        'font-mono text-[10.5px] font-medium uppercase tracking-[0.18em]',
        tone === 'muted' && 'text-fg-3',
        tone === 'btc' && 'text-btc',
        tone === 'fg' && 'text-fg-2',
        className,
      )}
    >
      {children}
    </span>
  )
}
