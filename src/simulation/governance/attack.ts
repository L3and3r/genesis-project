/**
 * Berekeningen uit whitepaper §11 (Calculations).
 *
 * p = kans dat een eerlijke node het volgende blok vindt
 * q = kans dat de aanvaller het volgende blok vindt (aandeel rekenkracht)
 * z = aantal blokken achterstand van de aanvaller
 */

/** Gambler's ruin: kans dat de aanvaller ooit een achterstand van z inhaalt. */
export function catchUpProbability(q: number, z: number): number {
  const p = 1 - q
  return p <= q ? 1 : (q / p) ** z
}

/**
 * Kans dat de aanvaller slaagt nadat de ontvanger z bevestigingen heeft afgewacht.
 * Directe vertaling van de C-code in §11: de voortgang van de aanvaller is
 * Poisson-verdeeld met λ = z·q/p.
 */
export function attackerSuccessProbability(q: number, z: number): number {
  const p = 1 - q
  if (q >= p) return 1
  const lambda = z * (q / p)
  let sum = 1
  for (let k = 0; k <= z; k++) {
    let poisson = Math.exp(-lambda)
    for (let i = 1; i <= k; i++) poisson *= lambda / i
    sum -= poisson * (1 - (q / p) ** (z - k))
  }
  return Math.max(0, sum)
}

/** Kleinste z waarbij de kans onder `maxP` ligt (zoals de tabel "P < 0.001" in §11). */
export function confirmationsNeeded(q: number, maxP = 0.001, limit = 2000): number | null {
  for (let z = 0; z <= limit; z++) if (attackerSuccessProbability(q, z) < maxP) return z
  return null
}

/**
 * Incentive (§6), vereenvoudigd rekenmodel: verwachte opbrengst van eerlijk minen
 * tegenover één dubbele-uitgave-poging over dezelfde periode.
 * Bedragen in satoshis; uitkomst is een verwachte waarde, geen voorspelling.
 */
export function incentiveComparison(opts: {
  share: number
  blocks: number
  rewardSats: number
  stakeSats: number
  confirmations: number
}) {
  const { share, blocks, rewardSats, stakeSats, confirmations } = opts
  const honest = Math.round(share * blocks * rewardSats)
  const pSuccess = attackerSuccessProbability(share, confirmations)
  // bij een aanval mint de aanvaller op een eigen keten; mislukt hij, dan zijn die beloningen weg
  const attack = Math.round(pSuccess * (stakeSats + share * blocks * rewardSats))
  return { honest, attack, pSuccess, honestWins: honest >= attack }
}
