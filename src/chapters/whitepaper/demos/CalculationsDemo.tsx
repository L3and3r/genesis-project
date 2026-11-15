import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, OriginTag, Panel } from '@/components/ui'
import { attackerSuccessProbability, confirmationsNeeded } from '@/simulation/governance/attack'
import { cn } from '@/utils/cn'
import type { SectionDemoProps } from './registry'
import { Note, Readout, Step, Verdict } from './parts'

const Z_MAX = 30
const THRESHOLD = 0.001
const FLOOR_EXP = -8 // onderkant van de log-as: 10⁻⁸
const TASK_Q = 0.3
const Q_OPTIONS = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45]

const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }
/** Kans leesbaar: 0,0009137 · 3,2 × 10⁻⁷ */
function fmtP(p: number): string {
  if (p >= 0.9999999) return '1'
  if (p >= 0.0001) return p.toLocaleString('nl-NL', { maximumSignificantDigits: 4 })
  const [m, e] = p.toExponential(1).split('e')
  return `${m.replace('.', ',')} × 10${[...String(Number(e))].map((c) => SUP[c]).join('')}`
}
const pct = (q: number) => `${Math.round(q * 100)}%`

// geometrie van de grafiek: viewBox volgt de echte breedte, zodat tekst overal even groot is
const H = 220
const PAD = { l: 46, r: 8, t: 20, b: 26 }
const yOf = (p: number) => {
  const e = Math.max(FLOOR_EXP, Math.log10(Math.max(p, 1e-300)))
  return PAD.t + ((0 - e) / (0 - FLOOR_EXP)) * (H - PAD.t - PAD.b)
}

