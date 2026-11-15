import { ArrowRight, PenLine, RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button, OriginTag, Panel } from '@/components/ui'
import { demoKeyPair, hex, signTx, verifyTx } from '@/simulation/transactions/signing'
import {
  applyTx,
  outpointKey,
  TX_ERROR_TEXT,
  txid,
  validateTx,
  type Tx,
  type UTXO,
} from '@/simulation/transactions/utxo'
import { formatBtc, parseBtc } from '@/utils/btcAmount'
import { cn } from '@/utils/cn'
import { sha256Hex } from '@/utils/sha256'
import type { SectionDemoProps } from './registry'
import { Hash, Note, Readout, Step, Verdict } from './parts'

const ALICE = demoKeyPair('alice')
const BOB = demoKeyPair('bob')
const CHARLIE = demoKeyPair('charlie')
const MALLORY = demoKeyPair('mallory')

const NAME: Record<string, string> = {
  [ALICE.address]: 'Alice',
  [BOB.address]: 'Bob',
  [CHARLIE.address]: 'Charlie',
  [MALLORY.address]: 'Mallory',
}

const START: UTXO[] = [
  { txid: sha256Hex('genesis-demo:utxo:1btc'), vout: 0, owner: ALICE.address, amount: 100_000_000 },
  { txid: sha256Hex('genesis-demo:utxo:025btc'), vout: 1, owner: ALICE.address, amount: 25_000_000 },
]
const ONE_BTC = outpointKey(START[0])
const PAY = 30_000_000
const SUGGESTED_FEE = 1_000
/** Boven deze fee noemen we het wisselgeld "vergeten" */
const MAX_SENSIBLE_FEE = 100_000

const withRecipient = (tx: Tx, to: string): Tx => ({ ...tx, outputs: tx.outputs.map((o, i) => (i === 0 ? { ...o, to } : o)) })

