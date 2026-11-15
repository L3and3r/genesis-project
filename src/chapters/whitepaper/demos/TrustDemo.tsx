import { useState } from 'react'
import { OriginTag, Panel } from '@/components/ui'
import { cn } from '@/utils/cn'
import type { SectionDemoProps } from './registry'
import { Note, Readout, Step, Verdict } from './parts'

type Party = 'koper' | 'verkoper' | 'tussenpersoon' | 'niemand'

const PARTY_LABEL: Record<Party, string> = {
  koper: 'Koper',
  verkoper: 'Verkoper',
  tussenpersoon: 'Tussenpersoon',
  niemand: 'Niemand extra',
}

interface Case {
  id: string
  title: string
  story: string
  answer: Party
  why: string
}

const CASES: Case[] = [
  {
    id: 'chargeback',
    title: 'Online, omkeerbaar',
    story:
      'Je verkoopt online een download. De koper betaalt met zijn creditcard, downloadt het bestand en vraagt daarna bij de kaartmaatschappij zijn geld terug: "niet ontvangen".',
    answer: 'verkoper',
    why: 'De betaling is omkeerbaar, de download niet. De verkoper is product én geld kwijt. Daarom vraagt hij meer gegevens van klanten en rekent hij fraude mee in zijn prijs.',
  },
  {
    id: 'prepaid',
    title: 'Online, onomkeerbaar',
    story: 'Je koopt iets van een onbekende verkoper en betaalt vooraf met een betaling die niemand kan terugdraaien. De verkoper levert niet.',
    answer: 'koper',
    why: 'Onomkeerbaar beschermt de verkoper, niet de koper. De paper noemt escrow als aanvulling: bescherming die de koper er zelf bovenop kiest.',
  },
  {
    id: 'cash',
    title: 'Contant, aan de toonbank',
    story: 'Je koopt een brood en betaalt contant aan de toonbank.',
    answer: 'niemand',
    why: 'Contant geld werkt zonder tussenpersoon: je ziet het brood, de bakker ziet het geld en de overdracht is meteen definitief. Online bestond zo’n mechanisme niet. Dat wil Bitcoin bouwen.',
  },
]

/** Illustratief kostenmodel voor een tussenpersoon (geen echt tarief): vast bedrag + percentage, in centen. */
const FIXED_CENTS = 30
const PERMILLE = 15 // 1,5%
const feeCents = (amountCents: number) => FIXED_CENTS + Math.round((amountCents * PERMILLE) / 1000)
const AMOUNTS = [10, 50, 100, 250, 500, 1000, 2500, 10000] // centen

const euro = (cents: number) => `€${(cents / 100).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

/** §1 Introduction: wie draagt het risico, en wat kost bemiddeling? */
export function TrustDemo({ onComplete, completed }: SectionDemoProps) {
  const [picks, setPicks] = useState<Record<string, Party | undefined>>({})
  const [amountIdx, setAmountIdx] = useState(2)

  const pick = (c: Case, p: Party) => {
    const next = { ...picks, [c.id]: p }
    setPicks(next)
    if (!completed && CASES.every((x) => next[x.id] === x.answer)) onComplete()
  }

  const amount = AMOUNTS[amountIdx]
  const fee = feeCents(amount)
  const share = Math.round((fee / amount) * 1000) / 10

  return (
    <div className="space-y-4">
      <Panel code="DEMO.01" title="Wie draagt het risico?" active={!completed}>
        <div className="space-y-6">
          {CASES.map((c, i) => {
            const chosen = picks[c.id]
            const right = chosen === c.answer
            return (
              <Step key={c.id} n={i + 1} title={c.title} done={right}>
                <Note>{c.story}</Note>
                <div role="radiogroup" aria-label={`Wie loopt risico: ${c.title}`} className="mt-3 flex flex-wrap gap-1.5">
                  {(Object.keys(PARTY_LABEL) as Party[]).map((p) => (
                    <button
                      key={p}
                      role="radio"
                      aria-checked={chosen === p}
                      onClick={() => pick(c, p)}
                      className={cn(
                        'border px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] transition-colors',
                        chosen === p
                          ? right
                            ? 'border-btc bg-btc text-black'
                            : 'border-fault text-fault'
                          : 'border-line-strong text-fg-2 hover:border-fg-2 hover:text-fg',
                      )}
                    >
                      {PARTY_LABEL[p]}
                    </button>
                  ))}
                </div>
                {chosen && (
                  <Verdict ok={right} className="mt-3">
                    {right ? c.why : 'Nog niet. Vraag je af: wie is iets kwijt als het misgaat, en kan die het terugkrijgen?'}
                  </Verdict>
                )}
              </Step>
            )
          })}
        </div>
      </Panel>

      <Panel code="COST" title="Wat kost bemiddeling?" aside={<OriginTag origin="simulated" />}>
        <Note>
          Een tussenpersoon die geschillen oplost, rekent daarvoor. Hieronder een verzonnen maar gangbaar tarief: €0,30 vast plus 1,5%
          per betaling. Schuif het bedrag omlaag en kijk wat er met kleine betalingen gebeurt.
        </Note>
        <label className="mt-4 block">
          <span className="sr-only">Bedrag van de betaling</span>
          <input
            type="range"
            min={0}
            max={AMOUNTS.length - 1}
            value={amountIdx}
            onChange={(e) => setAmountIdx(Number(e.target.value))}
            aria-valuetext={euro(amount)}
            className="w-full accent-btc"
          />
        </label>
        <div className="mt-3 grid grid-cols-3 gap-3">
          <Readout label="Betaling" value={euro(amount)} />
          <Readout label="Kosten" value={euro(fee)} />
          <Readout label="Aandeel" value={<span className={share >= 10 ? 'text-fault' : undefined}>{share.toLocaleString('nl-NL')}%</span>} />
        </div>
        <div className="mt-3 h-1.5 bg-line" aria-hidden>
          <div className={cn('h-full transition-[width] duration-300', share >= 10 ? 'bg-fault' : 'bg-btc')} style={{ width: `${Math.min(100, share)}%` }} />
        </div>
        <Note className="mt-3">
          {share >= 10
            ? 'Bij kleine bedragen eten de vaste kosten de betaling op. Daarom zijn kleine, losse betalingen via een tussenpersoon onrendabel.'
            : 'Bij grotere bedragen valt het mee, maar de kosten blijven: iemand moet betaald worden om te bemiddelen.'}
        </Note>
      </Panel>
    </div>
  )
}
