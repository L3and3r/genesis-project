import { SAT } from '@/game/era1/engine'

const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec']
/** Minuten sinds 1 jan 2010 → datum */
export const dateParts = (t: number) => {
  const d = new Date(Date.UTC(2010, 0, 1) + t * 60_000)
  return { day: d.getUTCDate(), month: MONTHS[d.getUTCMonth()], year: d.getUTCFullYear(), hour: d.getUTCHours() }
}
export const dateOf = (t: number) => {
  const p = dateParts(t)
  return `${p.day} ${p.month} ${p.year}`
}
export const int = (n: number) => Math.round(n).toLocaleString('nl-NL')
export const btc = (sats: number) => (sats / SAT).toLocaleString('nl-NL', { maximumFractionDigits: sats >= 100 * SAT ? 0 : 2 })
export const usd = (v: number) =>
  v >= 1000 ? `$${int(v)}` : `$${v.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: v < 0.01 ? 5 : v < 1 ? 3 : 2 })}`
/** Rekenkracht in de passende eenheid */
export const hashrate = (ghs: number) =>
  ghs >= 1000
    ? `${(ghs / 1000).toLocaleString('nl-NL', { maximumFractionDigits: 1 })} TH/s`
    : ghs >= 1
      ? `${ghs.toLocaleString('nl-NL', { maximumFractionDigits: 0 })} GH/s`
      : `${(ghs * 1000).toLocaleString('nl-NL', { maximumFractionDigits: 0 })} MH/s`
export const pctOf = (x: number) => `${Math.round(x * 100)}%`
export const duration = (sec: number) =>
  !isFinite(sec) ? '—' : sec >= 3600 ? `${(sec / 3600).toLocaleString('nl-NL', { maximumFractionDigits: 1 })} uur` : `${Math.max(1, Math.round(sec / 60))} min`
export const wait = (minutes: number) =>
  minutes >= 1440 ? `${Math.ceil(minutes / 1440)} d` : `${Math.max(1, Math.ceil(minutes / 60))} u`