/** §2 Transactions: bouw, onderteken en verifieer een transactie; probeer daarna dubbel uit te geven. */
export function TransactionDemo({ onComplete, completed }: SectionDemoProps) {
  const [selected, setSelected] = useState<string[]>([])
  const [payText, setPayText] = useState('0,3')
  const [changeText, setChangeText] = useState('')
  const [sig, setSig] = useState<Uint8Array | null>(null)
  const [tampered, setTampered] = useState(false)
  const [doubleSig, setDoubleSig] = useState<Uint8Array | null>(null)
  const [order, setOrder] = useState<'AB' | 'BA' | null>(null)

  const pay = parseBtc(payText)
  const change = changeText.trim() === '' ? 0 : parseBtc(changeText)

  const tx: Tx | null = useMemo(() => {
    if (pay === null || change === null) return null
    const outputs = [{ to: BOB.address, amount: pay }]
    if (change > 0) outputs.push({ to: ALICE.address, amount: change })
    return {
      inputs: START.filter((u) => selected.includes(outpointKey(u))).map(({ txid: t, vout }) => ({ txid: t, vout })),
      outputs,
    }
  }, [pay, change, selected])

  const check = tx ? validateTx(START, tx, ALICE.address) : null
  const inputSum = START.filter((u) => selected.includes(outpointKey(u))).reduce((s, u) => s + u.amount, 0)
  const onlyOneBtc = selected.length === 1 && selected[0] === ONE_BTC
  const feeOk = check?.ok && check.fee <= MAX_SENSIBLE_FEE
  const ready = Boolean(check?.ok && feeOk && pay === PAY && onlyOneBtc)
  const verified = Boolean(tx && sig && verifyTx(tx, sig, ALICE.publicKey))

  // dubbele uitgave: dezelfde UTXO, nu naar Charlie
  const txB: Tx | null = tx && verified ? withRecipient(tx, CHARLIE.address) : null
  const outcome = useMemo(() => {
    if (!tx || !txB || !order) return null
    const [first, second] = order === 'AB' ? [tx, txB] : [txB, tx]
    const after = applyTx(START, first)
    return { first, second, secondCheck: validateTx(after, second, ALICE.address) }
  }, [tx, txB, order])

  const toggle = (k: string) => {
    setSelected((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]))
    resetLater()
  }
  const resetLater = () => {
    setTampered(false)
    setDoubleSig(null)
    setOrder(null)
  }
  const fillChange = () => {
    if (pay === null) return
    setChangeText(formatBtc(Math.max(0, inputSum - pay - SUGGESTED_FEE), { trim: true }))
    resetLater()
  }
  const sign = () => {
    if (!tx) return
    setSig(signTx(tx, ALICE.secretKey))
    resetLater()
  }
  const process = (o: 'AB' | 'BA') => {
    setOrder(o)
    if (!completed) onComplete()
  }
  const reset = () => {
    setSelected([])
    setPayText('0,3')
    setChangeText('')
    setSig(null)
    resetLater()
  }

  return (
    <div className="space-y-4">
      <Panel
        code="DEMO.02"
        title="Bouw een transactie"
        active={!completed}
        aside={
          <div className="flex items-center gap-2">
            <OriginTag origin="simulated" />
            <button onClick={reset} className="text-fg-3 hover:text-fg" aria-label="Opnieuw beginnen" title="Opnieuw beginnen">
              <RotateCcw size={13} />
            </button>
          </div>
        }
      >
        <div className="space-y-7">
          {/* 1 · inputs */}
          <Step n={1} title="Kies welke munt Alice uitgeeft (input)" done={onlyOneBtc}>
            <Note>Alice bezit twee ongebruikte outputs (UTXO’s). Een UTXO geef je altijd in zijn geheel uit.</Note>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {START.map((u) => {
                const k = outpointKey(u)
                const on = selected.includes(k)
                return (
                  <li key={k}>
                    <button
                      onClick={() => toggle(k)}
                      aria-pressed={on}
                      className={cn(
                        'w-full border p-3 text-left transition-colors',
                        on ? 'border-btc bg-btc/10' : 'border-line hover:border-line-strong',
                      )}
                    >
                      <div className="tnum font-mono text-[15px] text-fg">{formatBtc(u.amount)} BTC</div>
                      <div className="mt-1 font-mono text-[10.5px] text-fg-3">
                        UTXO {u.txid.slice(0, 8)}…:{u.vout}
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
            {selected.length > 1 && <Note className="mt-2 text-fault">De opdracht vraagt om alleen de UTXO van 1 BTC te gebruiken.</Note>}
          </Step>

          {/* 2 · outputs */}
          <Step n={2} title="Maak de outputs: Bob en je wisselgeld" done={ready}>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">Naar Bob (BTC)</span>
                <input
                  value={payText}
                  onChange={(e) => {
                    setPayText(e.target.value)
                    resetLater()
                  }}
                  inputMode="decimal"
                  className="tnum mt-1 w-full border border-line bg-bg px-3 py-2 font-mono text-[14px] text-fg outline-none focus:border-btc"
                />
              </label>
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">Wisselgeld naar Alice (BTC)</span>
                <div className="mt-1 flex">
                  <input
                    value={changeText}
                    onChange={(e) => {
                      setChangeText(e.target.value)
                      resetLater()
                    }}
                    inputMode="decimal"
                    placeholder="0"
                    className="tnum w-full min-w-0 border border-line bg-bg px-3 py-2 font-mono text-[14px] text-fg outline-none focus:border-btc"
                  />
                  <button
                    onClick={fillChange}
                    disabled={selected.length === 0 || pay === null}
                    className="shrink-0 border border-l-0 border-line px-3 font-mono text-[10px] uppercase tracking-[0.12em] text-fg-2 hover:text-btc disabled:opacity-40"
                  >
                    Bereken
                  </button>
                </div>
              </label>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-3">
              <Readout label="Inputs" value={formatBtc(inputSum)} />
              <Readout label="Outputs" value={check?.ok ? formatBtc(check.outputSum) : '—'} />
              <Readout
                label="Fee (miner)"
                value={<span className={check?.ok && !feeOk ? 'text-fault' : undefined}>{check?.ok ? formatBtc(check.fee) : '—'}</span>}
              />
            </div>
            <div className="mt-3 space-y-2">
              {pay === null || change === null ? (
                <Verdict ok={false}>Vul een geldig bedrag in, met maximaal 8 decimalen.</Verdict>
              ) : check && !check.ok ? (
                <Verdict ok={false}>{TX_ERROR_TEXT[check.error]}</Verdict>
              ) : check?.ok && !feeOk ? (
                <Verdict ok={false}>
                  Alles wat je niet als output opneemt, gaat als fee naar de miner: hier {formatBtc(check.fee, { trim: true })} BTC. Vergeten
                  wisselgeld is een echte, dure fout. Voeg wisselgeld toe.
                </Verdict>
              ) : check?.ok && pay !== PAY ? (
                <Verdict ok={false}>Geldig, maar de opdracht is 0,3 BTC naar Bob.</Verdict>
              ) : ready ? (
                <Verdict ok>
                  Klopt: 1 BTC erin, 0,3 naar Bob, {formatBtc(change ?? 0, { trim: true })} terug naar Alice. Het verschil (
                  {check?.ok ? formatBtc(check.fee, { trim: true }) : ''} BTC) is de fee.
                </Verdict>
              ) : null}
            </div>
          </Step>

          {/* 3 · ondertekenen */}
          <Step n={3} title="Onderteken met de sleutel van Alice" done={verified}>
            <Note>
              Alice ondertekent de hash van de transactie met haar geheime sleutel (secp256k1, net als Bitcoin). Iedereen kan met haar
              publieke sleutel controleren dat de handtekening klopt, zonder de geheime sleutel te kennen.
            </Note>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button onClick={sign} disabled={!ready} icon={<PenLine size={13} />}>
                Onderteken
              </Button>
            </div>
            {sig && tx && (
              <dl className="mt-4 grid gap-2 border border-line bg-bg p-3 text-[12px]">
                <div className="grid gap-1 sm:grid-cols-[110px_1fr]">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">txid</dt>
                  <dd className="min-w-0"><Hash value={txid(tx)} /></dd>
                </div>
                <div className="grid gap-1 sm:grid-cols-[110px_1fr]">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">Publieke sleutel</dt>
                  <dd className="min-w-0"><Hash value={hex(ALICE.publicKey)} zeros={false} /></dd>
                </div>
                <div className="grid gap-1 sm:grid-cols-[110px_1fr]">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">Handtekening</dt>
                  <dd className="min-w-0"><Hash value={hex(sig)} zeros={false} /></dd>
                </div>
              </dl>
            )}
            {sig && (
              <Verdict ok={verified} className="mt-3">
                {verified
                  ? 'Handtekening geldig voor precies deze transactie.'
                  : 'De transactie is gewijzigd na het ondertekenen. De handtekening past niet meer. Onderteken opnieuw.'}
              </Verdict>
            )}
          </Step>

          {/* 4 · knoeien */}
          {verified && tx && sig && (
            <Step n={4} title="Kan iemand de transactie onderweg aanpassen?" done={tampered}>
              <Note>Mallory onderschept de transactie en zet haar eigen adres op de plek van Bob. De handtekening laat ze staan.</Note>
              <div className="mt-3">
                <Button variant="ghost" onClick={() => setTampered(true)} disabled={tampered}>
                  Vervang Bob door Mallory
                </Button>
              </div>
              {tampered && (
                <div className="mt-3 space-y-2">
                  <Verdict ok={false}>
                    Ongeldig. De gewijzigde transactie heeft een andere hash (<Hash value={txid(withRecipient(tx, MALLORY.address))} tone="muted" />), dus de
                    handtekening van Alice past er niet meer bij. Zonder Alice’s geheime sleutel kan Mallory geen nieuwe maken.
                  </Verdict>
                </div>
              )}
            </Step>
          )}
        </div>
      </Panel>

      {/* dubbele uitgave */}
      {verified && tx && (
        <Panel code="DEMO.02B" title="Hetzelfde geld nog een keer" active={!completed && tampered} aside={<OriginTag origin="simulated" />}>
          <div className="space-y-6">
            <Step n={5} title="Alice ondertekent een tweede transactie met dezelfde UTXO" done={Boolean(doubleSig)}>
              <Note>Ze maakt dezelfde betaling, maar nu naar Charlie. De UTXO van 1 BTC is nog nergens als uitgegeven geregistreerd.</Note>
              <div className="mt-3">
                <Button variant="ghost" onClick={() => txB && setDoubleSig(signTx(txB, ALICE.secretKey))} disabled={Boolean(doubleSig)}>
                  Onderteken tx naar Charlie
                </Button>
              </div>
              {doubleSig && txB && sig && (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {[
                    { label: 'Tx A → Bob', t: tx, s: sig },
                    { label: 'Tx B → Charlie', t: txB, s: doubleSig },
                  ].map(({ label, t, s }) => (
                    <div key={label} className="border border-line p-3">
                      <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-2">{label}</div>
                      <div className="mt-2 space-y-1.5">
                        <Verdict ok={verifyTx(t, s, ALICE.publicKey)}>Handtekening klopt</Verdict>
                        <Verdict ok={validateTx(START, t, ALICE.address).ok}>Input bestaat en is van Alice</Verdict>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {doubleSig && <Note className="mt-3">Beide transacties zijn op zichzelf volledig geldig. Ze kunnen alleen niet allebei gebeuren.</Note>}
            </Step>

            {doubleSig && (
              <Step n={6} title="Welke komt eerst?" done={Boolean(order)}>
                <Note>Bob’s computer ziet tx A eerst, Charlie’s computer tx B. Verwerk ze in een volgorde:</Note>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="ghost" onClick={() => process('AB')}>
                    Eerst A <ArrowRight size={12} /> dan B
                  </Button>
                  <Button variant="ghost" onClick={() => process('BA')}>
                    Eerst B <ArrowRight size={12} /> dan A
                  </Button>
                </div>
                {outcome && (
                  <div className="mt-4 space-y-2">
                    <Verdict ok>
                      {NAME[outcome.first.outputs[0].to]} krijgt 0,3 BTC: de UTXO van 1 BTC is nu uitgegeven.
                    </Verdict>
                    <Verdict ok={false}>
                      Transactie naar {NAME[outcome.second.outputs[0].to]} geweigerd:{' '}
                      {outcome.secondCheck.ok ? '' : TX_ERROR_TEXT[outcome.secondCheck.error].toLowerCase()}
                    </Verdict>
                    <Note className="pt-2 text-fg">
                      De regels zijn bij beide volgordes hetzelfde, alleen de winnaar verschilt. Zonder centrale partij moet het hele netwerk het
                      eens worden over één volgorde. Daarover gaat §3.
                    </Note>
                  </div>
                )}
              </Step>
            )}
          </div>
        </Panel>
      )}
    </div>
  )
}
