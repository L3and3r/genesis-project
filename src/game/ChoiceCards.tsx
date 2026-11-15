import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'

export interface Choice {
  id: string
  title: string
  hint?: string
}

/** Grote keuzekaarten: een beslissing van de speler, geen formulier. */
export function ChoiceCards({ choices, onChoose, label, stack }: { choices: Choice[]; onChoose: (id: string) => void; label: string; stack?: boolean }) {
  return (
    <div role="group" aria-label={label} className={cn('mx-auto grid max-w-2xl gap-3', stack ? '' : choices.length > 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}>
      {choices.map((c, i) => (
        <motion.button
          key={c.id}
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 + i * 0.1 }}
          onClick={() => onChoose(c.id)}
          className="group border border-line-strong bg-bg-2/80 p-4 text-left transition-colors hover:border-btc focus-visible:border-btc focus-visible:outline-none"
        >
          <div className="text-[16px] font-medium text-fg group-hover:text-btc">{c.title}</div>
          {c.hint && <div className="mt-1 text-[13px] leading-snug text-fg-3">{c.hint}</div>}
        </motion.button>
      ))}
    </div>
  )
}
