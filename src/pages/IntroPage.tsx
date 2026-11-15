import { AnimatePresence, animate, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Pause, Play } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BlockchainAnimation } from '@/components/animations/BlockchainAnimation'
import { NodeNetwork } from '@/components/animations/NodeNetwork'
import { GenesisMark, HudFrame } from '@/components/layout/HudFrame'
import { Button, CategoryMarker, Eyebrow, OriginTag } from '@/components/ui'
import { TIMELINE, timelinePosition, yearOf } from '@/data/historical-events/timeline'
import { useMotionAllowed } from '@/hooks/useMotionAllowed'
import { chapterById } from '@/data/chapters/chapters'
import { hasProgress, useGameStore } from '@/store/gameStore'
import { useSettingsStore } from '@/store/settingsStore'
import { cn } from '@/utils/cn'

const EASE = [0.22, 1, 0.36, 1] as const
type Phase = 'title' | 'timeline'

export function IntroPage() {
  const motionAllowed = useMotionAllowed()
  const [phase, setPhase] = useState<Phase>('title')
  const speed = useRef(1)
  const pointer = useRef({ x: 0, y: 0 })

  const start = () => {
    if (phase !== 'title') return
    setPhase('timeline')
    if (!motionAllowed) return
    // 1. achtergrond versnelt, 2. zakt terug naar een hoger "actief" tempo
    animate(1, 9, {
      duration: 0.55,
      ease: 'easeIn',
      onUpdate: (v) => (speed.current = v),
      onComplete: () => {
        animate(9, 2.2, { duration: 1.4, ease: EASE, onUpdate: (v) => (speed.current = v) })
      },
    })
  }

  // Enter start de reis, zolang de titel in beeld is en er geen knop focus heeft
  useEffect(() => {
    if (phase !== 'title') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && document.activeElement === document.body) start()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <main
      className="relative h-dvh min-h-[560px] w-full overflow-hidden bg-bg"
      onPointerMove={(e) => {
        pointer.current = {
          x: (e.clientX / window.innerWidth) * 2 - 1,
          y: (e.clientY / window.innerHeight) * 2 - 1,
        }
      }}
    >
      {/* --- achtergrondlagen --- */}
      <BlockchainAnimation animate={motionAllowed} speed={speed} pointer={pointer} />
      <NodeNetwork animate={motionAllowed} speed={speed} pointer={pointer} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 55% 45% at 50% 50%, rgba(8,8,8,0.92) 0%, rgba(8,8,8,0.55) 55%, rgba(8,8,8,0) 100%)',
        }}
      />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />

      <HudFrame />
      <IntroHud />

      {/* --- inhoud --- */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-5">
        <AnimatePresence mode="wait">
          {phase === 'title' ? <TitleBlock key="title" onStart={start} /> : <TimelineReveal key="timeline" />}
        </AnimatePresence>
      </div>

      {/* --- onderrand --- */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === 'title' ? 1 : 0 }}
        transition={{ delay: phase === 'title' ? 1.6 : 0, duration: 0.8 }}
        className="absolute inset-x-0 bottom-7 z-10 text-center font-mono text-[11px] tracking-[0.2em] text-fg-3"
      >
        <span className="text-btc">2008</span> — The beginning of a monetary revolution.
      </motion.p>
      <MotionToggle />
    </main>
  )
}

/* ------------------------------------------------------------------ */

