import { ArrowRight, Settings } from 'lucide-react'
import {
  Button,
  CATEGORY_LABEL,
  CategoryMarker,
  Eyebrow,
  OriginTag,
  Panel,
  StatReadout,
  StatusIndicator,
  type ChapterStatus,
} from '@/components/ui'
import type { EventCategory } from '@/types/data'

const COLORS = [
  { name: 'btc', hex: '#F7931A', role: 'Acties, actief, Bitcoin-data' },
  { name: 'bg', hex: '#0a0703', role: 'Achtergrond' },
  { name: 'bg-2', hex: '#100b05', role: 'Panelen' },
  { name: 'card', hex: '#171007', role: 'Kaarten / blocks' },
  { name: 'line', hex: '#3d2a13', role: 'Lijnen' },
  { name: 'fg', hex: '#ffd9a3', role: 'Primaire tekst (fosfor)' },
  { name: 'fg-2', hex: '#d29a58', role: 'Secundaire tekst' },
  { name: 'fg-3', hex: '#a87b48', role: 'Labels, metadata' },
]

const CATEGORIES: EventCategory[] = ['historical', 'technology', 'economic']
const STATUSES: ChapterStatus[] = ['locked', 'available', 'in-progress', 'completed']

/**
 * Checkpoint stap 4: design system preview.
 * Tijdelijke route, vervalt zodra het introscherm op "/" staat.
 */
