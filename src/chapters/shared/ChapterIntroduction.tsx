import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Clock, ExternalLink, Lock, RotateCcw } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button, Eyebrow, StatusIndicator } from '@/components/ui'
import { CHAPTERS, type ChapterMeta } from '@/data/chapters/chapters'
import { INTRODUCTIONS } from '@/data/chapters/introductions'
import { chapterStatus, useGameStore } from '@/store/gameStore'
import { useSettingsStore } from '@/store/settingsStore'
import { ChapterHeroVisual } from './ChapterHeroVisual'
import { LearningLevelSelector } from './LearningLevelSelector'

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Herbruikbaar introductiescherm voor elk hoofdstuk.
 * Volledig ingevuld voor 00 en 01; andere hoofdstukken tonen het framework
 * met metadata en een eerlijke "volgt later"-melding.
 */
export function ChapterIntroduction({ chapter }: { chapter: ChapterMeta }) {
  const navigate = useNavigate()
  const level = useSettingsStore((s) => s.learningLevel)
  const completed = useGameStore((s) => s.completedChapters)
  const unlocked = useGameStore((s) => s.unlockedChapters)
  const started = useGameStore((s) => s.startedChapters)
  const startChapter = useGameStore((s) => s.startChapter)
  const status = chapterStatus(chapter.id, { completedChapters: completed, unlockedChapters: unlocked, startedChapters: started })
  const locked = status === 'locked'
  const intro = INTRODUCTIONS[chapter.id]
  const content = intro?.levels[level]
  const idx = CHAPTERS.findIndex((c) => c.id === chapter.id)
  const requires = CHAPTERS[idx - 1]

  const start = () => {
    if (!intro?.startRoute) return
    startChapter(chapter.id)
    navigate(intro.startRoute)
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-24 pt-10 sm:px-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:pt-16">
      {/* tekstkolom */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Eyebrow tone="btc">Hoofdstuk {chapter.id}</Eyebrow>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-fg-3">{chapter.period}</span>
          <StatusIndicator status={status} />
        </div>

        <div className="relative mt-5">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-20 right-0 select-none font-mono text-[7rem] font-medium leading-none text-transparent sm:-top-24 sm:text-[9rem] lg:right-auto lg:left-[55%]"
            style={{ WebkitTextStroke: '1px #292929' }}
          >
            {chapter.id}
          </span>
          <h1 className="relative text-[clamp(2.4rem,6vw,4.25rem)] font-semibold uppercase leading-[0.92] tracking-[-0.045em]">
            {chapter.title}
          </h1>
        </div>

        {intro ? (
          <>
            <p className="mt-6 text-xl font-light leading-snug tracking-[-0.01em] text-fg sm:text-2xl">{intro.hook}</p>

            <LearningLevelSelector className="mt-8 max-w-md" />

            <AnimatePresence mode="wait">
              <motion.div
                key={level}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mt-6 space-y-4">
                  {content!.story.map((p, i) => (
                    <p key={i} className="text-[15.5px] leading-relaxed text-fg-2">
                      {p}
                    </p>
                  ))}
                </div>

                <div className="mt-8 border-l border-btc pl-5">
                  <Eyebrow>Na dit hoofdstuk kun je</Eyebrow>
                  <ul className="mt-3 space-y-2.5">
                    {content!.goals.map((g) => (
                      <li key={g} className="flex gap-3 text-[14.5px] leading-snug text-fg">
                        <Check size={15} className="mt-0.5 shrink-0 text-btc" />
                        {g}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </AnimatePresence>
          </>
        ) : (
          <p className="mt-6 max-w-lg text-[15.5px] leading-relaxed text-fg-2">{chapter.intro}</p>
        )}

        {/* actie */}
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
          {locked ? (
            <div className="inline-flex items-center gap-3 border border-line px-4 py-3 text-[13px] text-fg-2">
              <Lock size={14} className="text-fg-3" />
              Voltooi eerst hoofdstuk {requires?.id} · {requires?.title}
            </div>
          ) : intro?.startRoute ? (
            <Button size="lg" onClick={start} icon={status === 'completed' ? <RotateCcw size={15} /> : <ArrowRight size={15} />}>
              {status === 'completed' ? 'Opnieuw spelen' : status === 'in-progress' ? 'Verder spelen' : 'Begin hoofdstuk'}
            </Button>
          ) : (
            <div className="flex flex-col gap-1.5">
              <Button size="lg" disabled>
                Begin hoofdstuk
              </Button>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-btc">
                Coming soon · {intro?.plannedIn ?? 'latere sprint'}
              </span>
            </div>
          )}
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-fg-3">
            <Clock size={12} /> ~{chapter.minutes} minuten
          </span>
        </div>

        {intro?.sources && (
          <ul className="mt-8 space-y-1.5">
            {intro.sources.map((s) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 text-[12.5px] text-fg-3 transition-colors hover:text-btc"
                >
                  <ExternalLink size={12} /> {s.label}
                </a>
              </li>
            ))}
          </ul>
        )}
        {!intro && (
          <p className="mt-8 font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">
            Volledige introductie volgt in een latere sprint
          </p>
        )}
      </motion.div>

      {/* visueel */}
      <motion.div
        className="flex items-center justify-center lg:sticky lg:top-16 lg:self-start lg:pt-10"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.15, ease: EASE }}
      >
        <ChapterHeroVisual id={chapter.id} locked={locked} />
      </motion.div>
    </div>
  )
}
