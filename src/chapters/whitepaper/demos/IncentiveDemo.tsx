import { useState } from 'react'
import { OriginTag, Panel } from '@/components/ui'
import { incentiveComparison } from '@/simulation/governance/attack'
import { SATS_PER_BTC } from '@/utils/btcAmount'
import { cn } from '@/utils/cn'
import { formatInt } from '@/utils/format'
import type { SectionDemoProps } from './registry'
import { Note, Readout, Step, Verdict } from './parts'

const REWARD = 50 * SATS_PER_BTC // subsidy in 2009
const BLOCKS = 144 // ±1 dag
const STAKES = [100, 1_000, 10_000] // BTC
const TARGET_SHARE = 30

const btc = (sats: number) => `${formatInt(Math.round(sats / SATS_PER_BTC))} BTC`
const pct = (p: number) => (p >= 0.9995 ? '100%' : p < 0.0001 ? '< 0,01%' : `${(p * 100).toLocaleString('nl-NL', { maximumFractionDigits: 2 })}%`)

/** §6 Incentive: verwachte opbrengst van eerlijk minen tegenover een dubbele-uitgave-aanval. */
export function IncentiveDemo({ onComplete, completed }: SectionDemoProps) {
  const [share, setShare] = useState(20)
  const [z, setZ] = useState(6)
  const [stake, setStake] = useState(1_000)
  const [answer, setAnswer] = useState<'honest' | 'attack' | null>(null)

  const r = incentiveComparison({ share: share / 100, blocks: BLOCKS, rewardSats: REWARD, stakeSats: stake * SATS_PER_BTC, confirmations: z })
  const max = Math.max(r.honest, r.attack, 1)
  const atTarget = share === TARGET_SHARE
  const correct = answer !== null && (answer === 'honest') === r.honestWins

  const pick = (a: 'honest' | 'attack') => {
    setAnswer(a)
    if (!completed && atTarget && (a === 'honest') === r.honestWins) onComplete()
  }
  const change = (f: () => void) => {
    f()
    setAnswer(null)
  }

  return (
    <Panel code="DEMO.06" title="Eerlijk minen of aanvallen?" active={!completed} aside={<OriginTag origin="simulated" />}>
      <div className="space-y-6">
        <Step n={1} title="Stel de miner in" done={atTarget}>
          <Note>
            Een miner kan zijn rekenkracht een dag lang ({BLOCKS} blokken, beloning {btc(REWARD)} per blok) eerlijk inzetten. Of hij betaalt een
            winkel, wacht tot die genoeg bevestigingen ziet, en probeert dan in het geheim een langere keten te bouwen waarin hij het geld
            terugkrijgt. Zet zijn aandeel op {TARGET_SHARE}%.
          </Note>
          <div className="mt-4 space-y-4">
            <label className="block">
              <div className="flex justify-between font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">
                <span>Aandeel rekenkracht</span>
                <span className={cn(atTarget ? 'text-btc' : 'text-fg')}>{share}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={60}
                step={5}
                value={share}
                onChange={(e) => change(() => setShare(Number(e.target.value)))}
                aria-label="Aandeel rekenkracht"
                className="mt-2 w-full accent-btc"
              />
            </label>
            <label className="block">
              <div className="flex justify-between font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">
                <span>Bevestigingen die de winkel afwacht</span>
                <span className="text-fg">{z}</span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                value={z}
                onChange={(e) => change(() => setZ(Number(e.target.value)))}
                aria-label="Bevestigingen"
                className="mt-2 w-full accent-btc"
              />
            </label>
            <div>
              <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">Buit bij een geslaagde aanval</div>
              <div role="radiogroup" aria-label="Buit" className="mt-2 inline-flex border border-line">
                {STAKES.map((s) => (
                  <button
                    key={s}
                    role="radio"
                    aria-checked={stake === s}
                    onClick={() => change(() => setStake(s))}
                    className={cn('px-3 py-1.5 font-mono text-[10.5px] tracking-[0.08em]', stake === s ? 'bg-btc text-black' : 'text-fg-2 hover:text-fg')}
                  >
                    {formatInt(s)} BTC
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Step>

        <Step n={2} title="Vergelijk de verwachte opbrengst" done={atTarget && correct}>
          <div className="space-y-3">
            {[
              { label: 'Eerlijk minen', value: r.honest, sub: `${share}% × ${BLOCKS} × 50 BTC` },
              { label: 'Aanvallen', value: r.attack, sub: `kans van slagen ${pct(r.pSuccess)} × (buit + eigen blokken)` },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[13px] text-fg">{row.label}</span>
                  <span className="tnum font-mono text-[14px] text-fg">{btc(row.value)}</span>
                </div>
                <div className="mt-1 h-2 bg-line" aria-hidden>
                  <div className="h-full bg-btc transition-[width] duration-300" style={{ width: `${(row.value / max) * 100}%` }} />
                </div>
                <div className="mt-1 font-mono text-[10.5px] text-fg-3">{row.sub}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Readout label="Kans aanval slaagt (§11)" value={pct(r.pSuccess)} />
            <Readout label="Mislukt? Dan kwijt" value={btc(Math.round((share / 100) * BLOCKS * REWARD))} />
          </div>

          <div className="mt-4">
            <div className="text-[13.5px] text-fg">Wat levert met deze instellingen meer op?</div>
            <div role="radiogroup" aria-label="Wat levert meer op" className="mt-2 flex flex-wrap gap-1.5">
              {(
                [
                  ['honest', 'Eerlijk minen'],
                  ['attack', 'Aanvallen'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  role="radio"
                  aria-checked={answer === id}
                  onClick={() => pick(id)}
                  className={cn(
                    'border px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em]',
                    answer === id ? (correct ? 'border-btc bg-btc text-black' : 'border-fault text-fault') : 'border-line-strong text-fg-2 hover:text-fg',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            {answer && (
              <Verdict ok={correct} className="mt-3">
                {!correct
                  ? 'Kijk nog eens naar de twee balken.'
                  : r.honestWins
                    ? `Eerlijk minen levert verwacht ${btc(r.honest - r.attack)} meer op. De aanval slaagt zelden, en als hij mislukt, zijn ook de eigen blokken waardeloos.`
                    : 'In dit rekenmodel loont de aanval. Kijk ook naar de kanttekening hieronder.'}
                {correct && !atTarget && ` Zet het aandeel nog op ${TARGET_SHARE}% voor de opdracht.`}
              </Verdict>
            )}
          </div>
        </Step>

        <Note className="border-t border-line pt-4 text-fg-3">
          Rekenmodel, geen voorspelling: verwachte waarden, vaste beloning, geen fees of stroomkosten. Boven 50% slaagt een aanval altijd en
          zegt het model “aanvallen”. Satoshi’s argument gaat dan verder: wie zo veel rekenkracht bezit, ondermijnt met een aanval het
          vertrouwen in het systeem, en daarmee de waarde van zijn eigen munten en apparatuur. Dat zit niet in deze sommen.
        </Note>
      </div>
    </Panel>
  )
}
