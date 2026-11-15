import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useGameStore } from '@/store/gameStore'
import { Link } from 'react-router-dom'
import { NodeNetwork } from '@/components/animations/NodeNetwork'
import { JourneyHeader } from '@/components/layout/JourneyHeader'
import { Button, Eyebrow } from '@/components/ui'
import { AlternativeScenario } from '@/chapters/introduction/AlternativeScenario'
import { BankingScenario } from '@/chapters/introduction/BankingScenario'
import { DoubleSpendScenario } from '@/chapters/introduction/DoubleSpendScenario'
import { useMotionAllowed } from '@/hooks/useMotionAllowed'
import { cn } from '@/utils/cn'

type ScenarioId = 'A' | 'B' | 'C'
const SCENARIOS: Array<{ id: ScenarioId; title: string; sub: string }> = [
  { id: 'A', title: 'Traditional Banking', sub: 'De bank als tussenpersoon' },
  { id: 'B', title: 'Digital Double Spending', sub: 'Hetzelfde geld, twee keer' },
  { id: 'C', title: 'The Alternative', sub: 'Zonder vertrouwde derde' },
]

export function BeforeBitcoinPage() {
  const motionAllowed = useMotionAllowed()
  const [active, setActive] = useState<ScenarioId>('A')
  const [done, setDone] = useState<Set<ScenarioId>>(new Set())
  const markDone = (id: ScenarioId) => setDone((d) => new Set(d).add(id))
  const idx = SCENARIOS.findIndex((s) => s.id === active)
  const next = SCENARIOS[idx + 1]
  const startChapter = useGameStore((s) => s.startChapter)
  const completeChapter = useGameStore((s) => s.completeChapter)
  const chapterDone = useGameStore((s) => s.completedChapters.includes('00'))

  // hier spelen = hoofdstuk 00 gestart; A en B doorlopen + C bereikt = voltooid
  useEffect(() => startChapter('00'), [startChapter])
  useEffect(() => {
    if (active === 'C' && done.has('A') && done.has('B')) completeChapter('00')
  }, [active, done, completeChapter])

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-bg">
      <div className="pointer-events-none fixed inset-0 opacity-35">
        <NodeNetwork animate={motionAllowed} />
      </div>
      <div className="hud-grid pointer-events-none fixed inset-0" />

      <JourneyHeader crumb="00 · Before Bitcoin" />

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-20 pt-12 sm:px-10 sm:pt-16">
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <Eyebrow tone="btc">Hoofdstuk 00 · Vóór 2008</Eyebrow>
          <h1 className="mt-4 text-[clamp(2.4rem,7vw,5rem)] font-semibold uppercase leading-[0.9] tracking-[-0.045em]">
            The problem
            <br />
            <span className="text-fg-2">with trust</span>
          </h1>
          <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-fg-2 sm:text-base">
            Vóór Bitcoin hing digitaal geld af van vertrouwde tussenpersonen. Bij elke transactie moest iemand het
            grootboek bijhouden en voorkomen dat hetzelfde geld twee keer werd uitgegeven.
          </p>
        </motion.header>

        {/* scenario-navigatie */}
        <nav aria-label="Scenario's" className="mt-12 grid grid-cols-3 border border-line">
          {SCENARIOS.map((s, i) => {
            const isActive = s.id === active
            return (
              <button
                key={s.id}
                onClick={() => setActive(s.id)}
                aria-current={isActive ? 'step' : undefined}
                className={cn(
                  'group relative flex flex-col items-start gap-1 px-3 py-3 text-left transition-colors sm:px-5 sm:py-4',
                  i > 0 && 'border-l border-line',
                  isActive ? 'bg-bg-2' : 'hover:bg-bg-2/60',
                )}
              >
                {isActive && <motion.span layoutId="scenario-bar" className="absolute inset-x-0 top-0 h-px bg-btc" />}
                <span className="flex items-center gap-2 font-mono text-[10.5px] tracking-[0.16em]">
                  <span className={isActive ? 'text-btc' : 'text-fg-3'}>{s.id}</span>
                  {done.has(s.id) && <Check size={11} className="text-btc" />}
                </span>
                <span className={cn('text-xs font-medium sm:text-sm', isActive ? 'text-fg' : 'text-fg-2')}>
                  {s.title}
                </span>
                <span className="hidden text-xs text-fg-3 sm:block">{s.sub}</span>
              </button>
            )
          })}
        </nav>

        <div className="mt-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {active === 'A' && <BankingScenario onDone={() => markDone('A')} />}
              {active === 'B' && <DoubleSpendScenario onDone={() => markDone('B')} />}
              {active === 'C' && <AlternativeScenario />}
            </motion.div>
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {active === 'C' && chapterDone && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 flex flex-col gap-4 border border-btc/60 bg-bg-2/90 p-5 sm:flex-row sm:items-center sm:justify-between"
              role="status"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center bg-btc text-black">
                  <Check size={16} />
                </span>
                <div>
                  <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-btc">Hoofdstuk 00 voltooid</div>
                  <div className="text-[14px] text-fg-2">Je begrijpt het probleem. Tijd voor de oplossing — en een nieuw stuk Control Room.</div>
                </div>
              </div>
              <Link
                to="/chapter/01"
                className="inline-flex h-10 items-center gap-2 whitespace-nowrap border border-btc px-5 font-mono text-[11.5px] font-semibold uppercase tracking-[0.18em] text-btc transition-colors hover:bg-btc hover:text-black"
              >
                Naar hoofdstuk 01 <ArrowRight size={14} />
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {active === 'C' && !chapterDone && (!done.has('A') || !done.has('B')) && (
          <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">
            Doorloop scenario {!done.has('A') ? 'A' : ''}
            {!done.has('A') && !done.has('B') ? ' en ' : ''}
            {!done.has('B') ? 'B' : ''} om dit hoofdstuk te voltooien
          </p>
        )}

        {next && (
          <div className="mt-8 flex justify-end">
            <Button
              variant={done.has(active) ? 'primary' : 'ghost'}
              onClick={() => setActive(next.id)}
              icon={<ArrowRight size={14} />}
            >
              Scenario {next.id}
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}
