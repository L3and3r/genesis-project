import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'
import { ScrambleText } from './ScrambleText'

export type BlockState = 'ok' | 'broken' | 'pending'

/** Blok in de keten: nummer, betaling, en de code (hash) met voorloopnullen in oranje. */
export function BlockCard({
  n,
  data,
  code,
  state = 'ok',
  linkBroken,
  first,
}: {
  n: number
  data: string
  code?: string
  state?: BlockState
  linkBroken?: boolean
  first?: boolean
}) {
  const zeros = code?.match(/^0*/)?.[0].length ?? 0
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 24, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      className="flex shrink-0 items-center"
    >
      {!first && (
        <span aria-hidden className={cn('h-0.5 w-3 transition-colors sm:w-5', linkBroken ? 'bg-fault' : 'bg-btc/70')} />
      )}
      <div
        className={cn(
          'w-[5.6rem] border bg-bg-2 px-2 py-2 transition-colors sm:w-32 lg:w-36 lg:px-3',
          state === 'broken' ? 'border-fault bg-fault/10' : state === 'pending' ? 'border-dashed border-btc/70' : 'border-line-strong',
        )}
      >
        <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-fg-3">Blok {n}</div>
        <div className="mt-1 min-h-[2.4em] font-mono text-[10.5px] leading-tight text-fg sm:text-[12px]">
          <ScrambleText text={data} />
        </div>
        <div className={cn('mt-1 truncate font-mono text-[10.5px] sm:text-[12px]', state === 'broken' ? 'text-fault' : 'text-fg-2')}>
          {code ? (
            <>
              <span className={state === 'broken' ? undefined : 'text-btc'}>{code.slice(0, zeros)}</span>
              {code.slice(zeros, 8)}
            </>
          ) : (
            '········'
          )}
        </div>
      </div>
    </motion.div>
  )
}
