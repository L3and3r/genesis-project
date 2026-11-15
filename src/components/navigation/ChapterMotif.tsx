import { motion } from 'framer-motion'
import type { ChapterMeta } from '@/data/chapters/chapters'
import { cn } from '@/utils/cn'

interface ChapterMotifProps {
  motif: ChapterMeta['motif']
  /** Vergrendeld: grijs en stil */
  muted?: boolean
  /** Lijnen tekenen zich uit bij hover/in beeld */
  active?: boolean
  className?: string
}

const O = '#F7931A'
const G = '#5c3f1c'
const W = '#d29a58'

/**
 * Eigen, abstracte visualisatie per hoofdstuk (viewBox 240×120).
 * Elk motief verwijst naar het kernidee van het hoofdstuk.
 */
export function ChapterMotif({ motif, muted, active, className }: ChapterMotifProps) {
  const accent = muted ? G : O
  const line = muted ? '#3d2a13' : G
  const soft = muted ? '#3d2a13' : W
  const draw = {
    initial: { pathLength: 0.25, opacity: 0.6 },
    animate: { pathLength: active ? 1 : 0.85, opacity: 1 },
    transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const },
  }

  const content = (() => {
    switch (motif) {
      case 'ledger': // grootboek met één dubbel uitgegeven regel
        return (
          <g>
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i}>
                <line x1={60} x2={180} y1={22 + i * 18} y2={22 + i * 18} stroke={line} />
                <rect x={64} y={14 + i * 18} width={30} height={5} fill={soft} opacity={0.4} />
                <rect x={150} y={14 + i * 18} width={26} height={5} fill={i === 2 || i === 3 ? accent : soft} opacity={i === 2 || i === 3 ? 0.9 : 0.4} />
              </g>
            ))}
            <motion.path d="M184 52 C 205 52, 205 70, 184 70" fill="none" stroke={accent} strokeDasharray="3 3" {...draw} />
            <text x={196} y={64} fill={accent} fontSize={9} fontFamily="JetBrains Mono Variable, monospace">2×</text>
          </g>
        )
      case 'paper': // document met 12 sectieregels
        return (
          <g>
            <rect x={84} y={8} width={72} height={104} fill="#120c05" stroke={line} />
            <line x1={94} x2={146} y1={20} y2={20} stroke={accent} strokeWidth={2} />
            {Array.from({ length: 12 }, (_, i) => (
              <motion.line
                key={i}
                x1={94}
                x2={94 + 20 + ((i * 17) % 32)}
                y1={30 + i * 6.5}
                y2={30 + i * 6.5}
                stroke={i === 3 ? accent : soft}
                strokeOpacity={i === 3 ? 1 : 0.5}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.05 * i, duration: 0.5 }}
              />
            ))}
          </g>
        )
      case 'genesis': // één blok, de eerste schakel
        return (
          <g>
            <motion.rect x={96} y={36} width={48} height={48} fill="none" stroke={accent} strokeWidth={1.5} {...draw} />
            <rect x={104} y={44} width={32} height={32} fill={accent} opacity={muted ? 0.15 : 0.18} />
            <line x1={144} x2={186} y1={60} y2={60} stroke={line} strokeDasharray="2 4" />
            <rect x={186} y={50} width={20} height={20} fill="none" stroke={line} strokeDasharray="2 3" />
            <text x={114} y={64} fill={muted ? G : '#ffd9a3'} fontSize={10} fontFamily="JetBrains Mono Variable, monospace">#0</text>
          </g>
        )
      case 'hash': // rij pogingen, één met voorloopnullen
        return (
          <g fontFamily="JetBrains Mono Variable, monospace" fontSize={9}>
            {['a3f91c07e2', '7c0e4b9a11', 'e81d0f3c6b', '000f2a9c4d', '5b7e0c1f8a'].map((h, i) => (
              <text key={i} x={70} y={26 + i * 18} fill={i === 3 ? accent : soft} opacity={i === 3 ? 1 : 0.45}>
                {h}
                {i === 3 ? '  ✓' : ''}
              </text>
            ))}
            <line x1={62} x2={62} y1={14} y2={108} stroke={line} />
          </g>
        )
      case 'difficulty': // zaagtand: tijd per blok schommelt, wordt teruggezet
        return (
          <g>
            <line x1={24} x2={216} y1={60} y2={60} stroke={line} strokeDasharray="3 4" />
            <motion.path
              d="M24 60 L56 84 L56 60 L88 88 L88 58 L120 36 L120 62 L152 82 L152 60 L184 40 L184 60 L216 60"
              fill="none"
              stroke={accent}
              strokeWidth={1.5}
              {...draw}
            />
            <text x={196} y={54} fill={soft} fontSize={8} fontFamily="JetBrains Mono Variable, monospace">10m</text>
          </g>
        )
      case 'supply': // asymptotische curve naar 21M
        return (
          <g>
            <line x1={30} x2={214} y1={22} y2={22} stroke={line} strokeDasharray="3 4" />
            <text x={186} y={16} fill={soft} fontSize={8} fontFamily="JetBrains Mono Variable, monospace">21M</text>
            <motion.path d="M30 104 C 60 50, 90 34, 130 27 S 200 23, 214 23" fill="none" stroke={accent} strokeWidth={1.5} {...draw} />
            {[66, 102, 138, 174].map((x) => (
              <line key={x} x1={x} x2={x} y1={100} y2={106} stroke={soft} opacity={0.5} />
            ))}
          </g>
        )
      case 'adoption': // groeiend aantal punten
        return (
          <g>
            {Array.from({ length: 28 }, (_, i) => {
              const x = 30 + (i % 14) * 13.5
              const y = 50 + Math.floor(i / 14) * 20 + ((i * 7) % 5)
              const on = i < 18
              return <circle key={i} cx={x} cy={y} r={on ? 2.5 : 1.8} fill={on ? (i % 5 === 0 ? accent : soft) : line} opacity={on ? 0.9 : 0.6} />
            })}
          </g>
        )
      case 'scaling': // vol blok onder druk
        return (
          <g>
            <rect x={90} y={30} width={60} height={60} fill="none" stroke={accent} strokeWidth={1.5} />
            {Array.from({ length: 16 }, (_, i) => (
              <rect key={i} x={95 + (i % 4) * 13.5} y={35 + Math.floor(i / 4) * 13.5} width={10} height={10} fill={soft} opacity={0.35} />
            ))}
            <path d="M64 60 L84 60 M76 52 L84 60 L76 68" stroke={soft} fill="none" />
            <path d="M176 60 L156 60 M164 52 L156 60 L164 68" stroke={soft} fill="none" />
          </g>
        )
      case 'lightning': // kanalen tussen nodes, met betaling
        return (
          <g>
            {[
              [40, 60, 100, 30],
              [100, 30, 160, 70],
              [160, 70, 210, 40],
              [100, 30, 120, 96],
              [120, 96, 160, 70],
            ].map(([x1, y1, x2, y2], i) => (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i < 3 ? accent : line} strokeOpacity={i < 3 ? 0.7 : 1} />
            ))}
            {[
              [40, 60],
              [100, 30],
              [160, 70],
              [210, 40],
              [120, 96],
            ].map(([x, y], i) => (
              <rect key={i} x={x - 4} y={y - 4} width={8} height={8} fill="#120c05" stroke={i === 0 || i === 3 ? accent : soft} />
            ))}
          </g>
        )
      case 'network': // wereldbol-raster
        return (
          <g fill="none">
            <circle cx={120} cy={60} r={48} stroke={line} />
            <ellipse cx={120} cy={60} rx={20} ry={48} stroke={line} />
            <ellipse cx={120} cy={60} rx={40} ry={48} stroke={line} />
            <line x1={72} x2={168} y1={60} y2={60} stroke={line} />
            <ellipse cx={120} cy={60} rx={48} ry={18} stroke={line} />
            {[
              [96, 40],
              [140, 48],
              [110, 78],
              [150, 72],
              [88, 64],
            ].map(([x, y], i) => (
              <rect key={i} x={x - 2.5} y={y - 2.5} width={5} height={5} fill={accent} />
            ))}
            <motion.path d="M96 40 Q 118 30 140 48 Q 150 62 150 72 Q 130 86 110 78 Q 92 72 88 64" stroke={accent} strokeOpacity={0.6} {...draw} />
          </g>
        )
    }
  })()

  return (
    <svg viewBox="0 0 240 120" className={cn('h-full w-full', className)} aria-hidden>
      {content}
    </svg>
  )
}
