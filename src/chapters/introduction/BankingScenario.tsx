import { AnimatePresence, motion } from 'framer-motion'
import { Check, Landmark, RotateCcw, User } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button, Eyebrow, Panel } from '@/components/ui'
import { cn } from '@/utils/cn'
import { formatEUR } from '@/utils/format'
import { ActorNode } from './ActorNode'

/** 0 = klaar om te starten … 4 = Bob heeft het geld */
type Step = 0 | 1 | 2 | 3 | 4

const DUTIES = [
  'Ontvangt de betaalopdracht van Alice',
  'Controleert of Alice genoeg saldo heeft',
  'Past het grootboek aan: Alice −€100, Bob +€100',
  'Laat Bob weten dat het geld er is',
]

// x-positie van het geldbewijs per stap (percentage van de breedte)
const TOKEN_X: Record<Step, number> = { 0: 14, 1: 50, 2: 50, 3: 50, 4: 86 }

export function BankingScenario({ onDone }: { onDone?: () => void }) {
  const [step, setStep] = useState<Step>(0)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const run = () => {
    timers.current.forEach(clearTimeout)
    setStep(1)
    ;([2, 3, 4] as Step[]).forEach((s, i) => {
      timers.current.push(window.setTimeout(() => setStep(s), 1100 * (i + 1)))
    })
    timers.current.push(window.setTimeout(() => onDone?.(), 1100 * 3 + 400))
  }

  const reset = () => {
    timers.current.forEach(clearTimeout)
    setStep(0)
  }

  const alice = step >= 3 ? 0 : 100
  const bob = step >= 3 ? 100 : 0

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <Panel code="A" title="Traditional Banking" active={step > 0}>
        <p className="max-w-xl text-sm leading-relaxed text-fg-2">
          Alice wil €100 naar Bob sturen. Ze geeft geen briefje door: ze vraagt haar bank om de administratie aan te
          passen.
        </p>

        {/* diagram */}
        <div className="relative mx-auto mt-10 h-44 max-w-xl sm:h-48">
          <div className="absolute left-[14%] right-[14%] top-[24px] h-px bg-line-strong sm:top-[28px]" />
          <ActorNode
            className="absolute left-[14%] top-0 -translate-x-1/2"
            name="Alice"
            role="betaler"
            value={formatEUR(alice)}
            icon={<User size={20} />}
            active={step === 1}
          />
          <ActorNode
            className="absolute left-1/2 top-[-8px] -translate-x-1/2 sm:top-[-12px]"
            name="Bank"
            role="tussenpersoon"
            icon={<Landmark size={24} />}
            authority
            active={step === 2 || step === 3}
          />
          <ActorNode
            className="absolute left-[86%] top-0 -translate-x-1/2"
            name="Bob"
            role="ontvanger"
            value={formatEUR(bob)}
            icon={<User size={20} />}
            active={step === 4}
          />
          <AnimatePresence>
            {step > 0 && (
              <motion.div
                key="token"
                className="absolute top-[14px] -translate-x-1/2 border border-btc bg-bg px-1.5 py-0.5 font-mono text-[10px] text-btc sm:top-[18px]"
                initial={{ left: '14%', opacity: 0 }}
                animate={{ left: `${TOKEN_X[step]}%`, opacity: step === 4 ? 0 : 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], opacity: { delay: step === 4 ? 0.7 : 0 } }}
              >
                €100
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          {step === 0 ? (
            <Button onClick={run}>Stuur €100 naar Bob</Button>
          ) : (
            <Button variant="ghost" onClick={reset} icon={<RotateCcw size={13} />} disabled={step < 4}>
              Opnieuw
            </Button>
          )}
        </div>

        <AnimatePresence>
          {step === 4 && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 border-l border-btc pl-4 text-[15px] leading-relaxed text-fg"
            >
              Het werkt — zolang je de bank vertrouwt.{' '}
              <span className="text-fg-2">
                Dezelfde partij die de betaling uitvoert, kan haar ook weigeren, vertragen, terugdraaien of je rekening
                bevriezen. En ze ziet elke betaling die je doet.
              </span>
            </motion.p>
          )}
        </AnimatePresence>
      </Panel>

      {/* wat de bank doet + grootboek */}
      <div className="flex flex-col gap-4">
        <Panel code="ROL" title="Wat de bank hier doet">
          <ol className="space-y-3">
            {DUTIES.map((d, i) => {
              const done = step >= i + 1
              const current = step === i + 1
              return (
                <li key={d} className={cn('flex gap-3 text-sm transition-colors', done ? 'text-fg' : 'text-fg-3')}>
                  <span
                    className={cn(
                      'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border font-mono text-[9px]',
                      current ? 'border-btc text-btc' : done ? 'border-fg-2 text-fg-2' : 'border-line-strong',
                    )}
                  >
                    {done && !current ? <Check size={10} /> : i + 1}
                  </span>
                  {d}
                </li>
              )
            })}
          </ol>
        </Panel>
        <Panel code="LDG" title="Grootboek van de bank">
          <table className="w-full font-mono text-[12px]">
            <thead>
              <tr className="text-left text-fg-3">
                <th className="pb-2 font-normal">Rekening</th>
                <th className="pb-2 text-right font-normal">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Alice', alice],
                ['Bob', bob],
              ].map(([n, v]) => (
                <tr key={n} className="border-t border-line">
                  <td className="py-2 text-fg-2">{n}</td>
                  <td className={cn('tnum py-2 text-right transition-colors', step === 3 ? 'text-btc' : 'text-fg')}>
                    {formatEUR(v as number)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Eyebrow className="mt-3 block">Alleen de bank kan dit wijzigen</Eyebrow>
        </Panel>
      </div>
    </div>
  )
}
