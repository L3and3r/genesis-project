import { useReducedMotion } from 'framer-motion'
import { useSettingsStore } from '@/store/settingsStore'

/**
 * True als animatie mag: systeemvoorkeur (prefers-reduced-motion)
 * én gebruikersinstellingen staan beweging toe.
 */
export function useMotionAllowed(): boolean {
  const system = useReducedMotion()
  const reduced = useSettingsStore((s) => s.reducedMotion)
  const enabled = useSettingsStore((s) => s.animationsEnabled)
  return !system && !reduced && enabled
}
