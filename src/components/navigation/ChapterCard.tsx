import { motion } from 'framer-motion'
import { Clock, Lock } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StatusIndicator } from '@/components/ui'
import type { ChapterMeta } from '@/data/chapters/chapters'
import type { ChapterStatus } from '@/store/gameStore'
import { cn } from '@/utils/cn'
import { ChapterMotif } from './ChapterMotif'

interface ChapterCardProps {
  chapter: ChapterMeta
  status: ChapterStatus
  current?: boolean
  /** Vereist hoofdstuk voor ontgrendeling (alleen bij locked) */
  requires?: string
}

/** Grote hoofdstuktegel: visualisatie, nummer, titel, intro, status en speelduur. */
export function ChapterCard({ chapter, status, current, requires }: ChapterCardProps) {
  const [hover, setHover] = useState(false)
  const locked = status === 'locked'

  const inner = (
    <motion.article
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
      whileHover={locked ? undefined : { y: -3 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      className={cn(
        'group relative flex h-full flex-col border bg-bg-2/90 transition-colors',
        locked ? 'border-line' : current ? 'border-btc/60' : 'border-line hover:border-line-strong',
      )}
    >
      {current && <span aria-hidden className="absolute inset-x-0 top-0 h-[2px] bg-btc" />}
      <div className={cn('relative h-36 border-b border-line', locked ? 'bg-bg' : 'hud-grid bg-bg')}>
        <ChapterMotif motif={chapter.motif} muted={locked} active={hover} className="p-3" />
        <span
          className={cn(
            'absolute left-4 top-3 font-mono text-[34px] font-medium leading-none tracking-[-0.01em]',
            locked ? 'text-fg-3/40' : current ? 'text-btc' : 'text-fg/90',
          )}
        >
          {chapter.id}
        </span>
        {locked && <Lock size={14} className="absolute right-4 top-4 text-fg-3" />}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-3">{chapter.period}</div>
        <h3 className={cn('mt-1.5 text-lg font-semibold tracking-[-0.01em]', locked ? 'text-fg-3' : 'text-fg')}>{chapter.title}</h3>
        <p className={cn('mt-2 text-[13.5px] leading-relaxed', locked ? 'text-fg-3/80' : 'text-fg-2')}>{chapter.intro}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <StatusIndicator status={status} />
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-fg-3">
            <Clock size={11} /> ~{chapter.minutes} min
          </span>
        </div>
        {locked && requires && (
          <div className="mt-3 border-t border-line pt-3 font-mono text-[10px] text-fg-3">Voltooi eerst hoofdstuk {requires}</div>
        )}
      </div>
    </motion.article>
  )

  if (locked)
    return (
      <div aria-disabled className="h-full cursor-not-allowed" title={`Vergrendeld — voltooi eerst hoofdstuk ${requires}`}>
        {inner}
      </div>
    )
  return (
    <Link to={`/chapter/${chapter.id}`} className="block h-full focus-visible:outline-offset-4" aria-label={`Hoofdstuk ${chapter.id}: ${chapter.title}`}>
      {inner}
    </Link>
  )
}
