import { motion, useReducedMotion } from 'framer-motion'
import { DANGER_SHARE, totalGhs, type State } from '@/game/era1/engine'
import { COLOR, slices, tone } from './slices'
import { HALVING_HEIGHT, START_HEIGHT } from '@/game/era1/history'
import { cn } from '@/utils/cn'
import { dateParts, hashrate, int, pctOf } from './format'

/**
 * De ring: alle rekenkracht van het netwerk, per partij, van groot naar klein met de klok mee vanaf boven.
 * Onderaan staat de helft. Loopt de grootste partij daar voorbij, dan kan die het netwerk overnemen.
 * De dunne buitenring telt af naar blok 210.000 (de halving).
 */
const R = 148
const C = 2 * Math.PI * R
const STROKE = 36
const OUTER = 182
const OC = 2 * Math.PI * OUTER

export function Ring({ s, flash }: { s: State; flash: number }) {
  const reduce = useReducedMotion()
  const list = slices(s)
  const top = list.find((x) => !x.crowd)
  const crossing = (top?.share ?? 0) > 0.5
  const near = (top?.share ?? 0) > DANGER_SHARE
  const progress = Math.min(1, (s.height - START_HEIGHT) / (HALVING_HEIGHT - START_HEIGHT))
  const d = dateParts(s.t)
  const gap = list.length > 1 ? 2.2 : 0

  const arcs = list.map((x, i) => ({
    ...x,
    len: Math.max(0, x.share * C - gap),
    start: list.slice(0, i).reduce((a, y) => a + y.share * C, 0),
  }))

  return (
    <figure className="relative mx-auto aspect-square w-full max-w-[min(54vh,500px)]" aria-label={`Verdeling van de rekenkracht. Grootste partij: ${top?.name ?? 'geen'} met ${pctOf(top?.share ?? 0)}.`}>
      <svg viewBox="0 0 400 400" className="h-full w-full overflow-visible">
        <defs>
          <radialGradient id="ring-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgb(247 147 26 / 0.10)" />
            <stop offset="70%" stopColor="rgb(247 147 26 / 0.02)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="ring-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <circle cx="200" cy="200" r="128" fill="url(#ring-core)" />

        {/* buitenring: weg naar de halving */}
        <circle cx="200" cy="200" r={OUTER} fill="none" stroke="var(--color-line)" strokeWidth="2" />
        <circle
          cx="200"
          cy="200"
          r={OUTER}
          fill="none"
          stroke="var(--color-btc)"
          strokeWidth="2"
          strokeDasharray={`${progress * OC} ${OC}`}
          transform="rotate(-90 200 200)"
          style={{ transition: reduce ? undefined : 'stroke-dasharray 600ms linear' }}
        />
        {/* maandstreepjes op de buitenring: 2016 blokken per stap */}
        {Array.from({ length: Math.floor((HALVING_HEIGHT - START_HEIGHT) / 2016 / 4) }, (_, i) => {
          const a = ((i * 4 * 2016) / (HALVING_HEIGHT - START_HEIGHT)) * 2 * Math.PI - Math.PI / 2
          return <line key={i} x1={200 + Math.cos(a) * (OUTER - 3)} y1={200 + Math.sin(a) * (OUTER - 3)} x2={200 + Math.cos(a) * (OUTER + 3)} y2={200 + Math.sin(a) * (OUTER + 3)} stroke="var(--color-line-strong)" strokeWidth="1" />
        })}

        {/* spoor */}
        <circle cx="200" cy="200" r={R} fill="none" stroke="var(--color-bg-2)" strokeWidth={STROKE} />

        {/* gloed van de grootste partij als die gevaarlijk wordt */}
        {near && arcs[0] && (
          <circle
            cx="200"
            cy="200"
            r={R}
            fill="none"
            stroke={crossing ? 'var(--color-fault)' : '#e0642f'}
            strokeWidth={STROKE}
            strokeDasharray={`${arcs[0].len} ${C}`}
            transform="rotate(-90 200 200)"
            filter="url(#ring-glow)"
            opacity={crossing ? 0.75 : 0.4}
            className={cn(crossing && !reduce && 'animate-[blink_1.4s_steps(2,start)_infinite]')}
          />
        )}

        {/* losse miners: één vlak van heel veel kleine streepjes */}
        {arcs
          .filter((x) => x.crowd)
          .map((x) => (
            <g key={x.id}>
              <mask id="crowd-mask">
                <circle cx="200" cy="200" r={R} fill="none" stroke="white" strokeWidth={STROKE} strokeDasharray={`${x.len} ${C}`} strokeDashoffset={-x.start} transform="rotate(-90 200 200)" />
              </mask>
              <g mask="url(#crowd-mask)">
                <circle cx="200" cy="200" r={R} fill="none" stroke="var(--color-line)" strokeWidth={STROKE} />
                <circle cx="200" cy="200" r={R - 9} fill="none" stroke="var(--color-fg-3)" strokeWidth="9" strokeDasharray="1.2 3.4" opacity="0.8" />
                <circle cx="200" cy="200" r={R + 2} fill="none" stroke="var(--color-fg-3)" strokeWidth="9" strokeDasharray="1.2 4.6" strokeDashoffset="2" opacity="0.55" />
                <circle cx="200" cy="200" r={R + 12} fill="none" stroke="var(--color-fg-3)" strokeWidth="8" strokeDasharray="1.2 3.9" strokeDashoffset="1" opacity="0.7" />
              </g>
            </g>
          ))}

        {arcs.filter((x) => !x.crowd).map((x) => (
          <circle
            key={x.id}
            cx="200"
            cy="200"
            r={R}
            fill="none"
            stroke={COLOR[tone(x)]}
            strokeWidth={x.you ? STROKE + 6 : STROKE}
            strokeDasharray={`${x.len} ${C}`}
            strokeDashoffset={-x.start}
            transform="rotate(-90 200 200)"
            style={{ transition: reduce ? undefined : 'stroke-dasharray 500ms ease-out, stroke-dashoffset 500ms ease-out, stroke 400ms' }}
          />
        ))}

        {/* de helft */}
        <g>
          <line x1="200" y1={200 + R - STROKE / 2 - 10} x2="200" y2={200 + R + STROKE / 2 + 10} stroke={crossing ? 'var(--color-fault)' : 'var(--color-fg)'} strokeWidth="2.5" />
          <text x="200" y={200 + R + STROKE / 2 + 26} textAnchor="middle" className="fill-fg-3 font-mono text-[11px]">
            50%
          </text>
        </g>
      </svg>

      {/* midden: datum en blok */}
      <figcaption className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-[11px] text-fg-3">{d.year}</span>
        <span className="tnum font-mono text-[clamp(1.6rem,5vw,2.6rem)] leading-none text-fg">
          {d.day} {d.month}
        </span>
        <span className="tnum mt-3 font-mono text-[12px] text-fg-2">blok {int(s.height)}</span>
        <span className="tnum font-mono text-[11px] text-fg-3">nog {int(Math.max(0, HALVING_HEIGHT - s.height))} tot de halving</span>
        <BlockPulse flash={flash} />
      </figcaption>
    </figure>
  )
}

