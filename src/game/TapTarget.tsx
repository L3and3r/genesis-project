import { motion } from 'framer-motion'
import { Pointer } from 'lucide-react'
import type { ReactNode } from 'react'

/** Wijzend handje: "hier tikken". */
export function PointerHint({ className = '-top-9' }: { className?: string }) {
  return (
    <motion.span
      aria-hidden
      className={`pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 text-btc ${className}`}
      animate={{ y: [0, 8, 0] }}
      transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
    >
      <Pointer size={28} className="rotate-180" fill="currentColor" strokeWidth={1.25} />
    </motion.span>
  )
}

/**
 * Het doel van de huidige stap. Tikken (of klikken) is de hele bediening.
 * `framed`: zelf een oplichtende rand + handje tonen (voor losse voorwerpen);
 * personages tonen dat zelf via `Actor target`.
 */
export function TapTarget({
  label,
  active,
  onTap,
  framed,
  children,
}: {
  label: string
  active: boolean
  onTap: () => void
  framed?: boolean
  children: ReactNode
}) {
  if (!active) return <div className="relative mx-auto w-fit">{children}</div>
  return (
    <button type="button" onClick={onTap} aria-label={label} className="group relative mx-auto block w-fit outline-none focus-visible:ring-2 focus-visible:ring-btc">
      {framed && (
        <>
          <PointerHint />
          <span aria-hidden className="pointer-events-none absolute -inset-2 border-2 border-btc/70 transition-colors group-hover:bg-btc/10" />
          <span aria-hidden className="pointer-events-none absolute -inset-2 animate-ping-slow border-2 border-btc/50" />
        </>
      )}
      {children}
    </button>
  )
}
