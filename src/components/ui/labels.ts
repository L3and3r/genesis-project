import type { EventCategory } from '@/types/data'

export type ChapterStatus = 'locked' | 'available' | 'in-progress' | 'completed'

export const CATEGORY_LABEL: Record<EventCategory, string> = {
  historical: 'Historisch',
  technology: 'Technologisch',
  economic: 'Economisch',
}

export const STATUS_LABEL: Record<ChapterStatus, string> = {
  locked: 'Vergrendeld',
  available: 'Beschikbaar',
  'in-progress': 'Bezig',
  completed: 'Voltooid',
}