/** Kort oplichten in het midden als jij een blok vindt */
function BlockPulse({ flash }: { flash: number }) {
  const reduce = useReducedMotion()
  if (!flash) return null
  return (
    <motion.span
      key={flash}
      initial={{ opacity: 1, y: 0 }}
      animate={{ opacity: 0, y: reduce ? 0 : -18 }}
      transition={{ duration: 1.6 }}
      className="absolute bottom-[34%] font-mono text-[12px] text-btc"
    >
      +50 BTC
    </motion.span>
  )
}

/** Legenda onder of naast de ring */
export function Legend({ s }: { s: State }) {
  const list = slices(s)
  const tot = totalGhs(s)
  return (
    <ul className="grid gap-1 font-mono text-[12px]">
      {list.map((x) => (
        <li key={x.id} className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0" style={{ background: COLOR[tone(x)] }} aria-hidden />
          <span className={cn('min-w-0 flex-1 truncate', x.you ? 'text-btc' : x.share > DANGER_SHARE && !x.crowd ? 'text-fault' : 'text-fg-2')}>
            {x.name}
            {x.you && x.id === 'mine' ? ' (jij)' : ''}
          </span>
          <span className="tnum text-fg">{pctOf(x.share)}</span>
          <span className="tnum hidden w-20 text-right text-fg-3 sm:inline">{hashrate(x.share * tot)}</span>
        </li>
      ))}
    </ul>
  )
}
