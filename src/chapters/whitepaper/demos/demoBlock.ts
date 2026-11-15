import { sha256dHex } from '@/utils/sha256'

/**
 * Een gesimuleerd blok met acht transacties, gedeeld door §7 en §8.
 * txid = dubbele SHA-256 van een leesbare omschrijving (educatief, niet het binaire formaat);
 * de merkle-boom erboven wordt precies zo opgebouwd als in Bitcoin.
 */
export const BLOCK_TXS = [
  'coinbase → miner 50 BTC',
  'Alice → Bob 0,3 BTC',
  'Carol → Dave 1,2 BTC',
  'Erin → Frank 0,05 BTC',
  'Grace → Heidi 2 BTC',
  'Bob → jou 0,2 BTC',
  'Ivan → Judy 0,8 BTC',
  'Mallory → Oscar 0,01 BTC',
]
export const YOUR_TX = 5
export const BLOCK_TXIDS = BLOCK_TXS.map((t) => sha256dHex(`genesis-demo:tx:${t}`))

/** Omvang van een gemiddelde transactie in deze demo (bytes, indicatief). */
export const TX_BYTES = 250
export const HASH_BYTES = 32
export const HEADER_BYTES = 80
