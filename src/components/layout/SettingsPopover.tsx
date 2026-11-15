import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Settings, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eyebrow } from '@/components/ui'
import { CHAPTERS } from '@/data/chapters/chapters'
import { useGameStore } from '@/store/gameStore'
import { useSettingsStore, type LearningLevel } from '@/store/settingsStore'
import { cn } from '@/utils/cn'

function Toggle({ label, on, onChange, disabled, note }: { label: string; on: boolean; onChange?: (v: boolean) => void; disabled?: boolean; note?: string }) {
  return (
    <label className={cn('flex items-center justify-between gap-4 py-2', disabled && 'opacity-50')}>
      <span className="text-[13px] text-fg">
        {label}
        {note && <span className="ml-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-fg-3">{note}</span>}
      </span>
      <button
        role="switch"
        aria-checked={on}
        disabled={disabled}
        onClick={() => onChange?.(!on)}
        className={cn('relative h-4 w-8 border transition-colors', on ? 'border-btc bg-btc/20' : 'border-line-strong')}
      >
        <span className={cn('absolute top-0.5 h-2.5 w-2.5 transition-all', on ? 'left-[17px] bg-btc' : 'left-0.5 bg-fg-3')} />
      </button>
    </label>
  )
}

const LEVELS: Array<[LearningLevel, string]> = [
  ['beginner', 'Beginner'],
  ['intermediate', 'Intermediate'],
  ['deep-dive', 'Deep Dive'],
]

/** Instellingen in de bovenbalk. Alle opties zijn echt en worden onthouden (geluid volgt later). */
export function SettingsPopover() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const s = useSettingsStore()
  const system = useReducedMotion()
  const completed = useGameStore((g) => g.completedChapters)
  const setCompletedUpTo = useGameStore((g) => g.setCompletedUpTo)
  const completedUpTo = completed.length - 1
  const resetProgress = useGameStore((g) => g.resetProgress)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label="Instellingen"
        className={cn('flex h-8 w-8 items-center justify-center border transition-colors', open ? 'border-btc text-btc' : 'border-line text-fg-2 hover:text-fg')}
      >
        <Settings size={15} strokeWidth={1.6} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-11 z-50 max-h-[calc(100dvh-80px)] w-72 overflow-y-auto border border-line bg-bg-2 p-4 shadow-2xl shadow-black/60"
          >
            <div className="mb-2 flex items-center justify-between">
              <Eyebrow tone="btc">Instellingen</Eyebrow>
              <button onClick={() => setOpen(false)} aria-label="Sluiten" className="text-fg-3 hover:text-fg">
                <X size={14} />
              </button>
            </div>
            <div className="divide-y divide-line">
              <Toggle label="Animaties" on={s.animationsEnabled} onChange={s.setAnimationsEnabled} />
              <Toggle
                label="Minder beweging"
                on={s.reducedMotion || !!system}
                onChange={s.setReducedMotion}
                disabled={!!system}
                note={system ? 'systeem' : undefined}
              />
              <Toggle label="Geluid" on={false} disabled note="binnenkort" />
            </div>
            <div className="mt-4">
              <Eyebrow>Leerniveau</Eyebrow>
              <div className="mt-2 grid grid-cols-3 border border-line">
                {LEVELS.map(([v, l], i) => (
                  <button
                    key={v}
                    onClick={() => s.setLearningLevel(v)}
                    aria-pressed={s.learningLevel === v}
                    className={cn(
                      'py-2 text-[11px] transition-colors',
                      i > 0 && 'border-l border-line',
                      s.learningLevel === v ? 'bg-btc text-black' : 'text-fg-2 hover:text-fg',
                    )}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
              <button
                onClick={() => {
                  s.setTourSeen(false)
                  setOpen(false)
                }}
                className="text-[12px] text-fg-2 underline-offset-4 hover:text-btc hover:underline"
              >
                Rondleiding opnieuw
              </button>
            </div>

            {/* voortgang wissen, met bevestiging in de pagina zelf */}
            <div className="mt-3 border-t border-line pt-3">
              {!confirmReset ? (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="text-[12px] text-fg-2 underline-offset-4 hover:text-btc hover:underline"
                >
                  Voortgang wissen…
                </button>
              ) : (
                <div className="border border-btc/50 p-3">
                  <p className="text-[12px] leading-snug text-fg">Alle voortgang op dit apparaat wissen? Dit kan niet ongedaan worden.</p>
                  <div className="mt-2.5 flex gap-2">
                    <button
                      onClick={() => {
                        resetProgress()
                        setConfirmReset(false)
                      }}
                      className="bg-btc px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-black"
                    >
                      Wissen
                    </button>
                    <button
                      onClick={() => setConfirmReset(false)}
                      className="border border-line px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-2 hover:text-fg"
                    >
                      Annuleren
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* PROTOTYPE: alleen voor review in sprint 1 */}
            <div className="mt-4 border border-dashed border-btc/40 p-3">
              <div className="flex items-center justify-between">
                <Eyebrow tone="btc">Prototype · review</Eyebrow>
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-fg-3">
                Simuleer voortgang om te zien hoe de Control Room meegroeit. Overschrijft je echte voortgang. Verdwijnt zodra hoofdstukken speelbaar zijn.
              </p>
              <label className="mt-2 block">
                <span className="sr-only">Voltooid tot en met</span>
                <select
                  value={completedUpTo}
                  onChange={(e) => setCompletedUpTo(Number(e.target.value))}
                  className="w-full border border-line bg-bg px-2 py-1.5 font-mono text-[11px] text-fg"
                >
                  <option value={-1}>Begin (niets voltooid)</option>
                  {CHAPTERS.map((c, idx) => (
                    <option key={c.id} value={idx}>
                      Voltooid t/m {c.id} · {c.title}
                    </option>
                  ))}
                </select>
              </label>
              <Link
                to="/control-room?view=full"
                onClick={() => setOpen(false)}
                className="mt-2 inline-block font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3 hover:text-btc"
              >
                Volledige weergave →
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
