/** Hashrate met SI-eenheid: 3420000 → { value: "3,42", unit: "MH/s" } */
export function formatHashrate(hs: number): { value: string; unit: string } {
  const units = ['H/s', 'kH/s', 'MH/s', 'GH/s', 'TH/s', 'PH/s', 'EH/s']
  let i = 0
  let v = hs
  while (v >= 1000 && i < units.length - 1) {
    v /= 1000
    i++
  }
  return { value: v.toLocaleString('nl-NL', { maximumFractionDigits: v < 10 ? 2 : 1 }), unit: units[i] }
}

/** Korte hash-weergave: "000a3f…9c2e" */
export const shortHash = (h: string, head = 6, tail = 4) => (h ? `${h.slice(0, head)}…${h.slice(-tail)}` : '—')

/** Aantal voorloopnullen in een hex-hash */
export const leadingZeros = (h: string) => {
  let n = 0
  while (n < h.length && h[n] === '0') n++
  return n
}

const dtf = new Intl.DateTimeFormat('nl-NL', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const tf = new Intl.DateTimeFormat('nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })

/** Virtuele tijd: { date: "03 jan 2009", time: "19:31" } (UTC) */
export function formatVirtual(ms: number) {
  const d = new Date(ms)
  return { date: dtf.format(d).replace('.', ''), time: tf.format(d) }
}
