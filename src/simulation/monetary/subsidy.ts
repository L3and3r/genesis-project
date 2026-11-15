/**
 * Monetaire protocolregels, integer in satoshis (TO §2.4.D).
 * Bron: Bitcoin Core GetBlockSubsidy (validation.cpp).
 */
export const SATS_PER_BTC = 100_000_000
export const INITIAL_SUBSIDY_SATS = 50 * SATS_PER_BTC
export const HALVING_INTERVAL = 210_000

/** Block subsidy op een hoogte, in satoshis. Na 64 halvings: 0 (zoals Bitcoin Core). */
export function blockSubsidySats(height: number): number {
  if (!Number.isInteger(height) || height < 0) throw new Error('Ongeldige block height')
  const halvings = Math.floor(height / HALVING_INTERVAL)
  if (halvings >= 64) return 0
  // Gelijk aan een rechtse bitshift; deling door 2^n is exact voor gehele getallen met floor.
  return Math.floor(INITIAL_SUBSIDY_SATS / 2 ** halvings)
}

/**
 * Totale uitgegeven subsidy van block 0 t/m `height`, in satoshis.
 * Let op: inclusief de 50 BTC van het genesis block (die niet uitgeefbaar is).
 */
export function issuedSupplySats(height: number): number {
  if (height < 0) return 0
  let total = 0
  let h = 0
  while (h <= height) {
    const subsidy = blockSubsidySats(h)
    if (subsidy === 0) break
    const eraEnd = Math.min(height, (Math.floor(h / HALVING_INTERVAL) + 1) * HALVING_INTERVAL - 1)
    total += subsidy * (eraEnd - h + 1)
    h = eraEnd + 1
  }
  return total
}

/** Formatteert satoshis als BTC-string zonder floating-point-fouten. */
export function formatSatsAsBTC(sats: number, decimals = 8): string {
  const whole = Math.floor(sats / SATS_PER_BTC)
  const frac = String(sats % SATS_PER_BTC).padStart(8, '0').slice(0, decimals).replace(/0+$/, '')
  const w = whole.toLocaleString('nl-NL')
  return frac ? `${w},${frac}` : w
}
