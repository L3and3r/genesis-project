import { motion } from 'framer-motion'
import { ArrowRight, Check, Rocket } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, OriginTag, Panel } from '@/components/ui'
import { useGameStore } from '@/store/gameStore'
import { usePlayerStore } from '@/store/playerStore'
import { cn } from '@/utils/cn'
import type { SectionDemoProps } from './registry'
import { Note } from './parts'

const BLOCKS = [
  'Bewijs in plaats van vertrouwen',
  'Een munt is een keten van handtekeningen',
  'Een hashketen legt de volgorde vast',
  'Proof-of-work maakt herschrijven duur',
  'Nodes volgen de keten met het meeste werk',
  'Eerlijk meedoen loont',
  'Oude data kan weg, het bewijs blijft',
  'Controleren met alleen headers',
  'Inputs samenvoegen, outputs splitsen',
  'Openbare transacties, anonieme sleutels',
  'Een aanval wordt exponentieel kansloos',
]

const PRINCIPLES: { title: string; text: string; source: string }[] = [
  { title: 'Geen centrale autoriteit', text: 'Niemand beslist welke betaling geldig is; de regels en het werk doen dat.', source: '§1, §5' },
  { title: 'Geen centrale administratie', text: 'Iedere node houdt zelf de hele geschiedenis bij en controleert die.', source: '§5' },
  { title: 'Geen toestemming nodig', text: 'Nodes hoeven zich niet te identificeren en kunnen komen en gaan wanneer ze willen.', source: '§12' },
  { title: 'Verifieerbare regels', text: 'Handtekeningen, hashes en proof-of-work kan iedereen zelf narekenen.', source: '§2–§4' },
  { title: 'Open source', text: 'De software komt openbaar beschikbaar; iedereen kan lezen wat de regels zijn.', source: 'software, jan. 2009' },
  {
    title: 'Voorspelbare uitgifte',
    text: 'De paper noemt alleen een "vooraf bepaald aantal" munten. De software legt het vast: 50 BTC per blok, halvering elke 210.000 blokken, samen bijna 21 miljoen.',
    source: '§6 + software',
  },
]

const DECISION_ID = '01.launch-network'
const CONSEQUENCES = [
  'Hoofdstuk 02 · The Genesis Block is ontgrendeld (de inhoud volgt in een volgende sprint)',
  'Control Room: blokdetails (header, merkle root, nonce) zijn zichtbaar',
]

/** §12 Conclusion: de bouwstenen, de filosofie en het besluit om het netwerk te lanceren. */
export function ConclusionDemo({ onComplete, completed }: SectionDemoProps) {
  const decision = usePlayerStore((s) => s.decisions.find((d) => d.id === DECISION_ID))
  const recordDecision = usePlayerStore((s) => s.recordDecision)
  const completeChapter = useGameStore((s) => s.completeChapter)
  const launched = Boolean(decision)

  const launch = () => {
    recordDecision({
      id: DECISION_ID,
      chapterId: '01',
      decisionType: 'launch-network',
      selectedOption: 'launch',
      consequences: CONSEQUENCES,
    })
    if (!completed) onComplete()
    completeChapter('01')
  }

  return (
    <div className="space-y-4">
      <Panel code="DEMO.12" title="Wat je hebt gebouwd">
        <ol className="grid gap-1.5 sm:grid-cols-2">
          {BLOCKS.map((b, i) => (
            <li key={b} className="flex items-center gap-2 border border-line px-2.5 py-2 text-[13px] text-fg-2">
              <span className="w-6 shrink-0 font-mono text-[10.5px] text-btc">§{i + 1}</span>
              {b}
            </li>
          ))}
        </ol>
      </Panel>

      <Panel code="IDEA" title="De filosofie" aside={<OriginTag origin="historical" />}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {PRINCIPLES.map((p) => (
            <li key={p.title} className="min-w-0 border-l-2 border-btc/60 pl-3">
              <div className="text-[14px] font-medium text-fg">{p.title}</div>
              <p className="mt-1 text-[13px] leading-snug text-fg-2">{p.text}</p>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">{p.source}</div>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel code="LAUNCH" title="Het besluit" active={!launched}>
        {!launched ? (
          <div>
            <Note>
              Op 31 oktober 2008 stuurde Satoshi de paper naar een mailinglijst over cryptografie. De reacties waren sceptisch. Een idee op
              papier bewijst niets; alleen een draaiend netwerk kan laten zien dat het werkt. Begin januari 2009 nam hij het besluit.
            </Note>
            <div className="mt-5">
              <Button size="lg" onClick={launch} icon={<Rocket size={15} />}>
                Launch the network
              </Button>
            </div>
            <Note className="mt-3 text-fg-3">Dit legt je besluit vast en rondt hoofdstuk 01 af.</Note>
          </div>
        ) : (
          <div aria-live="polite">
            <ol className="space-y-2 font-mono text-[12.5px]">
              {['software gestart', 'genesis block · 3 januari 2009', 'netwerk live'].map((line, i) => (
                <motion.li
                  key={line}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 + i * 0.35, duration: 0.3 }}
                  className="flex items-center gap-2 text-fg"
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center bg-btc text-black">
                    <Check size={11} strokeWidth={3} />
                  </span>
                  {line}
                </motion.li>
              ))}
            </ol>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4, duration: 0.4 }} className="mt-5 border-t border-line pt-4">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-btc">Gevolgen van je besluit</div>
              <ul className="mt-2 space-y-1 text-[13.5px] text-fg-2">
                {decision!.consequences.map((c) => (
                  <li key={c}>· {c}</li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to="/chapter/02"
                  className={cn(
                    'inline-flex h-10 items-center gap-2 border border-btc px-5 font-mono text-[11.5px] uppercase tracking-[0.18em] text-btc hover:bg-btc hover:text-black',
                  )}
                >
                  Naar hoofdstuk 02 <ArrowRight size={13} />
                </Link>
                <Link
                  to="/control-room"
                  className="inline-flex h-10 items-center gap-2 border border-line-strong px-5 font-mono text-[11.5px] uppercase tracking-[0.18em] text-fg-2 hover:text-fg"
                >
                  Control Room
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </Panel>
    </div>
  )
}
