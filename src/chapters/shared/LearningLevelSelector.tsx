import { motion } from 'framer-motion'
import { useSettingsStore, type LearningLevel } from '@/store/settingsStore'
import { cn } from '@/utils/cn'

const LEVELS: Array<{ id: LearningLevel; label: string; hint: string }> = [
  { id: 'beginner', label: 'Beginner', hint: 'Zonder voorkennis' },
  { id: 'intermediate', label: 'Intermediate', hint: 'Hoe werkt het?' },
  { id: 'deep-dive', label: 'Deep Dive', hint: 'Protocol en details' },
]

/** Wisselt het uitlegniveau; de keuze geldt app-breed en wordt onthouden. */
export function LearningLevelSelector({ className }: { className?: string }) {
  const level = useSettingsStore((s) => s.learningLevel)
  const setLevel = useSettingsStore((s) => s.setLearningLevel)
  return (
    <div role="radiogroup" aria-label="Uitlegniveau" className={cn('grid grid-cols-3 border border-line', className)}>
      {LEVELS.map((l, i) => {
        const on = l.id === level
        return (
          <button
            key={l.id}
            role="radio"
            aria-checked={on}
            onClick={() => setLevel(l.id)}
            className={cn('relative px-3 py-2.5 text-left transition-colors', i > 0 && 'border-l border-line', on ? 'text-fg' : 'text-fg-3 hover:text-fg-2')}
          >
            {on && <motion.span layoutId="level-bar" className="absolute inset-x-0 top-0 h-[2px] bg-btc" />}
            <div className="text-[12.5px] font-medium">{l.label}</div>
            <div className="hidden font-mono text-[9.5px] uppercase tracking-[0.1em] text-fg-3 sm:block">{l.hint}</div>
          </button>
        )
      })}
    </div>
  )
}
