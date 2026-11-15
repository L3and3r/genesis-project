import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

/** Zachte overgang tussen routes. Gebruik binnen <AnimatePresence mode="wait">. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }}
      exit={{ opacity: 0, transition: { duration: 0.35 } }}
    >
      {children}
    </motion.div>
  )
}
