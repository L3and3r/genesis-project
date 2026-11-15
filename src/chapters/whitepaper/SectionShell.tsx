import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, ExternalLink, FlaskConical, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Eyebrow, Panel } from '@/components/ui'
import { WHITEPAPER_PDF, type WhitepaperSection } from '@/data/whitepaper/sections'
import { useSettingsStore } from '@/store/settingsStore'
import { cn } from '@/utils/cn'
import { LearningLevelSelector } from '../shared/LearningLevelSelector'
import { DEMOS } from './demos/registry'

interface SectionShellProps {
  section: WhitepaperSection
  completed: boolean
  locked: boolean
  onComplete: () => void
  prev?: number
  next?: number
}

/**
 * Vaste opbouw van elke sectie (FO §1.4): uitleg op drie niveaus,
 * visual + demo, opdracht en bron (citaat met link naar de PDF).
 */
export function SectionShell({ section, completed, locked, onComplete, prev, next }: SectionShellProps) {
  const level = useSettingsStore((s) => s.learningLevel)
  const demo = DEMOS[section.n]
  const Demo = demo?.component

  return (
    <article aria-labelledby="section-title" className="min-w-0">
      {/* kop */}
      <header>
        <Eyebrow tone="btc">§{section.n} · Bitcoin whitepaper</Eyebrow>
        <h1 id="section-title" className="mt-3 text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[0.95] tracking-[-0.01em]">
          {section.title}
        </h1>
        <p className="mt-3 text-lg font-light text-fg-2">{section.summary}</p>
      </header>

      {/* citaat */}
      <figure className="mt-6 border-l-2 border-btc pl-4">
        <blockquote className="font-mono text-[14px] leading-relaxed text-fg sm:text-[15px]">“{section.quote}”</blockquote>
        <figcaption className="mt-1.5 text-[12px] text-fg-3">
          Satoshi Nakamoto, Bitcoin whitepaper §{section.n} ·{' '}
          <a href={WHITEPAPER_PDF} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 hover:text-btc">
            lees de PDF <ExternalLink size={11} />
          </a>
        </figcaption>
      </figure>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        {/* uitleg + opdracht */}
        <div className="min-w-0">
          <LearningLevelSelector />
          <AnimatePresence mode="wait">
            <motion.div
              key={`${section.n}-${level}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="mt-5 space-y-4"
            >
              {section.levels[level].map((p, i) => (
                <p key={i} className="text-[15.5px] leading-relaxed text-fg-2">
                  {p}
                </p>
              ))}
            </motion.div>
          </AnimatePresence>

          <div
            className={cn('mt-8 border p-4', completed ? 'border-btc/60 bg-btc/5' : 'border-line')}
            aria-live="polite"
            data-testid="assignment"
          >
            <div className="flex items-center justify-between gap-3">
              <Eyebrow tone={completed ? 'btc' : 'fg'}>Opdracht</Eyebrow>
              {completed ? (
                <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-btc">
                  <Check size={12} /> Afgerond
                </span>
              ) : locked ? (
                <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">
                  <Lock size={11} /> Vergrendeld
                </span>
              ) : (
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">Open</span>
              )}
            </div>
            <p className="mt-2 text-[14.5px] leading-snug text-fg">{section.assignment}</p>
            {locked && <p className="mt-2 text-[12.5px] text-fg-3">Rond eerst de secties 1 tot en met 11 af.</p>}
          </div>
        </div>

        {/* demo */}
        <div className="min-w-0">
          {Demo && !locked ? (
            <Demo onComplete={onComplete} completed={completed} />
          ) : (
            <Panel code={`DEMO.${String(section.n).padStart(2, '0')}`} title="Interactieve demo" className="h-full">
              <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 text-center">
                <FlaskConical size={22} className="text-fg-3" />
                <p className="max-w-xs text-[14px] text-fg-2">
                  {locked ? 'Deze demo opent zodra secties 1 tot en met 11 zijn afgerond.' : 'De demo voor deze sectie wordt nog gebouwd.'}
                </p>
                {!locked && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-btc">
                    Coming soon · sprint 2 stap {demo?.plannedStep}
                  </span>
                )}
              </div>
            </Panel>
          )}
        </div>
      </div>

      {/* vorige / volgende */}
      <nav aria-label="Sectienavigatie" className="mt-12 flex items-center justify-between gap-4 border-t border-line pt-5">
        {prev ? (
          <Link to={`/chapter/01/play/${prev}`} className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-fg-2 hover:text-fg">
            <ArrowLeft size={13} /> §{prev}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/chapter/01/play/${next}`} className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-fg-2 hover:text-fg">
            §{next} <ArrowRight size={13} />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  )
}