function useWidth(fallback: number) {
  const ref = useRef<HTMLElement>(null)
  const [w, setW] = useState(fallback)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setW(Math.max(280, Math.round(el.clientWidth))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

/** §11 Calculations: kans dat een aanvaller met aandeel q een achterstand van z blokken inhaalt. */
export function CalculationsDemo({ onComplete, completed }: SectionDemoProps) {
  const [q, setQ] = useState(0.1)
  const [figRef, W] = useWidth(560)
  const [hover, setHover] = useState<number | null>(null)
  const [guess, setGuess] = useState('')
  const [result, setResult] = useState<boolean | null>(null)

  const data = useMemo(() => Array.from({ length: Z_MAX + 1 }, (_, z) => ({ z, p: attackerSuccessProbability(q, z) })), [q])
  const needed = confirmationsNeeded(q)
  const taskAnswer = confirmationsNeeded(TASK_Q)!
  const bw = (W - PAD.l - PAD.r) / data.length

  const submit = () => {
    const ok = Number(guess) === taskAnswer
    setResult(ok)
    if (ok && !completed) onComplete()
  }

  return (
    <div className="space-y-4">
      <Panel code="DEMO.11" title="Kans dat een aanvaller inhaalt" active={!completed} aside={<OriginTag origin="protocol" />}>
        <Step n={1} title="Kies de rekenkracht van de aanvaller" done={q === TASK_Q}>
          <Note>
            De aanvaller heeft een aandeel q van de rekenkracht. De ontvanger wacht z bevestigingen. De balken tonen de kans P dat de aanvaller
            daarna toch nog inhaalt, berekend met de formule uit de paper. Let op: de verticale as is logaritmisch, elke lijn is tien keer
            kleiner.
          </Note>
          <div role="radiogroup" aria-label="Aandeel aanvaller q" className="mt-3 flex flex-wrap border border-line">
            {Q_OPTIONS.map((o) => (
              <button
                key={o}
                role="radio"
                aria-checked={q === o}
                onClick={() => setQ(o)}
                className={cn('px-2.5 py-1.5 font-mono text-[10.5px]', q === o ? 'bg-btc text-black' : 'text-fg-2 hover:text-fg')}
              >
                {pct(o)}
              </button>
            ))}
          </div>
        </Step>

        {/* grafiek */}
        <figure ref={figRef} className="mt-4">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Kans P per aantal bevestigingen bij q = ${pct(q)}`} onMouseLeave={() => setHover(null)}>
            {/* rasterlijnen per macht van tien */}
            {Array.from({ length: -FLOOR_EXP + 1 }, (_, i) => -i).map((e) => (
              <g key={e}>
                <line x1={PAD.l} x2={W - PAD.r} y1={yOf(10 ** e)} y2={yOf(10 ** e)} className="stroke-line" strokeWidth={1} />
                {e % 2 === 0 && (
                  <text x={PAD.l - 6} y={yOf(10 ** e) + 3} textAnchor="end" className="fill-fg-3 font-mono text-[10.5px]">
                    {e === 0 ? '1' : `10${[...String(e)].map((c) => SUP[c]).join('')}`}
                  </text>
                )}
              </g>
            ))}
            {/* drempel 0,1% */}
            <line x1={PAD.l} x2={W - PAD.r} y1={yOf(THRESHOLD)} y2={yOf(THRESHOLD)} className="stroke-fg" strokeWidth={1} strokeDasharray="4 3" />
            <text x={W - PAD.r} y={yOf(THRESHOLD) - 5} textAnchor="end" className="fill-fg font-mono text-[10.5px]">
              0,1%
            </text>
            {data.map(({ z, p }) => {
              const x = PAD.l + z * bw
              const y = yOf(p)
              const below = p < THRESHOLD
              return (
                <g key={z} onMouseEnter={() => setHover(z)} onClick={() => setHover(z)}>
                  {/* trefvlak groter dan de balk */}
                  <rect x={x} y={PAD.t} width={bw} height={H - PAD.t - PAD.b} fill="transparent" />
                  <rect
                    x={x + 1}
                    y={y}
                    width={Math.max(1, bw - 2)}
                    height={Math.max(1, H - PAD.b - y)}
                    className={cn(below ? 'fill-btc' : 'fill-line-strong', hover === z && 'opacity-70')}
                  />
                  {z % 5 === 0 && (
                    <text x={x + bw / 2} y={H - 8} textAnchor="middle" className="fill-fg-3 font-mono text-[10.5px]">
                      {z}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
          <figcaption className="mt-1 flex flex-wrap justify-between gap-2 font-mono text-[10.5px] text-fg-3">
            <span>horizontaal: bevestigingen z · verticaal: kans P (log)</span>
            <span>
              <span className="mr-1 inline-block h-2 w-2 bg-btc align-middle" /> onder 0,1%
            </span>
          </figcaption>
        </figure>

        <div className="mt-3 grid grid-cols-3 gap-3" aria-live="polite">
          <Readout label={hover !== null ? `P bij z = ${hover}` : 'P bij z'} value={hover !== null ? fmtP(data[hover].p) : '—'} />
          <Readout label={`Nodig voor < 0,1%`} value={q === TASK_Q && !result ? '?' : needed === null ? '—' : `z = ${needed}`} />
          <Readout label="Bij 50% of meer" value="P = 1" />
        </div>
      </Panel>

      <Panel code="TASK" title="Opdracht" active={!completed}>
        <Step n={2} title={`Hoeveel bevestigingen bij q = ${pct(TASK_Q)}?`} done={result === true}>
          <Note>Kies {pct(TASK_Q)} hierboven en zoek de eerste balk onder de stippellijn. Wijs een balk aan (of tik erop) voor de precieze waarde.</Note>
          <form
            className="mt-3 flex flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
          >
            <label className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-fg-2">z =</span>
              <input
                value={guess}
                onChange={(e) => {
                  setGuess(e.target.value.replace(/\D/g, ''))
                  setResult(null)
                }}
                inputMode="numeric"
                aria-label="Aantal bevestigingen"
                className="tnum w-20 border border-line bg-bg px-2 py-1.5 font-mono text-[14px] text-fg outline-none focus:border-btc"
              />
            </label>
            <Button type="submit" disabled={guess === ''}>
              Controleer
            </Button>
          </form>
          {result !== null && (
            <Verdict ok={result} className="mt-3">
              {result
                ? `Klopt: ${taskAnswer} bevestigingen, precies wat de tabel in de paper geeft. Bij 10% rekenkracht waren er maar ${confirmationsNeeded(0.1)} nodig.`
                : Number(guess) < taskAnswer
                  ? `Te weinig: bij z = ${guess} is de kans nog ${fmtP(attackerSuccessProbability(TASK_Q, Number(guess)))}.`
                  : `Dat is veilig, maar het kan met minder: bij z = ${Number(guess) - 1} is de kans al ${fmtP(attackerSuccessProbability(TASK_Q, Number(guess) - 1))}.`}
            </Verdict>
          )}
        </Step>
      </Panel>

      <Panel code="TABLE" title="Controle tegen de paper" aside={<OriginTag origin="protocol" />}>
        <Note>Dezelfde formule als de C-code in §11 levert de tabellen uit de paper op. Hieronder q = 10%.</Note>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[280px] font-mono text-[12px]">
            <caption className="sr-only">Kans P bij q = 0,1 voor z = 0 tot 10</caption>
            <thead>
              <tr className="text-left text-fg-3">
                <th className="py-1 pr-4 font-normal">z</th>
                <th className="py-1 font-normal">P (berekend)</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 11 }, (_, z) => (
                <tr key={z} className="border-t border-line">
                  <td className="py-1 pr-4 text-fg-2">{z}</td>
                  <td className="tnum py-1 text-fg">{attackerSuccessProbability(0.1, z).toFixed(7).replace('.', ',')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
