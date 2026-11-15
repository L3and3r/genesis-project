import { motion } from 'framer-motion'
import { useEffect, useRef, type KeyboardEvent } from 'react'
import { CategoryMarker } from '@/components/ui'
import {
  TIMELINE_END,
  TIMELINE_START,
  timelinePosition,
  type HistoricalEvent,
} from '@/data/historical-events/timeline'
import type { EventCategory } from '@/types/data'
import { cn } from '@/utils/cn'

interface TimelineNavigationProps {
  events: HistoricalEvent[]
  selectedId: string
  onSelect: (id: string) => void
  /** Categorieën die zichtbaar/klikbaar zijn */
  visible: Set<EventCategory>
  className?: string
}

/**
 * Verdeelt gebeurtenissen over 4 banen (0 boven-dichtbij, 1 onder-dichtbij,
 * 2 boven-ver, 3 onder-ver) zodat labels niet overlappen.
 */
function assignLanes(events: HistoricalEvent[], minGap = 0.14): number[] {
  const last = [-1, -1, -1, -1]
  return events.map((e) => {
    const pos = timelinePosition(e.date)
    let lane = last.findIndex((l) => pos - l >= minGap)
    if (lane === -1) lane = 0
    last[lane] = pos
    return lane
  })
}

const YEARS = Array.from({ length: TIMELINE_END - TIMELINE_START + 1 }, (_, i) => TIMELINE_START + i)

/**
 * Horizontale, proportionele tijdas. Titels wisselen boven/onder de as
 * zodat dicht op elkaar liggende gebeurtenissen leesbaar blijven.
 * Pijltjestoetsen springen naar de vorige/volgende zichtbare gebeurtenis.
 */
export function TimelineNavigation({ events, selectedId, onSelect, visible, className }: TimelineNavigationProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})
  const enabled = events.filter((e) => visible.has(e.category))
  const selected = events.find((e) => e.id === selectedId)
  const lanes = assignLanes(events)

  // geselecteerde gebeurtenis in beeld houden op smalle schermen
  useEffect(() => {
    const el = refs.current[selectedId]
    const sc = scroller.current
    if (!el || !sc || sc.scrollWidth <= sc.clientWidth) return
    const target = el.offsetLeft - sc.clientWidth / 2
    sc.scrollTo({ left: target, behavior: 'smooth' })
  }, [selectedId])

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const i = enabled.findIndex((x) => x.id === selectedId)
    const n = enabled[Math.min(enabled.length - 1, Math.max(0, i + (e.key === 'ArrowRight' ? 1 : -1)))]
    if (n) {
      onSelect(n.id)
      refs.current[n.id]?.focus()
    }
  }

  return (
    <div ref={scroller} className={cn('overflow-x-auto overscroll-x-contain', className)} onKeyDown={onKey}>
      <div className="relative mx-16 h-[320px] min-w-[880px]" role="listbox" aria-label="Tijdlijn" aria-orientation="horizontal">
        {/* as */}
        <div className="absolute inset-x-0 top-1/2 h-px bg-line-strong" />
        {selected && (
          <motion.div
            className="absolute left-0 top-1/2 h-px bg-btc"
            animate={{ width: `${timelinePosition(selected.date) * 100}%` }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          />
        )}

        {/* jaarstreepjes */}
        {YEARS.map((y) => {
          const pos = timelinePosition(`${y}-01-01`)
          return (
            <div key={y} className="absolute top-1/2" style={{ left: `${pos * 100}%` }} aria-hidden>
              <div className="h-1.5 w-px -translate-y-full bg-line-strong" />
            </div>
          )
        })}

        {/* jaarliniaal onderaan, los van de gebeurtenislabels */}
        <div className="absolute inset-x-0 bottom-0 h-5 border-t border-line" aria-hidden>
          {YEARS.map((y) => (
            <span
              key={y}
              className="absolute top-1.5 -translate-x-1/2 font-mono text-[9.5px] tracking-[0.08em] text-fg-3"
              style={{ left: `${timelinePosition(`${y}-01-01`) * 100}%` }}
            >
              {y % 2 === 0 ? y : '·'}
            </span>
          ))}
        </div>

        {/* gebeurtenissen */}
        {events.map((e, i) => {
          const pos = timelinePosition(e.date)
          const isSel = e.id === selectedId
          const isOn = visible.has(e.category)
          const up = lanes[i] % 2 === 0
          const far = lanes[i] >= 2
          return (
            <button
              key={e.id}
              ref={(el) => {
                refs.current[e.id] = el
              }}
              role="option"
              aria-selected={isSel}
              disabled={!isOn}
              tabIndex={isSel ? 0 : -1}
              onClick={() => onSelect(e.id)}
              className={cn(
                'group absolute top-1/2 flex -translate-x-1/2 flex-col items-center outline-offset-4 transition-opacity',
                up && 'flex-col-reverse -translate-y-full',
                !isOn && 'pointer-events-none opacity-20',
              )}
              style={{ left: `${pos * 100}%` }}
            >
              {/* marker op de as */}
              <span className={cn('relative flex h-4 w-4 items-center justify-center', up ? 'translate-y-1/2' : '-translate-y-1/2')}>
                {isSel && (
                  <motion.span
                    layoutId="timeline-sel"
                    className="absolute -inset-2 border border-btc"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <CategoryMarker category={e.category} size={isSel ? 10 : 8} />
              </span>
              {/* steel */}
              <span
                className={cn(
                  'w-px transition-colors',
                  far ? 'h-[72px]' : 'h-7',
                  isSel ? 'bg-btc' : 'bg-line-strong group-hover:bg-fg-3',
                )}
              />
              {/* label */}
              <span className="flex w-[118px] flex-col items-center gap-0.5 text-center">
                <span className={cn('tnum font-mono text-[10.5px]', isSel ? 'text-btc' : 'text-fg-3')}>
                  {e.date.slice(0, 4)}
                </span>
                <span
                  className={cn(
                    'text-[12px] leading-tight transition-colors',
                    isSel ? 'font-medium text-fg' : 'text-fg-2 group-hover:text-fg',
                  )}
                >
                  {e.title}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
