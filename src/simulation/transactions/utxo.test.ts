import { demoKeyPair, signTx, verifyTx } from './signing'
import { applyTx, balanceOf, buildPayment, txid, validateTx, type UTXO } from './utxo'

const BTC = 100_000_000
const alice = demoKeyPair('alice')
const bob = demoKeyPair('bob')
const charlie = demoKeyPair('charlie')
const start: UTXO[] = [
  { txid: 'a'.repeat(64), vout: 0, owner: alice.address, amount: 1 * BTC },
  { txid: 'b'.repeat(64), vout: 0, owner: alice.address, amount: 0.5 * BTC },
]

describe('UTXO-model (whitepaper §2 en §9)', () => {
  it('betaling met wisselgeld: 0,3 BTC uit een UTXO van 1 BTC', () => {
    const tx = buildPayment([start[0]], bob.address, 0.3 * BTC, alice.address, 1000)!
    expect(tx.outputs).toEqual([
      { to: bob.address, amount: 30_000_000 },
      { to: alice.address, amount: 69_999_000 },
    ])
    const check = validateTx(start, tx, alice.address)
    expect(check).toEqual({ ok: true, fee: 1000, inputSum: BTC, outputSum: BTC - 1000 })
  })

  it('inputs combineren: 1,2 BTC vraagt beide UTXO’s', () => {
    const tx = buildPayment(start, bob.address, 1.2 * BTC, alice.address)!
    expect(tx.inputs).toHaveLength(2)
    const after = applyTx(start, tx)
    expect(balanceOf(after, bob.address)).toBe(1.2 * BTC)
    expect(balanceOf(after, alice.address)).toBe(0.3 * BTC)
  })

  it('totale hoeveelheid blijft gelijk (minus fee): geen geld uit het niets', () => {
    const tx = buildPayment(start, bob.address, 0.7 * BTC, alice.address, 2000)!
    const after = applyTx(start, tx)
    const before = start.reduce((s, u) => s + u.amount, 0)
    expect(after.reduce((s, u) => s + u.amount, 0)).toBe(before - 2000)
  })

  it('double spending: dezelfde UTXO kan maar één keer worden uitgegeven', () => {
    const toBob = buildPayment([start[0]], bob.address, 0.5 * BTC, alice.address)!
    const toCharlie = buildPayment([start[0]], charlie.address, 0.5 * BTC, alice.address)!
    // los van elkaar zijn beide geldig: zonder volgorde is er geen winnaar
    expect(validateTx(start, toBob).ok).toBe(true)
    expect(validateTx(start, toCharlie).ok).toBe(true)
    // na het toepassen van de eerste is de tweede ongeldig
    const after = applyTx(start, toBob)
    expect(validateTx(after, toCharlie)).toEqual({ ok: false, error: 'unknown-input' })
  })

  it('weigert te veel uitgeven, dubbele inputs en vreemde eigendom', () => {
    const tooMuch = { inputs: [{ txid: 'a'.repeat(64), vout: 0 }], outputs: [{ to: bob.address, amount: 2 * BTC }] }
    expect(validateTx(start, tooMuch)).toEqual({ ok: false, error: 'insufficient-input' })
    const dup = { inputs: [start[0], start[0]], outputs: [{ to: bob.address, amount: 1 }] }
    expect(validateTx(start, dup)).toEqual({ ok: false, error: 'duplicate-input' })
    expect(validateTx(start, tooMuch, bob.address)).toEqual({ ok: false, error: 'not-owner' })
  })

  it('txid verandert bij elke wijziging', () => {
    const tx = buildPayment([start[0]], bob.address, 0.3 * BTC, alice.address)!
    const changed = { ...tx, outputs: [{ ...tx.outputs[0], amount: tx.outputs[0].amount + 1 }, tx.outputs[1]] }
    expect(txid(tx)).not.toBe(txid(changed))
  })
})

describe('handtekeningen (secp256k1)', () => {
  const tx = buildPayment([start[0]], bob.address, 0.3 * BTC, alice.address)!

  it('eigenaar ondertekent, iedereen kan verifiëren met de publieke sleutel', () => {
    const sig = signTx(tx, alice.secretKey)
    expect(sig.length).toBe(64)
    expect(verifyTx(tx, sig, alice.publicKey)).toBe(true)
  })

  it('een gewijzigde transactie maakt de handtekening ongeldig', () => {
    const sig = signTx(tx, alice.secretKey)
    const tampered = { ...tx, outputs: [{ to: charlie.address, amount: tx.outputs[0].amount }, tx.outputs[1]] }
    expect(verifyTx(tampered, sig, alice.publicKey)).toBe(false)
  })

  it('een handtekening van iemand anders geldt niet', () => {
    const sig = signTx(tx, bob.secretKey)
    expect(verifyTx(tx, sig, alice.publicKey)).toBe(false)
  })

  it('publieke sleutel is 33 bytes (compressed), adres is 40 hex-tekens', () => {
    expect(alice.publicKey.length).toBe(33)
    expect(alice.address).toMatch(/^[0-9a-f]{40}$/)
  })
})
