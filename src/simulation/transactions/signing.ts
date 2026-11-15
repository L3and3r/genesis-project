import * as secp from '@noble/secp256k1'
import { hmac } from '@noble/hashes/hmac.js'
import { sha256 } from '@noble/hashes/sha2.js'
import { sha256Bytes, toHex } from '@/utils/sha256'
import { sighashBytes, type Tx } from './utxo'

/**
 * Echte ECDSA-handtekeningen op secp256k1, de curve van Bitcoin
 * (bibliotheek: @noble/secp256k1, geaudit). Bitcoin ondertekent een
 * dubbele SHA-256 van de transactie; dat doen we hier ook (zonder pre-hash).
 *
 * VEREENVOUDIGD: de gehashte transactie is de tekstvorm uit utxo.ts in plaats
 * van de Bitcoin-sighash-serialisatie; adressen zijn ingekorte SHA-256-hashes
 * in plaats van Base58/Bech32 van RIPEMD160(SHA256(pubkey)).
 */
secp.hashes.hmacSha256 = (key, msg) => hmac(sha256, key, msg)
secp.hashes.sha256 = sha256

export interface KeyPair {
  secretKey: Uint8Array
  publicKey: Uint8Array
  /** Educatief adres: eerste 20 bytes van SHA-256(publicKey) */
  address: string
}

export const addressOf = (publicKey: Uint8Array) => toHex(sha256Bytes(publicKey)).slice(0, 40)

export function keyPairFrom(secretKey: Uint8Array): KeyPair {
  const publicKey = secp.getPublicKey(secretKey, true)
  return { secretKey, publicKey, address: addressOf(publicKey) }
}

export const randomKeyPair = () => keyPairFrom(secp.utils.randomSecretKey())

/** Deterministisch sleutelpaar uit een tekst (alleen voor demo's en tests, nooit voor echt geld). */
export const demoKeyPair = (seed: string) => keyPairFrom(sha256Bytes(new TextEncoder().encode(`genesis-demo:${seed}`)))

export function signTx(tx: Tx, secretKey: Uint8Array): Uint8Array {
  return secp.sign(sighashBytes(tx), secretKey, { prehash: false })
}

export function verifyTx(tx: Tx, signature: Uint8Array, publicKey: Uint8Array): boolean {
  try {
    return secp.verify(signature, sighashBytes(tx), publicKey, { prehash: false })
  } catch {
    return false
  }
}

export const hex = toHex
