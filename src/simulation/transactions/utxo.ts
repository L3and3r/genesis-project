import { sha256Bytes, toHex } from '@/utils/sha256'

/**
 * UTXO-model voor de Whitepaper Experience (whitepaper §2 en §9).
 * Alle bedragen in satoshis (gehele getallen, TO §2.4.D).
 *
 * VEREENVOUDIGD: de serialisatie van een transactie is een leesbare,
 * deterministische tekst in plaats van het binaire Bitcoin-formaat, en
 * "adressen" zijn ingekorte hashes van publieke sleutels. De regels zelf
 * (inputs bestaan, worden één keer uitgegeven, som in ≥ som uit) zijn echt.
 */
export interface Outpoint {
  txid: string
  vout: number
}

export interface UTXO extends Outpoint {
  /** Eigenaar: adres (hash van publieke sleutel) */
  owner: string
  amount: number
}

export interface TxOutput {
  to: string
  amount: number
}

export interface Tx {
  inputs: Outpoint[]
  outputs: TxOutput[]
}

export const outpointKey = (o: Outpoint) => `${o.txid}:${o.vout}`

/** Deterministische tekst-serialisatie (educatief). */
export const serializeTx = (tx: Tx) =>
  [
    'v1',
    ...tx.inputs.map((i) => `in:${i.txid}:${i.vout}`),
    ...tx.outputs.map((o) => `out:${o.to}:${o.amount}`),
  ].join('|')

const enc = new TextEncoder()

/** Dubbele SHA-256 van de serialisatie, zoals Bitcoin ook een txid maakt (hier over de tekstvorm). */
export const sighashBytes = (tx: Tx) => sha256Bytes(sha256Bytes(enc.encode(serializeTx(tx))))
export const txid = (tx: Tx) => toHex(sighashBytes(tx))

export type TxError =
  | 'no-inputs'
  | 'no-outputs'
  | 'unknown-input'
  | 'duplicate-input'
  | 'invalid-amount'
  | 'insufficient-input'
  | 'not-owner'

export const TX_ERROR_TEXT: Record<TxError, string> = {
  'no-inputs': 'Een transactie heeft minstens één input nodig.',
  'no-outputs': 'Een transactie heeft minstens één output nodig.',
  'unknown-input': 'Deze input bestaat niet (meer): hij is al uitgegeven of heeft nooit bestaan.',
  'duplicate-input': 'Dezelfde input wordt twee keer gebruikt.',
  'invalid-amount': 'Bedragen moeten positieve gehele aantallen satoshis zijn.',
  'insufficient-input': 'De outputs zijn samen meer waard dan de inputs.',
  'not-owner': 'Niet alle inputs zijn van de afzender.',
}

export type TxCheck = { ok: true; fee: number; inputSum: number; outputSum: number } | { ok: false; error: TxError }

/** Valideert een transactie tegen de huidige UTXO-set. */
export function validateTx(utxos: UTXO[], tx: Tx, owner?: string): TxCheck {
  if (tx.inputs.length === 0) return { ok: false, error: 'no-inputs' }
  if (tx.outputs.length === 0) return { ok: false, error: 'no-outputs' }
  const seen = new Set<string>()
  let inputSum = 0
  for (const i of tx.inputs) {
    const k = outpointKey(i)
    if (seen.has(k)) return { ok: false, error: 'duplicate-input' }
    seen.add(k)
    const u = utxos.find((x) => outpointKey(x) === k)
    if (!u) return { ok: false, error: 'unknown-input' }
    if (owner && u.owner !== owner) return { ok: false, error: 'not-owner' }
    inputSum += u.amount
  }
  let outputSum = 0
  for (const o of tx.outputs) {
    if (!Number.isInteger(o.amount) || o.amount <= 0) return { ok: false, error: 'invalid-amount' }
    outputSum += o.amount
  }
  if (outputSum > inputSum) return { ok: false, error: 'insufficient-input' }
  return { ok: true, fee: inputSum - outputSum, inputSum, outputSum }
}

/** Past een (geldige) transactie toe: inputs verdwijnen, outputs worden nieuwe UTXO's. */
export function applyTx(utxos: UTXO[], tx: Tx): UTXO[] {
  const spent = new Set(tx.inputs.map(outpointKey))
  const id = txid(tx)
  return [
    ...utxos.filter((u) => !spent.has(outpointKey(u))),
    ...tx.outputs.map((o, vout) => ({ txid: id, vout, owner: o.to, amount: o.amount })),
  ]
}

/** Kiest inputs (grootste eerst) tot het doel + fee gedekt is. */
export function selectInputs(own: UTXO[], target: number): UTXO[] | null {
  const sorted = [...own].sort((a, b) => b.amount - a.amount)
  const picked: UTXO[] = []
  let sum = 0
  for (const u of sorted) {
    if (sum >= target) break
    picked.push(u)
    sum += u.amount
  }
  return sum >= target ? picked : null
}

/**
 * Bouwt een betaling met wisselgeld terug naar de afzender.
 * Wisselgeld onder `dust` gaat naar de fee (zoals wallets kleine restjes vermijden).
 */
export function buildPayment(
  own: UTXO[],
  to: string,
  amount: number,
  changeTo: string,
  fee = 0,
  dust = 546,
): Tx | null {
  const inputs = selectInputs(own, amount + fee)
  if (!inputs) return null
  const sum = inputs.reduce((s, u) => s + u.amount, 0)
  const change = sum - amount - fee
  const outputs: TxOutput[] = [{ to, amount }]
  if (change >= dust) outputs.push({ to: changeTo, amount: change })
  return { inputs: inputs.map(({ txid: t, vout }) => ({ txid: t, vout })), outputs }
}

export const balanceOf = (utxos: UTXO[], owner: string) =>
  utxos.filter((u) => u.owner === owner).reduce((s, u) => s + u.amount, 0)
