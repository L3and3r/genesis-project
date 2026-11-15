import type { ComponentType } from 'react'
import { CalculationsDemo } from './CalculationsDemo'
import { CombineDemo } from './CombineDemo'
import { ConclusionDemo } from './ConclusionDemo'
import { IncentiveDemo } from './IncentiveDemo'
import { NetworkDemo } from './NetworkDemo'
import { PowDemo } from './PowDemo'
import { PrivacyDemo } from './PrivacyDemo'
import { PruneDemo } from './PruneDemo'
import { SpvDemo } from './SpvDemo'
import { TimestampDemo } from './TimestampDemo'
import { TransactionDemo } from './TransactionDemo'
import { TrustDemo } from './TrustDemo'

/** Props die elke sectie-demo krijgt. `onComplete` rondt de opdracht van de sectie af. */
export interface SectionDemoProps {
  onComplete: () => void
  completed: boolean
}

export interface DemoEntry {
  component?: ComponentType<SectionDemoProps>
  /** In welke stap van sprint 2 de demo gebouwd wordt (voor eerlijke placeholders) */
  plannedStep: number
}

/**
 * Welke demo hoort bij welke sectie. Wordt per stap gevuld:
 * stap 3 → 1–4, stap 4 → 5–8, stap 5 → 9–12.
 */
export const DEMOS: Record<number, DemoEntry> = {
  1: { component: TrustDemo, plannedStep: 3 },
  2: { component: TransactionDemo, plannedStep: 3 },
  3: { component: TimestampDemo, plannedStep: 3 },
  4: { component: PowDemo, plannedStep: 3 },
  5: { component: NetworkDemo, plannedStep: 4 },
  6: { component: IncentiveDemo, plannedStep: 4 },
  7: { component: PruneDemo, plannedStep: 4 },
  8: { component: SpvDemo, plannedStep: 4 },
  9: { component: CombineDemo, plannedStep: 5 },
  10: { component: PrivacyDemo, plannedStep: 5 },
  11: { component: CalculationsDemo, plannedStep: 5 },
  12: { component: ConclusionDemo, plannedStep: 5 },
}