function TitleBlock({ onStart }: { onStart: () => void }) {
  const letters = 'BITCOIN'.split('')
  return (
    <motion.div
      className="flex flex-col items-center text-center"
      exit={{ opacity: 0, scale: 1.04, filter: 'blur(10px)', transition: { duration: 0.55, ease: EASE } }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.8 }}
        className="mb-6 flex items-center gap-3"
      >
        <span className="h-px w-8 bg-btc/60" />
        <Eyebrow tone="btc">Est. 2008 · Peer-to-peer</Eyebrow>
        <span className="h-px w-8 bg-btc/60" />
      </motion.div>

      <h1 aria-label="Bitcoin — The Genesis Project" className="flex flex-col items-center">
        <span aria-hidden className="flex text-[clamp(3.5rem,13vw,10.5rem)] font-semibold leading-[0.82] tracking-[-0.055em]">
          {letters.map((l, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 40, filter: 'blur(14px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ delay: 0.35 + i * 0.06, duration: 1.0, ease: EASE }}
              className={cn(i === 0 && 'text-btc')}
            >
              {l}
            </motion.span>
          ))}
        </span>
        <motion.span
          aria-hidden
          initial={{ opacity: 0, letterSpacing: '0.9em' }}
          animate={{ opacity: 1, letterSpacing: '0.42em' }}
          transition={{ delay: 0.9, duration: 1.4, ease: EASE }}
          className="mt-5 pl-[0.42em] text-[clamp(0.8rem,2.1vw,1.35rem)] font-light uppercase text-fg-2"
        >
          The Genesis Project
        </motion.span>
      </h1>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.35, duration: 0.9, ease: EASE }}
        className="mt-10 max-w-md text-[15px] leading-relaxed text-fg-2 sm:text-base"
      >
        One idea. No central authority.
        <br />
        <span className="text-fg">A new monetary system.</span>
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.7, duration: 0.8, ease: EASE }}
        className="mt-12 flex flex-col items-center"
      >
        <Button size="lg" onClick={onStart}>
          Start your journey
        </Button>
        <ContinueLink />
      </motion.div>
    </motion.div>
  )
}

/** "Continue journey" als er opgeslagen voortgang is (FO §1.8). */
function ContinueLink() {
  const navigate = useNavigate()
  const g = useGameStore()
  if (!hasProgress(g)) return null
  const ch = chapterById(g.currentChapter)
  // een scherm van een al voltooid hoofdstuk is geen goed hervatpunt: ga dan naar het volgende hoofdstuk
  const screenChapter = g.currentScreen === '/before-bitcoin' ? '00' : g.currentScreen.startsWith('/chapter/01/play') ? '01' : ''
  const screenDone = g.completedChapters.includes(screenChapter)
  const target =
    g.currentScreen && g.currentScreen !== '/' && !screenDone ? g.currentScreen : `/chapter/${g.currentChapter}`
  return (
    <button
      onClick={() => navigate(target)}
      className="group mx-auto mt-5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-fg-2 transition-colors hover:text-btc"
    >
      Continue journey
      {ch && (
        <span className="normal-case tracking-normal text-fg-3 group-hover:text-btc">
          · {ch.id} {ch.title}
        </span>
      )}
      <ArrowRight size={12} />
    </button>
  )
}

/* ------------------------------------------------------------------ */

function TimelineReveal() {
  const navigate = useNavigate()
  const first = TIMELINE[0]
  const axis = useRef<HTMLDivElement>(null)
  const [axisWidth, setAxisWidth] = useState(0)
  useLayoutEffect(() => {
    const el = axis.current
    if (!el) return
    const ro = new ResizeObserver(() => setAxisWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const visibleLabels = labelsWithoutOverlap(axisWidth, 40)

  return (
    <motion.section
      aria-labelledby="first-event"
      className="flex w-full max-w-5xl flex-col items-center"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* tijdas */}
      <div ref={axis} className="relative w-full pb-10 pt-6" aria-hidden>
        <motion.div
          className="h-px w-full origin-left bg-line-strong"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.15, duration: 0.85, ease: EASE }}
        />
        {/* afgelegd stuk */}
        <motion.div
          className="absolute left-0 top-6 h-px bg-btc"
          initial={{ width: 0 }}
          animate={{ width: `${timelinePosition(first.date) * 100}%` }}
          transition={{ delay: 0.9, duration: 0.4 }}
        />
        {TIMELINE.map((e, i) => {
          const pos = timelinePosition(e.date)
          const active = i === 0
          const showLabel = visibleLabels.has(i)
          return (
            <motion.div
              key={e.id}
              className="absolute top-6 -translate-x-1/2"
              style={{ left: `${pos * 100}%` }}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: active ? 1 : 0.55, y: 0 }}
              transition={{ delay: 0.25 + pos * 0.7, duration: 0.4 }}
            >
              <div className="flex h-3 -translate-y-1/2 items-center justify-center">
                {active ? (
                  <span className="relative flex h-3 w-3 items-center justify-center">
                    <span className="absolute h-6 w-6 animate-ping rounded-full bg-btc/25 [animation-duration:2s]" />
                    <CategoryMarker category={e.category} size={9} className="!bg-btc" />
                  </span>
                ) : (
                  <CategoryMarker category={e.category} size={6} className="opacity-80" />
                )}
              </div>
              <div
                className={cn(
                  'tnum mt-3 font-mono text-[10.5px] tracking-[0.1em]',
                  active ? 'text-btc' : 'text-fg-3',
                  !showLabel && 'invisible',
                )}
              >
                {yearOf(e.date)}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* eerste gebeurtenis */}
      <motion.article
        initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ delay: 0.95, duration: 0.8, ease: EASE }}
        className="relative mt-6 w-full max-w-2xl border border-line bg-bg/85 p-6 backdrop-blur-sm sm:p-9"
      >
        <span aria-hidden className="absolute -left-px -top-px h-3 w-3 border-l border-t border-btc" />
        <span aria-hidden className="absolute -bottom-px -right-px h-3 w-3 border-b border-r border-btc" />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Eyebrow tone="btc">31 oktober 2008 · Gebeurtenis 01</Eyebrow>
          <OriginTag origin="historical" />
        </div>

        <h2 id="first-event" className="mt-4 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          The Whitepaper
        </h2>

        <p className="mt-4 text-[15px] leading-relaxed text-fg-2">
          Zes weken na het faillissement van Lehman Brothers stuurt iemand onder de naam Satoshi Nakamoto een
          document van negen pagina’s naar een cryptografie-mailinglijst:{' '}
          <span className="font-mono text-[13px] text-fg">Bitcoin: A Peer-to-Peer Electronic Cash System</span>.
        </p>

        <div className="mt-6 border-l border-btc pl-4">
          <p className="text-[15px] leading-relaxed text-fg">
            Vanaf hier ben jij Satoshi.{' '}
            <span className="text-fg-2">
              Jouw vraag: kan digitaal geld werken zonder dat iemand het hoeft te beheren?
            </span>
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button onClick={() => navigate('/before-bitcoin')} icon={<ArrowRight size={14} />}>
            Begin bij het probleem
          </Button>
          <Button variant="quiet" onClick={() => navigate('/timeline')}>
            Volledige tijdlijn
          </Button>
        </div>
      </motion.article>
    </motion.section>
  )
}

