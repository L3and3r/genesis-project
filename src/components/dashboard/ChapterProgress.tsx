import { ArrowRight, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Panel } from '@/components/ui'
import { CHAPTERS } from '@/data/chapters/chapters'
import { useGameStore } from '@/store/gameStore'
import { cn } from '@/utils/cn'

/** Voortgang over de tien hoofdstukken. */
export function ChapterProgress() {
  const current = useGameStore((s) => s.currentChapter)
  const completed = useGameStore((s) => s.completedChapters)
  const unlocked = useGameStore((s) => s.unlockedChapters)
  const cur = CHAPTERS.find((c) => c.id === current)

  return (
    <Panel data-tour="progress" code="PRG" title="Voortgang" aside={<span className="tnum font-mono text-[10.5px] text-fg-3">{completed.length} / {CHAPTERS.length}</span>}>
      <div className="flex gap-1" role="list" aria-label="Hoofdstukken">
        {CHAPTERS.map((c) => {
          const done = completed.includes(c.id)
          const open = unlocked.includes(c.id)
          const isCur = c.id === current
          return (
            <span
              key={c.id}
              role="listitem"
              title={`${c.id} · ${c.title}${done ? ' — voltooid' : open ? '' : ' — vergrendeld'}`}
              className={cn(
                'relative h-7 flex-1 border',
                done ? 'border-btc bg-btc' : isCur ? 'border-btc' : open ? 'border-fg-3' : 'border-line',
              )}
            >
              {isCur && !done && <span className="absolute inset-x-0 bottom-0 h-1/3 animate-pulse-dot bg-btc/70" />}
              {!open && <Lock size={8} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-fg-3/60" />}
            </span>
          )
        })}
      </div>
      {cur && (
        <Link
          to={`/chapter/${cur.id}`}
          className="group mt-4 flex items-center justify-between gap-3 border border-line p-3 transition-colors hover:border-btc/60"
        >
          <div className="min-w-0">
            <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-btc">Volgende stap</div>
            <div className="mt-1 truncate text-[13px] text-fg">
              <span className="font-mono text-btc">{cur.id}</span> · {cur.title}
            </div>
          </div>
          <ArrowRight size={15} className="shrink-0 text-fg-3 transition-transform group-hover:translate-x-0.5 group-hover:text-btc" />
        </Link>
      )}
    </Panel>
  )
}
