import { motion } from 'framer-motion'
import { Landmark, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ChapterMotif } from '@/components/navigation/ChapterMotif'
import { CHAPTERS } from '@/data/chapters/chapters'
import { WHITEPAPER_SECTIONS } from '@/data/chapters/introductions'
import { useMotionAllowed } from '@/hooks/useMotionAllowed'
import { cn } from '@/utils/cn'

/** 00: alle betalingen lopen via één centrale partij. */
function TrustHub() {
  const motionAllowed = useMotionAllowed()
  const n = 6
  const R = 120
  const people = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2
    return { x: 160 + Math.cos(a) * R, y: 160 + Math.sin(a) * R }
  })
  const [pair, setPair] = useState<[number, number]>([0, 3])
  useEffect(() => {
    if (!motionAllowed) return
    const id = window.setInterval(() => {
      const a = Math.floor(Math.random() * n)
      let b = Math.floor(Math.random() * n)
      if (b === a) b = (a + 2) % n
      setPair([a, b])
    }, 2200)
    return () => clearInterval(id)
  }, [motionAllowed])
  const [from, to] = pair

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px]">
      <svg viewBox="0 0 320 320" className="absolute inset-0 h-full w-full" aria-hidden>
        {people.map((p, i) => (
          <line
            key={i}
            x1={160}
            y1={160}
            x2={p.x}
            y2={p.y}
            stroke={i === from || i === to ? '#F7931A' : '#2c2c2c'}
            strokeOpacity={i === from || i === to ? 0.7 : 1}
          />
        ))}
        <circle cx={160} cy={160} r={R} fill="none" stroke="#1f1f1f" strokeDasharray="2 6" />
        {motionAllowed && (
          <motion.rect
            key={`${from}-${to}`}
            width={10}
            height={10}
            fill="#F7931A"
            initial={{ x: people[from].x - 5, y: people[from].y - 5 }}
            animate={{
              x: [people[from].x - 5, 155, 155, people[to].x - 5],
              y: [people[from].y - 5, 155, 155, people[to].y - 5],
            }}
            transition={{ duration: 1.8, times: [0, 0.4, 0.6, 1], ease: 'easeInOut' }}
          />
        )}
      </svg>
      <div className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-line-strong bg-card text-fg-2">
        <span aria-hidden className="absolute inset-1.5 border border-line" />
        <Landmark size={28} strokeWidth={1.4} />
      </div>
      {people.map((p, i) => (
        <div
          key={i}
          className={cn(
            'absolute flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center border bg-bg transition-colors',
            i === from || i === to ? 'border-btc text-btc' : 'border-line text-fg-3',
          )}
          style={{ left: `${(p.x / 320) * 100}%`, top: `${(p.y / 320) * 100}%` }}
        >
          <User size={16} strokeWidth={1.5} />
        </div>
      ))}
    </div>
  )
}

/** 01: de whitepaper als document met de twaalf secties. */
function Whitepaper() {
  const motionAllowed = useMotionAllowed()
  const [hi, setHi] = useState(3)
  useEffect(() => {
    if (!motionAllowed) return
    const id = window.setInterval(() => setHi((h) => (h + 1) % WHITEPAPER_SECTIONS.length), 1600)
    return () => clearInterval(id)
  }, [motionAllowed])
  return (
    <div className="relative mx-auto w-full max-w-[440px]">
      <div className="absolute -right-3 -top-3 h-full w-full border border-line" aria-hidden />
      <div className="relative border border-line-strong bg-[#121212] p-6 sm:p-8">
        <div className="text-center">
          <div className="text-[15px] font-semibold leading-snug text-fg sm:text-base">
            Bitcoin: A Peer-to-Peer
            <br />
            Electronic Cash System
          </div>
          <div className="mt-2 font-mono text-[10.5px] text-fg-3">Satoshi Nakamoto · 2008</div>
        </div>
        <div className="mt-5 space-y-1.5 border-t border-line pt-5">
          {[0.95, 0.88, 0.92, 0.6].map((w, i) => (
            <div key={i} className="h-1 bg-line-strong" style={{ width: `${w * 100}%` }} />
          ))}
        </div>
        <ol className="mt-5 grid grid-cols-1 gap-y-1.5 font-mono text-[11px] sm:grid-cols-2 sm:gap-x-4">
          {WHITEPAPER_SECTIONS.map((s, i) => (
            <li key={s} className={cn('flex gap-2 transition-colors duration-500', i === hi ? 'text-btc' : 'text-fg-3')}>
              <span className="tnum w-5 text-right">{i + 1}.</span>
              <span className="leading-tight">{s}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">9 pagina’s · 12 secties</div>
    </div>
  )
}

/** Groot visueel element per hoofdstuk; 00 en 01 hebben een eigen animatie. */
export function ChapterHeroVisual({ id, locked }: { id: string; locked?: boolean }) {
  if (id === '00' && !locked) return <TrustHub />
  if (id === '01' && !locked) return <Whitepaper />
  const meta = CHAPTERS.find((c) => c.id === id)
  if (!meta) return null
  return (
    <div className="hud-grid mx-auto aspect-[2/1] w-full max-w-[480px] border border-line">
      <ChapterMotif motif={meta.motif} muted={locked} active className="p-6" />
    </div>
  )
}
