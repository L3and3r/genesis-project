import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, X } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { Button, Eyebrow } from '@/components/ui'
import { useDashboardAccess } from '@/hooks/useDashboardAccess'
import { useSettingsStore } from '@/store/settingsStore'

interface Step {
  target: string
  title: string
  body: string
}

const STEPS: Step[] = [
  {
    target: 'blockchain',
    title: 'Dit is de blockchain',
    body: 'Een keten van blokken. Elk blok bevat betalingen en verwijst naar het blok ervoor. Daardoor kan niemand ongemerkt iets veranderen.',
  },
  {
    target: 'candidate',
    title: 'Hier wordt het volgende blok gezocht',
    body: 'Ongeveer elke tien minuten komt er een blok bij. Hier gaat het versneld: blijf even kijken, dan schuift het zo de keten in.',
  },
  {
    target: 'locked',
    title: 'Je netwerk is nog klein',
    body: 'Meer panelen en meetwaarden komen vrij naarmate je hoofdstukken voltooit. Elke vergrendelde tegel stelt alvast de vraag die je gaat beantwoorden.',
  },
  {
    target: 'progress',
    title: 'Begin hier',
    body: 'Start met hoofdstuk 00 en ontdek waarom de wereld eigenlijk op Bitcoin zat te wachten.',
  },
]

/** Eerste zichtbare element met dit tour-doel (sommige staan dubbel voor mobiel/desktop). */
const findTarget = (t: string) =>
  Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${t}"]`)).find((el) => el.getClientRects().length > 0) ?? null

interface Rect {
  top: number
  left: number
  width: number
  height: number
}

/**
 * Korte rondleiding bij het eerste bezoek aan de Control Room.
 * Spotlight via een uitsparing in een donkere laag; Esc slaat over, Enter gaat verder.
 */
export function CoachTour() {
  const seen = useSettingsStore((s) => s.tourSeen)
  const setSeen = useSettingsStore((s) => s.setTourSeen)
  const { full } = useDashboardAccess()
  const [steps, setSteps] = useState<Step[]>([])
  const [i, setI] = useState(0)
  const [rect, setRect] = useState<Rect | null>(null)
  const active = !seen && !full && steps.length > 0

  // stappen bepalen op basis van wat er werkelijk op het scherm staat (na de intro-animatie)
  useEffect(() => {
    if (seen || full) return
    const t = window.setTimeout(() => {
      setSteps(STEPS.filter((s) => findTarget(s.target)))
      setI(0)
    }, 1200)
    return () => clearTimeout(t)
  }, [seen, full])

  const step = steps[i]

  const measure = useCallback(() => {
    if (!step) return
    const el = findTarget(step.target)
    if (!el) return setRect(null)
    const r = el.getBoundingClientRect()
    setRect({ top: r.top, left: r.left, width: r.width, height: r.height })
  }, [step])

  useLayoutEffect(() => {
    if (!active || !step) return
    const el = findTarget(step.target)
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    // bewust: de spotlight synchroniseert met de positie van een DOM-element (extern systeem)
    // oxlint-disable-next-line react/set-state-in-effect
    measure()
    const t = window.setTimeout(measure, 450)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      clearTimeout(t)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [active, step, measure])

  const finish = useCallback(() => setSeen(true), [setSeen])
  const next = useCallback(() => (i < steps.length - 1 ? setI(i + 1) : finish()), [i, steps.length, finish])

  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish()
      if (e.key === 'Enter') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, finish, next])

  if (!active || !step) return null

  const pad = 8
  const vw = window.innerWidth
  const vh = window.innerHeight
  const cardW = Math.min(360, vw - 32)
  const below = rect ? rect.top + rect.height + pad + 220 < vh : true
  const cardTop = rect ? (below ? rect.top + rect.height + pad + 12 : Math.max(16, rect.top - pad - 12 - 210)) : vh / 2 - 100
  const cardLeft = rect ? Math.min(Math.max(16, rect.left), vw - cardW - 16) : (vw - cardW) / 2

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {/* klik buiten de kaart sluit niet: voorkomt per ongeluk overslaan */}
      <div className="absolute inset-0" />
      <AnimatePresence>
        {rect && (
          <motion.div
            key="spot"
            className="pointer-events-none absolute border border-btc"
            initial={false}
            animate={{ top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }}
            transition={{ type: 'spring', stiffness: 260, damping: 32 }}
            style={{ boxShadow: '0 0 0 9999px rgba(10,7,3,0.78), 0 0 24px rgba(247,147,26,0.35)' }}
          />
        )}
      </AnimatePresence>

      <motion.div
        key={step.target}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="absolute border border-line-strong bg-bg-2 p-5 shadow-2xl shadow-black"
        style={{ top: cardTop, left: cardLeft, width: cardW }}
      >
        <div className="flex items-center justify-between">
          <Eyebrow tone="btc">
            Rondleiding · {i + 1} / {steps.length}
          </Eyebrow>
          <button onClick={finish} aria-label="Rondleiding overslaan" className="text-fg-3 hover:text-fg">
            <X size={14} />
          </button>
        </div>
        <h2 id="tour-title" className="mt-3 text-lg font-semibold tracking-[-0.01em] text-fg">
          {step.title}
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-fg-2">{step.body}</p>
        <div className="mt-5 flex items-center justify-between">
          <button onClick={finish} className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3 hover:text-fg">
            Overslaan
          </button>
          <Button onClick={next} icon={i < steps.length - 1 ? <ArrowRight size={13} /> : undefined}>
            {i < steps.length - 1 ? 'Volgende' : 'Begrepen'}
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
