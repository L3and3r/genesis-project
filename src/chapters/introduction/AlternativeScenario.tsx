import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button, Eyebrow, Panel } from '@/components/ui'

/** Twee kleine netwerkdiagrammen: centraal (ster) tegenover peer-to-peer (mesh). */
function Topology({ kind }: { kind: 'central' | 'mesh' }) {
  const n = 7
  const r = 62
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2
    return [80 + Math.cos(a) * r, 80 + Math.sin(a) * r] as const
  })
  const edges: Array<[number, number]> = []
  if (kind === 'mesh') {
    for (let i = 0; i < n; i++) {
      edges.push([i, (i + 1) % n], [i, (i + 2) % n])
      if (i % 2 === 0) edges.push([i, (i + 3) % n])
    }
  }
  return (
    <svg viewBox="0 0 160 160" className="h-36 w-36 sm:h-40 sm:w-40" aria-hidden>
      {kind === 'central' &&
        pts.map(([x, y], i) => <line key={i} x1={80} y1={80} x2={x} y2={y} stroke="#5c3f1c" strokeWidth={1} />)}
      {edges.map(([a, b], i) => (
        <motion.line
          key={i}
          x1={pts[a][0]}
          y1={pts[a][1]}
          x2={pts[b][0]}
          y2={pts[b][1]}
          stroke="#F7931A"
          strokeOpacity={0.45}
          strokeWidth={1}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.3 + i * 0.05, duration: 0.6 }}
        />
      ))}
      {kind === 'central' && (
        <g>
          <rect x={68} y={68} width={24} height={24} fill="#171007" stroke="#d29a58" />
          <rect x={72} y={72} width={16} height={16} fill="none" stroke="#5c3f1c" />
        </g>
      )}
      {pts.map(([x, y], i) => (
        <rect
          key={i}
          x={x - 4}
          y={y - 4}
          width={8}
          height={8}
          fill={kind === 'mesh' ? '#F7931A' : '#171007'}
          stroke={kind === 'mesh' ? '#F7931A' : '#a87b48'}
        />
      ))}
    </svg>
  )
}

export function AlternativeScenario() {
  const navigate = useNavigate()
  return (
    <Panel code="C" title="The Alternative" active>
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <Eyebrow tone="btc">De vraag van 2008</Eyebrow>
          <p className="mt-4 text-2xl font-medium leading-snug tracking-[-0.01em] text-fg sm:text-3xl">
            What if money could move directly between people, without requiring a trusted third party?
          </p>
          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-fg-2">
            Dan moet het netwerk zelf kunnen vaststellen wie wat bezit en in welke volgorde betalingen gebeurden —
            zonder dat één partij de baas is over het grootboek. Eerdere ontwerpen zoals DigiCash, b-money en Bit
            Gold kwamen dichtbij, maar leunden op een centrale partij of werden nooit volledig gebouwd.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button onClick={() => navigate('/chapter/01')} icon={<ArrowRight size={14} />}>
              Hoofdstuk 01 · The Whitepaper
            </Button>
            <Button variant="quiet" onClick={() => navigate('/timeline')}>
              Bekijk de tijdlijn
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <figure className="flex flex-col items-center gap-3">
            <Topology kind="central" />
            <figcaption className="text-center">
              <Eyebrow>Centraal</Eyebrow>
              <p className="mt-1 text-xs text-fg-3">Eén grootboek, één beheerder</p>
            </figcaption>
          </figure>
          <figure className="flex flex-col items-center gap-3">
            <Topology kind="mesh" />
            <figcaption className="text-center">
              <Eyebrow tone="btc">Peer-to-peer</Eyebrow>
              <p className="mt-1 text-xs text-fg-3">Iedereen een kopie, niemand de baas</p>
            </figcaption>
          </figure>
        </div>
      </div>
    </Panel>
  )
}
