/** "31 oktober 2008" (UTC, Nederlands) */
export function formatDateNL(isoDate: string): string {
  return new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(isoDate + 'T00:00:00Z'),
  )
}

/** 210000 → "210.000" */
export const formatInt = (n: number) => n.toLocaleString('nl-NL')

/** "€ 100" */
export const formatEUR = (n: number) => `€${n.toLocaleString('nl-NL')}`
