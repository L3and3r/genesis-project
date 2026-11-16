import type { Lesson } from '@/game/era1/engine'

/** Onderwerpregel van elk aha-moment (komt binnen als bericht "zo werkt het") */
export const LESSON_SUBJECT: Record<Lesson['id'], string> = {
  redqueen: 'De rode koningin',
  pools: 'Solo of samen?',
  softfork: 'Wat er net gebeurde heet een soft fork',
  halving: 'Blok 210.000: de beloning halveert',
}
