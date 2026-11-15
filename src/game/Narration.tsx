import { AnimatePresence, motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { useMotionAllowed } from '@/hooks/useMotionAllowed'
import { cn } from '@/utils/cn'

/** Eén korte zin, en eronder (optioneel) wat je nu moet doen. */
export function Narration({ line, prompt, k }: { line: ReactNode; prompt?: ReactNode; k: string }) {
  const motionOk = useMotionAllowed()
  return (
    <div className="mx-auto max-w-2xl text-center" aria-live="polite">
      <AnimatePresence mode="wait">
        <motion.div key={k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}>
          <p className={cn('text-balance text-[clamp(1.4rem,4vw,2.3rem)] font-medium leading-tight tracking-[-0.01em] text-fg', motionOk && 'type-in')}>{line}</p>
          {prompt && <p className="prompt cursor mt-4 text-[15px] font-medium text-btc">{prompt}</p>}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
