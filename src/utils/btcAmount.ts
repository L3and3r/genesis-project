/**
 * BTC-bedragen als tekst ↔ satoshis, zonder floating point (TO §2.4.D).
 * 1 BTC = 100.000.000 sat.
 */
export const SATS_PER_BTC = 100_000_000

/** "0,3" / "0.3" / "1" → satoshis. Ongeldig of meer dan 8 decimalen → null. */
export function parseBtc(input: string): number | null {
  const s = input.trim().replace(',', '.')
  if (!/^\d+(\.\d{0,8})?$/.test(s)) return null
  const [whole, frac = ''] = s.split('.')
  const sats = Number(whole) * SATS_PER_BTC + Number(frac.padEnd(8, '0'))
  return Number.isSafeInteger(sats) ? sats : null
}

/** satoshis → "0,30000000" (vaste 8 decimalen) of met trim: "0,3". */
export function formatBtc(sats: number, { trim = false }: { trim?: boolean } = {}): string {
  const neg = sats < 0
  const abs = Math.abs(sats)
  const whole = Math.floor(abs / SATS_PER_BTC)
  let frac = String(abs % SATS_PER_BTC).padStart(8, '0')
  if (trim) frac = frac.replace(/0+$/, '')
  return `${neg ? '−' : ''}${whole.toLocaleString('nl-NL')}${frac ? ',' + frac : ''}`
}
