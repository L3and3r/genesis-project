import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AnimatedCounter } from '@/components/animations/AnimatedCounter'
import { NodeNetwork } from '@/components/animations/NodeNetwork'
import { JourneyHeader } from '@/components/layout/JourneyHeader'
import { TimelineNavigation } from '@/components/navigation/TimelineNavigation'
import { Button, CATEGORY_LABEL, CategoryMarker, Eyebrow, OriginTag, Panel } from '@/components/ui'
import { HISTORICAL_EVENTS, yearOf } from '@/data/historical-events/timeline'
import { useMotionAllowed } from '@/hooks/useMotionAllowed'
import type { EventCategory } from '@/types/data'
import { cn } from '@/utils/cn'
import { formatDateNL, formatInt } from '@/utils/format'

const CATEGORIES: EventCategory[] = ['historical', 'technology', 'economic']

export function TimelinePage() {
  const motionAllowed = useMotionAllowed()
  const [selectedId, setSelectedId] = useState(HISTORICAL_EVENTS[0].id)
  const [visible, setVisible] = useState<Set<EventCategory>>(new Set(CATEGORIES))

  const enabled = useMemo(() => HISTORICAL_EVENTS.filter((e) => visible.has(e.category)), [visible])
  const event = HISTORICAL_EVENTS.find((e) => e.id === selectedId) ?? HISTORICAL_EVENTS[0]
  const pos = enabled.findIndex((e) => e.id === event.id)

  const toggle = (c: EventCategory) => {
    const nextSet = new Set(visible)
    if (nextSet.has(c)) {
      if (nextSet.size === 1) return // minstens één categorie zichtbaar
      nextSet.delete(c)
    } else nextSet.add(c)
    setVisible(nextSet)
    if (!nextSet.has(event.category)) {
      const first = HISTORICAL_EVENTS.find((e) => nextSet.has(e.category))
      if (first) setSelectedId(first.id)
    }
  }

  const step = (d: number) => {
    const n = enabled[pos + d]
    if (n) setSelectedId(n.id)
  }

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-bg">
      <div className="pointer-events-none fixed inset-0 opacity-30">
        <NodeNetwork animate={motionAllowed} />
      </div>
      <div className="hud-grid pointer-events-none fixed inset-0" />

      <JourneyHeader crumb="Historical Timeline" />

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-20 pt-12 sm:px-10 sm:pt-16">
        <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <Eyebrow tone="btc">2008 — 2026</Eyebrow>
            <h1 className="mt-4 text-[clamp(2.4rem,7vw,5rem)] font-semibold uppercase leading-[0.9] tracking-[-0.01em]">
              Historical
              <br />
              <span className="text-fg-2">timeline</span>
            </h1>
            <p className="mt-4 max-w-md text-sm text-fg-3">
              Eerste selectie. De volledige tijdlijn wordt later uitgebreid en historisch gecontroleerd.
            </p>
          </div>

          {/* categoriefilter */}
          <div role="group" aria-label="Filter op categorie" className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => {
              const on = visible.has(c)
              const count = HISTORICAL_EVENTS.filter((e) => e.category === c).length
              return (
                <button
                  key={c}
                  onClick={() => toggle(c)}
                  aria-pressed={on}
                  className={cn(
                    'flex items-center gap-2.5 border px-3 py-2 text-xs transition-colors',
                    on ? 'border-line-strong text-fg' : 'border-line text-fg-3 line-through',
                  )}
                >
                  <CategoryMarker category={c} size={8} className={cn(!on && 'opacity-40')} />
                  {CATEGORY_LABEL[c]}
                  <span className="font-mono text-[10px] text-fg-3">{count}</span>
                </button>
              )
            })}
          </div>
        </header>

        {/* tijdas */}
        <Panel className="mt-10" code="TML" title="Tijdas" aside={<Eyebrow>← → navigeren</Eyebrow>}>
          <div className="relative -mx-4">
            <TimelineNavigation
              events={HISTORICAL_EVENTS}
              selectedId={event.id}
              onSelect={setSelectedId}
              visible={visible}
            />
            {/* scrollhint op smalle schermen */}
            <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-bg-2 to-transparent lg:hidden" />
          </div>
        </Panel>

        {/* detail */}
        <AnimatePresence mode="wait">
          <motion.section
            key={event.id}
            aria-live="polite"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_1fr]"
          >
            <Panel active code={`EVT.${String(HISTORICAL_EVENTS.indexOf(event) + 1).padStart(2, '0')}`}
              aside={<OriginTag origin={event.origin} />}
            >
              <div className="flex items-start gap-5">
                <AnimatedCounter
                  value={yearOf(event.date)}
                  format={(n) => String(Math.round(n))}
                  className="tnum font-mono text-5xl font-medium leading-none tracking-[-0.01em] text-btc sm:text-6xl"
                />
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="font-mono text-xs text-fg-2">{formatDateNL(event.date)}</span>
                <span className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">
                  <CategoryMarker category={event.category} size={7} />
                  {CATEGORY_LABEL[event.category]}
                </span>
                {event.blockHeight !== undefined && (
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">
                    Block <span className="text-fg-2">{formatInt(event.blockHeight)}</span>
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.01em] sm:text-3xl">{event.title}</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-fg-2">{event.description}</p>

              <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
                <Button variant="quiet" onClick={() => step(-1)} disabled={pos <= 0}>
                  <ArrowLeft size={13} /> Vorige
                </Button>
                <span className="tnum font-mono text-[11px] text-fg-3">
                  {pos + 1} / {enabled.length}
                </span>
                <Button
                  variant="quiet"
                  onClick={() => step(1)}
                  disabled={pos >= enabled.length - 1}
                  icon={<ArrowRight size={13} />}
                >
                  Volgende
                </Button>
              </div>
            </Panel>

            <Panel code="TEC" title="Technische betekenis">
              <p className="text-[14.5px] leading-relaxed text-fg-2">{event.technicalExplanation}</p>
              <div className="mt-6 border-t border-line pt-4">
                <Eyebrow>Bronnen</Eyebrow>
                <ul className="mt-3 space-y-2">
                  {event.sourceReferences.map((s) => (
                    <li key={s.url}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="group inline-flex items-start gap-2 text-sm text-fg-2 transition-colors hover:text-btc"
                      >
                        <ExternalLink size={13} className="mt-0.5 shrink-0 text-fg-3 group-hover:text-btc" />
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={event.sourceReferences[0]?.url}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-6 inline-flex h-10 items-center gap-2 border border-line-strong px-5 font-mono text-[11.5px] font-medium uppercase tracking-[0.18em] text-fg-2 transition-colors hover:border-fg-2 hover:text-fg"
              >
                Verder lezen <ExternalLink size={13} />
              </a>
            </Panel>
          </motion.section>
        </AnimatePresence>
      </main>
    </div>
  )
}