export function DesignSystemPage() {
  return (
    <div className="hud-grid min-h-full">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14">
        <header className="mb-12 flex flex-col gap-4 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow tone="btc">Genesis / Design System v0.1</Eyebrow>
            <h1 className="mt-3 text-4xl font-semibold tracking-[-0.01em] sm:text-5xl">
              Mission control,
              <br />
              <span className="text-fg-2">niet een SaaS-dashboard.</span>
            </h1>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-fg-2">
            Haakse panelen met hoekmarkeringen, mono voor alles wat data is, oranje alleen waar iets leeft of
            een actie vraagt.
          </p>
        </header>

        {/* Kleur */}
        <section className="mb-14">
          <Eyebrow>01 · Kleur</Eyebrow>
          <div className="mt-4 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4 lg:grid-cols-7">
            {COLORS.map((c) => (
              <div key={c.name} className="bg-bg p-3">
                <div className="mb-3 h-16 border border-line" style={{ background: c.hex }} />
                <div className="font-mono text-[11px] text-fg">{c.name}</div>
                <div className="font-mono text-[11px] text-fg-3">{c.hex}</div>
                <div className="mt-1 text-[11px] leading-snug text-fg-2">{c.role}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Typografie */}
        <section className="mb-14 grid gap-8 lg:grid-cols-2">
          <div>
            <Eyebrow>02 · JetBrains Mono — alles (terminal)</Eyebrow>
            <p className="mt-4 text-5xl font-semibold uppercase leading-[0.95] tracking-[-0.01em]">
              Bitcoin
              <span className="block text-2xl font-light tracking-[0.32em] text-fg-2">The Genesis Project</span>
            </p>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-fg-2">
              Vóór Bitcoin hing digitaal geld af van een vertrouwde tussenpersoon. Iemand moest het grootboek
              bijhouden en voorkomen dat hetzelfde geld twee keer werd uitgegeven.
            </p>
          </div>
          <div>
            <Eyebrow>03 · JetBrains Mono — data</Eyebrow>
            <div className="mt-4 space-y-2 font-mono text-sm">
              <div className="flex justify-between border-b border-line py-2">
                <span className="text-fg-3">height</span>
                <span className="tnum text-fg">0</span>
              </div>
              <div className="flex justify-between border-b border-line py-2">
                <span className="text-fg-3">timestamp</span>
                <span className="tnum text-fg">2009-01-03 18:15:05 UTC</span>
              </div>
              <div className="flex justify-between border-b border-line py-2">
                <span className="text-fg-3">hash</span>
                <span className="tnum text-btc">000000000019d6…e26f</span>
              </div>
              <div className="flex justify-between border-b border-line py-2">
                <span className="text-fg-3">subsidy</span>
                <span className="tnum text-fg">5 000 000 000 sat</span>
              </div>
            </div>
          </div>
        </section>

        {/* Herkomst */}
        <section className="mb-14">
          <Eyebrow>04 · Herkomst van data — vaste visuele taal</Eyebrow>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <Panel>
              <OriginTag origin="historical" />
              <p className="mt-3 text-sm text-fg-2">
                <span className="text-fg">Historisch.</span> Gecontroleerd feit met bron. Doorgetrokken lijn, wit.
              </p>
            </Panel>
            <Panel simulated>
              <OriginTag origin="simulated" />
              <p className="mt-3 text-sm text-fg-2">
                <span className="text-fg">Simulatie.</span> Door de game gegenereerd. Gestreepte lijn, oranje,
                gearceerde ondergrond.
              </p>
            </Panel>
            <Panel>
              <OriginTag origin="protocol" />
              <p className="mt-3 text-sm text-fg-2">
                <span className="text-fg">Protocolregel.</span> Vaste consensusregel, zoals 210.000 blocks per
                halving.
              </p>
            </Panel>
          </div>
        </section>

        {/* Readouts + panelen */}
        <section className="mb-14 grid gap-4 lg:grid-cols-[1fr_340px]">
          <Panel code="CHN.01" title="Blockchain" active aside={<OriginTag origin="historical" />}>
            <div className="flex items-center gap-0 overflow-x-auto py-4">
              {[
                { h: 0, t: '2009-01-03', tx: 1, hash: '0000…e26f' },
                { h: 1, t: '2009-01-09', tx: 1, hash: '0000…6048' },
                { h: 2, t: '2009-01-09', tx: 1, hash: '0000…ddbd' },
              ].map((b, i) => (
                <div key={b.h} className="flex items-center">
                  {i > 0 && <div className="h-px w-8 bg-line-strong sm:w-12" />}
                  <div className="w-40 shrink-0 border border-line bg-card p-3 font-mono">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-[0.16em] text-fg-3">Block</span>
                      {b.h === 0 && <span className="h-1.5 w-1.5 bg-btc" />}
                    </div>
                    <div className="tnum mt-1 text-xl text-fg">#{b.h}</div>
                    <div className="mt-3 space-y-1 text-[10.5px] text-fg-2">
                      <div className="flex justify-between"><span className="text-fg-3">time</span>{b.t}</div>
                      <div className="flex justify-between"><span className="text-fg-3">tx</span>{b.tx}</div>
                      <div className="flex justify-between"><span className="text-fg-3">hash</span><span className="text-btc">{b.hash}</span></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-fg-3">Statische stijlproef. De geanimeerde versie komt in stap 7.</p>
          </Panel>

          <Panel code="NET.02" title="Network statistics">
            <div className="space-y-5">
              <StatReadout label="Block height" value="2" origin="historical" emphasis meta="9 januari 2009" />
              <StatReadout label="Block reward" value="50" unit="BTC" origin="protocol" />
              <StatReadout label="Active nodes" value="—" origin="simulated" meta="Nog geen simulatie actief" />
            </div>
          </Panel>
        </section>

        {/* Controls */}
        <section className="mb-14 grid gap-8 lg:grid-cols-3">
          <div>
            <Eyebrow>05 · Acties</Eyebrow>
            <div className="mt-4 flex flex-col items-start gap-3">
              <Button size="lg">Start your journey</Button>
              <Button variant="ghost" icon={<ArrowRight size={14} />}>Verder lezen</Button>
              <Button variant="quiet" icon={<Settings size={14} />}>Instellingen</Button>
            </div>
          </div>
          <div>
            <Eyebrow>06 · Tijdlijncategorieën</Eyebrow>
            <ul className="mt-4 space-y-3">
              {CATEGORIES.map((c) => (
                <li key={c} className="flex items-center gap-3 text-sm text-fg-2">
                  <span className="flex w-4 justify-center"><CategoryMarker category={c} /></span>
                  {CATEGORY_LABEL[c]}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Eyebrow>07 · Hoofdstukstatus</Eyebrow>
            <ul className="mt-4 space-y-3">
              {STATUSES.map((s) => (
                <li key={s}><StatusIndicator status={s} /></li>
              ))}
            </ul>
          </div>
        </section>

        <footer className="border-t border-line pt-6 font-mono text-[11px] text-fg-3">
          Checkpoint stap 4 · tijdelijke pagina · wordt vervangen door het introscherm
        </footer>
      </div>
    </div>
  )
}
