import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, PgpBlock } from '@/components/ui'
import { BitcoinB } from '@/components/ui/BitcoinLogo'
import { Actor } from '@/game/Actor'
import { Coin } from '@/game/Coin'
import { Draggable, DropZone } from '@/game/dnd'
import { Narration } from '@/game/Narration'
import { Stage } from '@/game/Stage'
import { TapTarget } from '@/game/TapTarget'
import { useGameStore } from '@/store/gameStore'
import { cn } from '@/utils/cn'

/**
 * De opening (hoofdstuk 00 als spel). Drie tikken:
 * munt naar Bob → Alice heeft hem nog → munt naar Charlie → één munt, drie eigenaren.
 * Daarna de titel.
 */
type Phase = 'toBob' | 'toCharlie' | 'inflated' | 'title'
type Who = 'alice' | 'bob' | 'charlie'

const EASE = [0.22, 1, 0.36, 1] as const

export function OpeningPage() {
  const navigate = useNavigate()
  const done00 = useGameStore((s) => s.completedChapters.includes('00'))
  const completeChapter = useGameStore((s) => s.completeChapter)
  const startChapter = useGameStore((s) => s.startChapter)
  const levelStars = useGameStore((s) => s.levelStars)
  const done01 = useGameStore((s) => s.completedChapters.includes('01'))
  const nextLevel = [1, 2, 3].find((n) => levelStars[String(n)] === undefined) ?? null
  const next = done01 || nextLevel === null ? { to: '/chapter/02/play', label: 'Verder: hoofdstuk 02' } : nextLevel === 1 ? { to: '/level/1', label: 'Speel level 1' } : { to: `/level/${nextLevel}`, label: `Verder: level ${nextLevel}` }
  const [phase, setPhase] = useState<Phase>(() => (done00 ? 'title' : 'toBob'))
  const [coins, setCoins] = useState<{ id: string; at: Who; fresh?: boolean }[]>([{ id: 'c1', at: 'alice' }])

  useEffect(() => {
    if (phase === 'toBob' && !done00) startChapter('00')
    if (phase === 'inflated') completeChapter('00')
  }, [phase, done00, startChapter, completeChapter])

  const target: Who | null = phase === 'toBob' ? 'bob' : phase === 'toCharlie' ? 'charlie' : null

  const give = () => {
    if (phase === 'toBob') {
      setCoins([
        { id: 'c1', at: 'bob' },
        { id: 'c2', at: 'alice', fresh: true },
      ])
      setPhase('toCharlie')
    } else if (phase === 'toCharlie') {
      setCoins([
        { id: 'c1', at: 'bob' },
        { id: 'c2', at: 'charlie' },
        { id: 'c3', at: 'alice', fresh: true },
      ])
      setPhase('inflated')
    }
  }

  const restart = () => {
    setCoins([{ id: 'c1', at: 'alice' }])
    setPhase('toBob')
  }

  const coinsOf = (w: Who) =>
    coins
      .filter((c) => c.at === w)
      .map((c) =>
        w === 'alice' && target ? (
          <Draggable key={c.id} id={c.id} layoutId={c.id} label="Munt van Alice" onTap={give} className="rounded-full">
            <PopIn fresh={c.fresh}>
              <Coin />
            </PopIn>
          </Draggable>
        ) : (
          <motion.span key={c.id} layoutId={c.id} transition={{ duration: 0.6, ease: EASE }} className="inline-flex">
            <PopIn fresh={c.fresh}>
              <Coin />
            </PopIn>
          </motion.span>
        ),
      )

  const person = (w: Who, name: string, mood?: string, tone?: 'btc' | 'fault') => (
    <DropZone id={w} accepts={() => target === w} onDrop={give}>
      <TapTarget label={`Geef de munt aan ${name}`} active={target === w} onTap={give}>
        <Actor kind={w} mood={mood} moodTone={tone} target={target === w}>
          {coinsOf(w)}
        </Actor>
      </TapTarget>
    </DropZone>
  )

  const inflated = phase === 'inflated'
  const LINES: Record<Exclude<Phase, 'title'>, { line: ReactNode; prompt?: string }> = {
    toBob: { line: <>Alice heeft <span className="text-btc">één</span> munt.</>, prompt: 'Tik op Bob om hem te geven' },
    toCharlie: { line: <>Bob heeft de munt. Maar Alice <span className="text-btc">ook nog</span>!</>, prompt: 'Tik op Charlie' },
    inflated: { line: <>Eén munt. <span className="text-fault">Drie eigenaren.</span></> },
  }

  return (
    <Stage>
      <AnimatePresence mode="wait">
        {phase !== 'title' ? (
          <motion.section
            key="play"
            exit={{ opacity: 0, filter: 'blur(8px)', transition: { duration: 0.6 } }}
            className="flex flex-1 flex-col items-center justify-center gap-12 py-6 sm:gap-16"
          >
            <Narration k={phase} line={LINES[phase].line} prompt={LINES[phase].prompt} />

            <div className="grid w-full max-w-3xl grid-cols-3 items-start gap-4 lg:max-w-4xl lg:gap-12">
              {person('alice', 'Alice', inflated ? 'heeft hem nog' : undefined, 'fault')}
              {person('bob', 'Bob', inflated ? 'van mij!' : coins.some((c) => c.at === 'bob') ? 'gekregen' : undefined, inflated ? 'fault' : 'btc')}
              {person('charlie', 'Charlie', inflated ? 'van mij!' : undefined, 'fault')}
            </div>

            {inflated && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="flex flex-col items-center gap-6 text-center"
              >
                <p className="max-w-md text-balance text-[17px] leading-snug text-fg-2">
                  Digitaal geld kun je kopiëren. Daarom houdt altijd een bank bij wie wat heeft.
                </p>
                <Button size="lg" onClick={() => setPhase('title')} icon={<ArrowRight size={15} />}>
                  Kan het zonder bank?
                </Button>
              </motion.div>
            )}
          </motion.section>
        ) : (
          <motion.section key="title" className="flex flex-1 flex-col items-center justify-center py-8 text-center">
            <PgpBlock>
            <h1 aria-label="Bitcoin — The Genesis Project" className="flex flex-col items-center">
              <span aria-hidden className="flex text-[clamp(3.5rem,13vw,9.5rem)] font-semibold leading-[0.82] tracking-[-0.01em]">
                {'BITCOIN'.split('').map((l, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 40, filter: 'blur(14px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ delay: 0.15 + i * 0.06, duration: 1.0, ease: EASE }}
                    className={cn(i === 0 && 'relative mr-[0.06em] w-[0.756em] text-btc')}
                  >
                    {i === 0 ? <BitcoinB className="absolute left-0 top-[-0.078em] h-[0.965em] w-auto" /> : l}
                  </motion.span>
                ))}
              </span>
              <motion.span
                aria-hidden
                initial={{ opacity: 0, letterSpacing: '0.9em' }}
                animate={{ opacity: 1, letterSpacing: '0.42em' }}
                transition={{ delay: 0.7, duration: 1.4, ease: EASE }}
                className="mt-5 pl-[0.42em] text-[clamp(0.8rem,2.1vw,1.35rem)] font-light uppercase text-fg-2"
              >
                The Genesis Project
              </motion.span>
            </h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1, duration: 0.8 }}
              className="mt-8 text-[18px] text-fg"
            >
              Geld zonder bank. <span className="text-btc">Jij gaat het bouwen.</span>
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.3, duration: 0.8 }}
              className="mt-3 text-[12px] text-fg-3"
            >
              “Cypherpunks write code.” · Eric Hughes, A Cypherpunk’s Manifesto, 1993
            </motion.p>
            </PgpBlock>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.4, duration: 0.6 }}
              className="mt-6 flex flex-col items-center gap-6"
            >
              <Button size="lg" onClick={() => navigate(next.to)} icon={<ArrowRight size={15} />}>
                {next.label}
              </Button>
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg-3">
                <button onClick={restart} className="inline-flex items-center gap-1.5 uppercase hover:text-fg">
                  <RotateCcw size={11} /> Opening opnieuw
                </button>
                <Link to="/control-room" className="hover:text-fg">
                  Control Room
                </Link>
                <Link to="/chapter/01/play" className="hover:text-fg">
                  Whitepaper-modus
                </Link>
                <Link to="/proef/overflow" className="text-btc hover:text-fg">
                  Proef: de overflow-nacht
                </Link>
              </div>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
    </Stage>
  )
}

/** Nieuw verschenen kopie: kort opflitsen zodat je ziet dat hij er "uit het niets" bij komt. */
function PopIn({ fresh, children }: { fresh?: boolean; children: ReactNode }) {
  return (
    <motion.span
      className="inline-flex"
      initial={fresh ? { scale: 0, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={fresh ? { delay: 0.45, type: 'spring', stiffness: 420, damping: 14 } : undefined}
    >
      {children}
    </motion.span>
  )
}
