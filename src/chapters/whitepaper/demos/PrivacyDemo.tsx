import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Button, OriginTag, Panel } from '@/components/ui'
import { cn } from '@/utils/cn'
import type { SectionDemoProps } from './registry'
import { Note, Step, Verdict } from './parts'

/* ── de twee privacymodellen uit de paper ── */
function Model({ title, items, wall }: { title: string; items: string[]; wall: number }) {
  return (
    <div className="min-w-0">
      <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-2">{title}</div>
      <div className="mt-2 flex flex-wrap items-center gap-1 font-mono text-[11px]">
        {items.map((it, i) => (
          <span key={it} className="flex items-center gap-1">
            {i === wall && <span className="mx-1 h-6 w-[3px] bg-btc" aria-label="scheiding: hier stopt de informatie" />}
            <span className={cn('border px-2 py-1', i >= wall ? 'border-line text-fg-3' : 'border-line-strong text-fg')}>{it}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

/* ── puzzel: common input ownership ── */
interface PTx {
  id: string
  inputs: string[]
  outputs: string[]
}
// Alleen 1q7k is bekend als adres van Alice; de rest moet de speler afleiden.
const KNOWN = '1q7k'
const TXS: PTx[] = [
  { id: 'tx 1', inputs: ['1q7k', '3fz2'], outputs: ['9wre', '5dnc'] },
  { id: 'tx 2', inputs: ['3fz2', '8hmu'], outputs: ['2kx0'] },
  { id: 'tx 3', inputs: ['6tbp'], outputs: ['4yvq'] },
  { id: 'tx 4', inputs: ['7ga1', '0cj5'], outputs: ['1q7k'] },
]
const ALL = Array.from(new Set(TXS.flatMap((t) => [...t.inputs, ...t.outputs])))

/** Wat volgt uit "inputs in één transactie hebben één eigenaar", vanaf het bekende adres. */
function linkedTo(start: string): Set<string> {
  const set = new Set([start])
  let grew = true
  while (grew) {
    grew = false
    for (const t of TXS)
      if (t.inputs.some((a) => set.has(a)))
        for (const a of t.inputs)
          if (!set.has(a)) {
            set.add(a)
            grew = true
          }
  }
  return set
}
const ANSWER = linkedTo(KNOWN)

function Addr({ a, picked, wrong, onToggle }: { a: string; picked: boolean; wrong: boolean; onToggle: (a: string) => void }) {
  return (
    <button
      onClick={() => onToggle(a)}
      aria-pressed={picked}
      aria-label={`Adres ${a}${a === KNOWN ? ' (bekend: Alice)' : ''}`}
      className={cn(
        'border px-2 py-1 font-mono text-[12px] transition-colors',
        a === KNOWN ? 'cursor-default border-btc bg-btc text-black' : picked ? 'border-btc bg-btc/10 text-fg' : 'border-line text-fg-2 hover:border-fg-2',
        wrong && 'border-fault text-fault',
      )}
    >
      {a}
    </button>
  )
}

/** §10 Privacy: openbare transacties, anonieme sleutels, en waar dat lekt. */
export function PrivacyDemo({ onComplete, completed }: SectionDemoProps) {
  const [picked, setPicked] = useState<Set<string>>(new Set([KNOWN]))
  const [checked, setChecked] = useState(false)

  const toggle = (a: string) => {
    if (a === KNOWN) return
    setChecked(false)
    const next = new Set(picked)
    if (next.has(a)) next.delete(a)
    else next.add(a)
    setPicked(next)
  }
  const missing = [...ANSWER].filter((a) => !picked.has(a))
  const wrong = [...picked].filter((a) => !ANSWER.has(a))
  const correct = missing.length === 0 && wrong.length === 0

  const check = () => {
    setChecked(true)
    if (correct && !completed) onComplete()
  }

  return (
    <div className="space-y-4">
      <Panel code="DEMO.10" title="Twee privacymodellen" aside={<OriginTag origin="protocol" />}>
        <div className="space-y-4">
          <Model title="Traditioneel" items={['Identiteit', 'Transactie', 'Bank', 'Tegenpartij', 'Publiek']} wall={4} />
          <Model title="Bitcoin" items={['Identiteit', 'Transactie', 'Publiek']} wall={1} />
          <Note>
            Een bank houdt alles binnenshuis; het publiek ziet niets. Bij Bitcoin is elke transactie openbaar, maar de lijn ligt tussen jou en
            je sleutels: het publiek ziet bedragen en adressen, geen namen.
          </Note>
        </div>
      </Panel>

      <Panel code="DEMO.10B" title="Waar het lekt" active={!completed} aside={<OriginTag origin="simulated" />}>
        <Step n={1} title="Welke adressen zijn van Alice?" done={checked && correct}>
          <Note>
            Iemand weet dat adres <b className="font-mono text-fg">{KNOWN}</b> van Alice is. Verder zie je alleen deze vier openbare transacties.
            Vuistregel: wie meerdere inputs in één transactie ondertekent, heeft waarschijnlijk alle bijbehorende sleutels. Klik de adressen
            aan die je zo aan Alice kunt koppelen.
          </Note>
        </Step>

        <ul className="mt-4 space-y-2">
          {TXS.map((t) => (
            <li key={t.id} className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 border border-line p-2">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-3">{t.id}</span>
              <div className="flex flex-wrap gap-1">
                {t.inputs.map((a) => (
                  <Addr key={a} a={a} picked={picked.has(a)} wrong={checked && wrong.includes(a)} onToggle={toggle} />
                ))}
              </div>
              <span className="text-fg-3" aria-hidden>
                →
              </span>
              <div className="flex flex-wrap gap-1">
                {t.outputs.map((a) => (
                  <Addr key={a} a={a} picked={picked.has(a)} wrong={checked && wrong.includes(a)} onToggle={toggle} />
                ))}
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-2 font-mono text-[10.5px] text-fg-3">links inputs · rechts outputs · {ALL.length} adressen</div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={check}>Controleer</Button>
          <Button
            variant="quiet"
            onClick={() => {
              setPicked(new Set([KNOWN]))
              setChecked(false)
            }}
            icon={<RotateCcw size={12} />}
          >
            Wis
          </Button>
        </div>

        {checked && (
          <div className="mt-4 space-y-2" aria-live="polite">
            {correct ? (
              <>
                <Verdict ok>
                  Klopt: {[...ANSWER].join(', ')}. Tx 1 koppelt 3fz2 aan 1q7k; tx 2 koppelt daarna 8hmu aan 3fz2. Eén bekend adres verraadt er
                  zo drie.
                </Verdict>
                <Note>
                  De outputs zijn níet zeker te koppelen: 5dnc kan wisselgeld van Alice zijn, maar ook een betaling. En 7ga1 en 0cj5 in tx 4
                  zijn van degene die Alice betaalde, niet van Alice. Daarom raadt de paper een nieuw sleutelpaar per transactie aan. Volledig
                  afschermen lukt niet zolang je inputs samenvoegt, zoals in §9.
                </Note>
              </>
            ) : (
              <Verdict ok={false}>
                {missing.length > 0 && `Je mist ${missing.length} adres${missing.length === 1 ? '' : 'sen'}. `}
                {wrong.length > 0 &&
                  `${wrong.join(', ')} ${wrong.length === 1 ? 'is' : 'zijn'} niet zeker te koppelen: alleen samen uitgegeven inputs verraden één eigenaar.`}
              </Verdict>
            )}
          </div>
        )}
      </Panel>
    </div>
  )
}
