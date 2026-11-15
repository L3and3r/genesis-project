import { AnimatePresence, motion } from 'framer-motion'
import { FileText, Landmark, RotateCcw, User } from 'lucide-react'
import { useState } from 'react'
import { Button, Eyebrow, Panel } from '@/components/ui'
import {
  initialState,
  totalClaimed,
  transfer,
  type LedgerMode,
  type Person,
} from '@/simulation/transactions/doubleSpendDemo'
import { cn } from '@/utils/cn'
import { formatEUR } from '@/utils/format'
import { ActorNode } from './ActorNode'

interface LogLine {
  id: number
  ok: boolean
  text: string
}

const NAMES: Record<Person, string> = { alice: 'Alice', bob: 'Bob', charlie: 'Charlie' }

export function DoubleSpendScenario({ onDone }: { onDone?: () => void }) {
  const [mode, setMode] = useState<LedgerMode>('copy')
  const [state, setState] = useState(() => initialState('copy'))
  const [log, setLog] = useState<LogLine[]>([])
  const [sent, setSent] = useState<Person[]>([])

  const switchMode = (m: LedgerMode) => {
    setMode(m)
    setState(initialState(m))
    setLog([])
    setSent([])
  }

  const send = (to: Person) => {
    const r = transfer(state, 'alice', to, 100)
    setState(r.state)
    setSent((s) => [...s, to])
    const text = r.ok
      ? r.note === 'copied'
        ? `bestand gekopieerd → ${NAMES[to]} heeft nu €100`
        : `bank boekt €100 van Alice naar ${NAMES[to]}`
      : `geweigerd: Alice heeft dit geld al uitgegeven`
    setLog((l) => [...l, { id: Date.now() + Math.random(), ok: r.ok, text }])
    if (sent.length + 1 >= 2) onDone?.()
  }

  const claimed = totalClaimed(state)
  const inflated = claimed > state.issued
  const finished = sent.length >= 2

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <Panel code="B" title="Digital Double Spending" active={sent.length > 0}>
        <p className="max-w-xl text-sm leading-relaxed text-fg-2">
          Alice heeft €100, maar dan digitaal. Digitale gegevens kun je kopiëren. Wat gebeurt er als ze hetzelfde
          geld naar Bob én naar Charlie stuurt?
        </p>

        {/* modusschakelaar */}
        <div role="radiogroup" aria-label="Wie houdt de administratie bij?" className="mt-6 inline-flex border border-line">
          {(
            [
              ['copy', 'Zonder grootboek'],
              ['central', 'Met centrale bank'],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              role="radio"
              aria-checked={mode === m}
              onClick={() => switchMode(m)}
              className={cn(
                'px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors',
                mode === m ? 'bg-btc text-black' : 'text-fg-2 hover:text-fg',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* diagram */}
        <div className="mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-6">
          <div className="flex flex-col items-center">
            <ActorNode
              name="Alice"
              value={formatEUR(state.balances.alice)}
              icon={mode === 'copy' ? <FileText size={20} /> : <User size={20} />}
              active={!finished}
            />
            {mode === 'copy' && <Eyebrow className="mt-2">€100 = een bestand</Eyebrow>}
          </div>

          <div className="flex flex-col items-center gap-2">
            {mode === 'central' ? (
              <ActorNode name="Bank" icon={<Landmark size={22} />} authority />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center border border-dashed border-line-strong font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3 sm:h-20 sm:w-20">
                niemand
              </div>
            )}
          </div>

          <div className="flex flex-col items-center gap-5">
            {(['bob', 'charlie'] as Person[]).map((p) => (
              <ActorNode
                key={p}
                name={NAMES[p]}
                value={formatEUR(state.balances[p])}
                icon={<User size={18} />}
                active={state.balances[p] > 0}
              />
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          {(['bob', 'charlie'] as Person[]).map((p) => (
            <Button key={p} variant="ghost" onClick={() => send(p)} disabled={sent.includes(p)}>
              Stuur €100 naar {NAMES[p]}
            </Button>
          ))}
          {sent.length > 0 && (
            <Button variant="quiet" onClick={() => switchMode(mode)} icon={<RotateCcw size={13} />}>
              Reset
            </Button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {finished && (
            <motion.p
              key={mode}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-6 border-l border-btc pl-4 text-[15px] leading-relaxed text-fg"
            >
              {mode === 'copy' ? (
                <>
                  Er bestond {formatEUR(state.issued)}, maar nu denken drie mensen dat ze het hebben.{' '}
                  <span className="text-fg-2">
                    Wie heeft het echte geld? Niemand kan het controleren. Dit is het double-spending-probleem. Probeer
                    het nu met een centrale bank.
                  </span>
                </>
              ) : (
                <>
                  De bank voorkomt dat Alice twee keer betaalt.{' '}
                  <span className="text-fg-2">
                    Het probleem is opgelost — maar alleen door weer één partij te vertrouwen die alles bijhoudt.
                  </span>
                </>
              )}
            </motion.p>
          )}
        </AnimatePresence>
      </Panel>

      <div className="flex flex-col gap-4">
        <Panel code="SUP" title="Hoeveel geld bestaat er?">
          <div className="space-y-4 font-mono">
            <div>
              <Eyebrow>Echt uitgegeven</Eyebrow>
              <div className="tnum mt-1 text-2xl text-fg">{formatEUR(state.issued)}</div>
            </div>
            <div>
              <Eyebrow>Wat iedereen denkt te hebben</Eyebrow>
              <div className={cn('tnum mt-1 text-2xl transition-colors', inflated ? 'text-btc' : 'text-fg')}>
                {formatEUR(claimed)}
              </div>
              <div className="mt-2 h-1 w-full bg-line">
                <motion.div
                  className={cn('h-full', inflated ? 'bg-btc' : 'bg-fg-2')}
                  animate={{ width: `${Math.min(100, (claimed / 300) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </Panel>
        <Panel code="LOG" title="Gebeurtenissen">
          <ul className="min-h-[72px] space-y-2 font-mono text-[11.5px]" aria-live="polite">
            {log.length === 0 && <li className="text-fg-3">Nog niets verstuurd.</li>}
            {log.map((l) => (
              <motion.li
                key={l.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn('flex gap-2', l.ok ? 'text-fg-2' : 'text-btc-soft')}
              >
                <span>{l.ok ? '✓' : '✗'}</span>
                <span>{l.text}</span>
              </motion.li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  )
}
