import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface ActorNodeProps {
  name: string
  role?: string
  /** Waarde onder de naam, bv. saldo */
  value?: ReactNode
  icon: ReactNode
  /** Oranje = dit actor is nu aan zet */
  active?: boolean
  /** Centrale partij krijgt een zwaarder kader */
  authority?: boolean
  className?: string
}

/** Persoon of instelling in een scenario-diagram. */
export function ActorNode({ name, role, value, icon, active, authority, className }: ActorNodeProps) {
  return (
    <div className={cn('flex flex-col items-center text-center', className)}>
      <motion.div
        animate={{ borderColor: active ? '#F7931A' : authority ? '#5c3f1c' : '#3d2a13' }}
        transition={{ duration: 0.3 }}
        className={cn(
          'relative flex items-center justify-center border bg-card text-fg-2',
          authority ? 'h-16 w-16 sm:h-20 sm:w-20' : 'h-12 w-12 sm:h-14 sm:w-14',
          active && 'text-btc',
        )}
      >
        {authority && <span aria-hidden className="absolute inset-1 border border-line" />}
        {icon}
        {active && (
          <motion.span
            aria-hidden
            className="absolute -inset-2 border border-btc/30"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          />
        )}
      </motion.div>
      <div className="mt-3 text-sm font-medium text-fg">{name}</div>
      {role && <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">{role}</div>}
      {value !== undefined && <div className="tnum mt-1 font-mono text-sm text-fg-2">{value}</div>}
    </div>
  )
}
