import { AnimatePresence, motion } from 'framer-motion'
import type { ReactNode } from 'react'

/** Eén korte zin, en eronder (optioneel) wat je nu moet doen. */
export function Narration({ line, prompt, k }: { line: ReactNode; prompt?: ReactNode; k: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center" aria-live="polite">
      <AnimatePresence mode="wait">
        <motion.div key={k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}>
          <p className="text-balance text-[clamp(1.6rem,4.5vw,2.6rem)] font-medium leading-tight tracking-[-0.025em] text-fg">{line}</p>
          {prompt && <p className="mt-4 text-[17px] font-medium text-btc">{prompt}</p>}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
