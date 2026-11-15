import { RotateCcw, Send } from 'lucide-react'
import { useState } from 'react'
import { Button, OriginTag, Panel } from '@/components/ui'
import { demoKeyPair, signTx, verifyTx } from '@/simulation/transactions/signing'
import { applyTx, outpointKey, validateTx, type Tx, type UTXO } from '@/simulation/transactions/utxo'
import { formatBtc } from '@/utils/btcAmount'
import { cn } from '@/utils/cn'
import { sha256Hex } from '@/utils/sha256'
import type { SectionDemoProps } from './registry'
import { Note, Readout, Step, Verdict } from './parts'

const YOU = demoKeyPair('jij')
const SHOP = demoKeyPair('winkel')
const AMOUNTS = [50_000_000, 80_000_000, 60_000_000]
const START: UTXO[] = AMOUNTS.map((amount, i) => ({ txid: sha256Hex(`genesis-demo:combine:${i}`), vout: 0, owner: YOU.address, amount }))
const PAY = 170_000_000
const FEE = 1_000

const who = (addr: string) => (addr === YOU.address ? 'jij' : addr === SHOP.address ? 'winkel' : '?')

/** §9 Combining and Splitting Value: meerdere inputs samenvoegen, betaling + wisselgeld als outputs. */
export function CombineDemo({ onComplete, completed }: SectionDemoProps) {
  const [selected, setSelected] = useState<string[]>([])
  const [sent, setSent] = useState<{ tx: Tx; ok: boolean; utxos: UTXO[] } | null>(null)

  const inputs = START.filter((u) => selected.includes(outpointKey(u)))
  const sum = inputs.reduce((s, u) => s + u.amount, 0)
  const enough = sum >= PAY + FEE
  const change = enough ? sum - PAY - FEE : 0
  const tx: Tx | null = enough
    ? {
        inputs: inputs.map(({ txid, vout }) => ({ txid, vout })),
        outputs: [{ to: SHOP.address, amount: PAY }, ...(change > 0 ? [{ to: YOU.address, amount: change }] : [])],
      }
    : null

  const toggle = (k: string) => {
    setSent(null)
    setSelected((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]))
  }

  const send = () => {
    if (!tx) return
    const check = validateTx(START, tx, YOU.address)
    const sig = signTx(tx, YOU.secretKey)
    const ok = check.ok && verifyTx(tx, sig, YOU.publicKey)
    setSent({ tx, ok, utxos: ok ? applyTx(START, tx) : START })
    if (ok && !completed) onComplete()
  }

  return (
    <Panel
      code="DEMO.09"
      title="Samenvoegen en splitsen"
      active={!completed}
      aside={
        <div className="flex items-center gap-2">
          <OriginTag origin="simulated" />
          <button
            onClick={() => {
              setSelected([])
              setSent(null)
            }}
            className="text-fg-3 hover:text-fg"
            aria-label="Opnieuw beginnen"
            title="Opnieuw beginnen"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        <Step n={1} title="Kies genoeg inputs voor 1,7 BTC" done={enough}>
          <Note>Je wallet heeft drie losse munten. Geen ervan is groot genoeg. Een transactie mag meerdere inputs hebben.</Note>
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {START.map((u) => {
              const k = outpointKey(u)
              const on = selected.includes(k)
              return (
                <li key={k}>
                  <button
                    onClick={() => toggle(k)}
                    aria-pressed={on}
                    className={cn('w-full border p-3 text-left transition-colors', on ? 'border-btc bg-btc/10' : 'border-line hover:border-line-strong')}
                  >
                    <div className="tnum font-mono text-[14px] text-fg">{formatBtc(u.amount, { trim: true })} BTC</div>
                    <div className="mt-1 font-mono text-[10px] text-fg-3">{u.txid.slice(0, 6)}…:0</div>
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <Readout label="Samen" value={formatBtc(sum, { trim: true })} />
            <Readout label="Nodig" value={`${formatBtc(PAY, { trim: true })} + fee`} />
            <Readout label="Tekort" value={<span className={enough ? undefined : 'text-fault'}>{enough ? '—' : formatBtc(PAY + FEE - sum, { trim: true })}</span>} />
          </div>
        </Step>

        {/* transactiediagram */}
        <Step n={2} title="Eén transactie, twee outputs" done={Boolean(sent?.ok)}>
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 font-mono text-[12px]">
            <div className="space-y-1.5">
              {inputs.length === 0 && <div className="border border-dashed border-line p-2 text-fg-3">geen inputs</div>}
              {inputs.map((u) => (
                <div key={outpointKey(u)} className="border border-line p-2 text-fg">
                  {formatBtc(u.amount, { trim: true })}
                </div>
              ))}
            </div>
            <div className="flex h-full flex-col items-center justify-center px-1 text-fg-3" aria-hidden>
              <span className="h-full w-px bg-line-strong" />
              <span className="py-1">tx</span>
              <span className="h-full w-px bg-line-strong" />
            </div>
            <div className="space-y-1.5">
              {tx ? (
                tx.outputs.map((o, i) => (
                  <div key={i} className={cn('border p-2', o.to === SHOP.address ? 'border-btc/60 text-fg' : 'border-line text-fg-2')}>
                    {formatBtc(o.amount, { trim: true })} → {who(o.to)}
                  </div>
                ))
              ) : (
                <div className="border border-dashed border-line p-2 text-fg-3">nog niet genoeg</div>
              )}
              {tx && <div className="px-2 text-[11px] text-fg-3">fee {formatBtc(FEE, { trim: true })} → miner</div>}
            </div>
          </div>
          <div className="mt-4">
            <Button onClick={send} disabled={!tx || Boolean(sent?.ok)} icon={<Send size={13} />}>
              Onderteken en verstuur
            </Button>
          </div>
          {sent && (
            <div className="mt-4 space-y-3" aria-live="polite">
              <Verdict ok={sent.ok}>
                {sent.ok
                  ? `Verstuurd. ${inputs.length} inputs zijn samengevoegd en opgesplitst in betaling en wisselgeld.`
                  : 'De transactie is ongeldig.'}
              </Verdict>
              {sent.ok && (
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">Ongebruikte outputs na de transactie</div>
                  <ul className="mt-2 flex flex-wrap gap-1.5 font-mono text-[12px]">
                    {sent.utxos.map((u) => (
                      <li key={outpointKey(u)} className={cn('border px-2 py-1', u.owner === YOU.address ? 'border-line text-fg-2' : 'border-btc/60 text-fg')}>
                        {formatBtc(u.amount, { trim: true })} · {who(u.owner)}
                      </li>
                    ))}
                  </ul>
                  <Note className="mt-2">
                    De drie oude munten bestaan niet meer; er zijn twee nieuwe. Je wisselgeld is weer een gewone UTXO die je later als input
                    gebruikt. Let op: doordat je drie inputs samen ondertekende, kan iedereen zien dat ze waarschijnlijk van één eigenaar zijn. Daarover gaat §10.
                  </Note>
                </div>
              )}
            </div>
          )}
        </Step>
      </div>
    </Panel>
  )
}
