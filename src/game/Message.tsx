import { motion } from 'framer-motion'
import { Stamp } from 'lucide-react'
import { cn } from '@/utils/cn'
import { ScrambleText } from './ScrambleText'

export type SealState = 'none' | 'ok' | 'broken' | 'unchecked'

/**
 * Een betaalbericht als voorwerp. Het zegel is een echte secp256k1-handtekening;
 * `sig` toont er een stukje van, `seal` hoe de controle uitviel.
 */
export function MessageCard({
  from,
  to,
  amount,
  seal = 'none',
  sig,
  className,
}: {
  from: string
  to: string
  amount: string
  seal?: SealState
  sig?: string
  className?: string
}) {
  return (
    <div
      className={cn(
        'relative w-[8.5rem] border bg-bg-2 px-3 pb-3 pt-2.5 text-left sm:w-40 lg:w-52 lg:px-4 lg:pb-4 lg:pt-3',
        seal === 'broken' ? 'border-fault/70' : seal === 'ok' ? 'border-btc/70' : 'border-line-strong',
        className,
      )}
    >
      <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-fg-3">Betaling</div>
      <div className="mt-1 font-mono text-[12.5px] leading-tight text-fg lg:text-[15px]">
        <ScrambleText text={`${from} → ${to}`} />
      </div>
      <div className="mt-0.5 font-mono text-[12.5px] text-btc lg:text-[15px]">{amount}</div>
      {seal !== 'none' && (
        <motion.div
          initial={{ scale: 1.8, opacity: 0, rotate: -20 }}
          animate={{ scale: 1, opacity: 1, rotate: seal === 'broken' ? 8 : -8 }}
          transition={{ type: 'spring', stiffness: 380, damping: 18 }}
          title={sig ? `handtekening ${sig}…` : undefined}
          className={cn(
            'absolute -bottom-3 -right-3 flex h-11 w-11 flex-col items-center justify-center rounded-full border-2 font-mono text-[8.5px] leading-none',
            seal === 'broken'
              ? 'border-fault bg-bg text-fault [clip-path:polygon(0_0,55%_0,45%_45%,60%_55%,50%_100%,0_100%)]'
              : seal === 'ok'
                ? 'border-btc-soft bg-btc text-black'
                : 'border-btc-soft bg-btc/80 text-black',
          )}
        >
          <Stamp size={13} />
          {sig && <span className="mt-0.5">{sig.slice(0, 4)}</span>}
        </motion.div>
      )}
    </div>
  )
}
