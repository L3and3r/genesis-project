import { motion } from 'framer-motion'
import { Star } from 'lucide-react'
import { cn } from '@/utils/cn'

/** Sterren-teller: wat je in dit level hebt ontdekt. */
export function Stars({ got, total = 3, labels }: { got: string[]; total?: number; labels?: string[] }) {
  return (
    <div className="flex items-center gap-1.5" aria-label={`${got.length} van ${total} sterren`}>
      {Array.from({ length: total }, (_, i) => {
        const on = i < got.length
        return (
          <motion.span
            key={i}
            title={labels?.[i]}
            animate={on ? { scale: [1, 1.5, 1] } : { scale: 1 }}
            transition={{ duration: 0.45 }}
            className={cn('inline-flex', on ? 'text-btc' : 'text-line-strong')}
          >
            <Star size={16} fill={on ? 'currentColor' : 'none'} strokeWidth={1.75} />
          </motion.span>
        )
      })}
    </div>
  )
}
