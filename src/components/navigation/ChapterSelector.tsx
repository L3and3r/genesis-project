import { motion } from 'framer-motion'
import { CHAPTERS } from '@/data/chapters/chapters'
import { chapterStatus, useGameStore } from '@/store/gameStore'
import { ChapterCard } from './ChapterCard'

/** Raster van alle hoofdstukken met hun status. */
export function ChapterSelector() {
  const completed = useGameStore((s) => s.completedChapters)
  const unlocked = useGameStore((s) => s.unlockedChapters)
  const started = useGameStore((s) => s.startedChapters)
  const current = useGameStore((s) => s.currentChapter)
  const state = { completedChapters: completed, unlockedChapters: unlocked, startedChapters: started }

  return (
    <motion.ul
      className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-4"
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
    >
      {CHAPTERS.map((c, i) => (
        <motion.li
          key={c.id}
          variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45 } } }}
        >
          <ChapterCard
            chapter={c}
            status={chapterStatus(c.id, state)}
            current={c.id === current}
            requires={i > 0 ? CHAPTERS[i - 1].id : undefined}
          />
        </motion.li>
      ))}
    </motion.ul>
  )
}
