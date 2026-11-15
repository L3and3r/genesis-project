import { useLocation } from 'react-router-dom'
import { isUnlocked, type FeatureId } from '@/data/dashboard/features'
import { useGameStore } from '@/store/gameStore'
import { useSettingsStore } from '@/store/settingsStore'

/** Toegang tot dashboardonderdelen + het leerniveau, op één plek. */
export function useDashboardAccess() {
  const completed = useGameStore((s) => s.completedChapters)
  const level = useSettingsStore((s) => s.learningLevel)
  // ?view=full toont de volledige eindtoestand (latere Sandbox-weergave)
  const full = new URLSearchParams(useLocation().search).get('view') === 'full'
  return {
    can: (id: FeatureId) => isUnlocked(id, completed, full),
    level,
    beginner: level === 'beginner',
    full,
  }
}