/** Kiest jaarlabels die elkaar niet raken; het eerste (actieve) label gaat altijd voor. */
function labelsWithoutOverlap(width: number, minGapPx: number): Set<number> {
  const shown = new Set<number>([0])
  if (!width) return shown
  let lastPx = timelinePosition(TIMELINE[0].date) * width
  const lastIdx = TIMELINE.length - 1
  const endPx = timelinePosition(TIMELINE[lastIdx].date) * width
  for (let i = 1; i < lastIdx; i++) {
    const px = timelinePosition(TIMELINE[i].date) * width
    if (px - lastPx >= minGapPx && endPx - px >= minGapPx) {
      shown.add(i)
      lastPx = px
    }
  }
  shown.add(lastIdx)
  return shown
}

/* ------------------------------------------------------------------ */

function IntroHud() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-4 z-10 sm:inset-6">
      <div className="absolute left-5 top-4 flex items-center gap-2.5 sm:left-7">
        <GenesisMark />
        <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-fg-2">Genesis Project</span>
      </div>
      <div className="absolute right-5 top-4 hidden items-center gap-2 sm:right-7 sm:flex">
        <span className="h-1.5 w-1.5 animate-pulse-dot bg-btc" />
        <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-fg-3">Sprint 01 · Prototype</span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */

/** Echte instelling (settingsStore), geen decoratie: zet beweging uit/aan en onthoudt dat. */
function MotionToggle() {
  const reduced = useSettingsStore((s) => s.reducedMotion)
  const setReduced = useSettingsStore((s) => s.setReducedMotion)
  const system = useReducedMotion()
  const on = !system && !reduced
  return (
    <button
      onClick={() => setReduced(!reduced)}
      disabled={!!system}
      className="absolute bottom-6 right-6 z-20 flex items-center gap-2 p-2 font-mono text-[10px] uppercase tracking-[0.18em] text-fg-3 transition-colors hover:text-fg disabled:hover:text-fg-3 sm:bottom-8 sm:right-9"
      aria-pressed={!on}
      title={system ? 'Beweging is beperkt door je systeeminstelling' : on ? 'Animaties verminderen' : 'Animaties aanzetten'}
    >
      {on ? <Pause size={11} /> : <Play size={11} />}
      <span className="hidden sm:inline">{system ? 'Beweging uit · systeem' : on ? 'Beweging aan' : 'Beweging uit'}</span>
    </button>
  )
}
