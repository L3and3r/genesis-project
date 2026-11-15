import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Check, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui'
import { FIRST_BLOCKS } from '@/data/historical-blocks/firstBlocks'
import { ChoiceCards } from '@/game/ChoiceCards'
import type { Lesson, Outcome } from '@/game/tycoon/engine'
import { hash256Display, serializeHeader } from '@/utils/bitcoinHeader'
import { cn } from '@/utils/cn'
import { formatInt } from '@/utils/format'

/**
 * De aha-momenten van de Genesis Tycoon: korte schermen die het spel stilzetten
 * en één begrip laten zien in plaats van uitleggen.
 */

const GENESIS = FIRST_BLOCKS[0]
/** Echte hashes van de echte genesis-header, met andere nonces. De laatste is de echte. */
const ATTEMPTS = Array.from({ length: 28 }, (_, i) => {
  const nonce = i === 27 ? GENESIS.nonce : GENESIS.nonce - (27 - i) * 73_291_337
  return { nonce, hash: hash256Display(serializeHeader({ ...GENESIS, nonce })) }
})
const zerosOf = (h: string) => h.length - h.replace(/^0+/, '').length

function Hash({ hash, found }: { hash: string; found: boolean }) {
  const z = zerosOf(hash)
  return (
    <span className="break-all font-mono text-[12px] leading-relaxed sm:text-[13px]">
      <span className={found ? 'text-btc' : 'text-fg'}>{hash.slice(0, z)}</span>
      <span className={found ? 'text-fg-2' : 'text-fg-3'}>{hash.slice(z)}</span>
    </span>
  )
}

/** Het genesis block minen: de nonce ratelt, de hash verandert, tot hij met genoeg nullen begint. */
export function GenesisHashing({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotion()
  const [i, setI] = useState(reduced ? ATTEMPTS.length - 1 : 0)
  useEffect(() => {
    if (i >= ATTEMPTS.length - 1) return
    const id = window.setTimeout(() => setI((x) => x + 1), i < 4 ? 260 : 85)
    return () => clearTimeout(id)
  }, [i])
  const a = ATTEMPTS[i]
  const found = i === ATTEMPTS.length - 1

  return (
    <div className="text-left">
      <div className="text-center font-mono text-[11px] uppercase tracking-[0.2em] text-btc">Zo werkt minen</div>
      <p className="mt-3 text-balance text-center text-[17px] leading-snug text-fg">
        {found ? (
          <>Raak! De uitkomst begint met <span className="text-btc">genoeg nullen</span>. Het blok is geldig.</>
        ) : (
          <>Je computer gokt een getal en hasht het blok. Begint de uitkomst met genoeg nullen?</>
        )}
      </p>
      <div className="mt-6 space-y-3 border border-line bg-bg px-4 py-3" aria-live="polite">
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-3">Gok (nonce)</span>
          <span className="tnum font-mono text-[15px] text-fg">{formatInt(a.nonce)}</span>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-3">Uitkomst (hash)</div>
          <Hash hash={a.hash} found={found} />
        </div>
        <div className="flex items-center gap-2 font-mono text-[12px]">
          {found ? <Check size={14} className="text-btc" /> : <X size={14} className="text-fault" />}
          <span className={found ? 'text-btc' : 'text-fault'}>{found ? `${zerosOf(a.hash)} nullen: geldig` : `${zerosOf(a.hash)} nullen: te weinig, opnieuw`}</span>
        </div>
      </div>
      {found && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 flex flex-col items-center gap-4 text-center">
          <p className="text-[14px] text-fg-2">Dit is de echte hash van het genesis block. Gokken is het enige wat werkt.</p>
          <Button size="lg" onClick={onDone} icon={<ArrowRight size={15} />}>
            Start het netwerk
          </Button>
        </motion.div>
      )}
    </div>
  )
}

const mins = (sec: number) => Math.max(1, Math.round(sec / 60))

/** Eerste difficulty-aanpassing: blokken kwamen te snel, het netwerk stelt zichzelf bij. */
export function DifficultyLesson({ lesson, onDone }: { lesson: Lesson; onDone: () => void }) {
  const factor = lesson.to / lesson.from
  const after = Math.min(600, lesson.avgSeconds * factor)
  const bar = (sec: number) => `${Math.min(100, (sec / 600) * 100)}%`
  return (
    <div>
      <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-btc">Zo werkt het · 2016 blokken voorbij</div>
      <p className="mt-3 text-balance text-[clamp(1.3rem,3.5vw,1.8rem)] font-medium leading-snug">
        Er kwam meer rekenkracht bij. Blokken kwamen <span className="text-fault">te snel</span>.
      </p>
      <div className="mt-6 space-y-4 text-left">
        <Row label="Gemeten" value={`${mins(lesson.avgSeconds)} min per blok`} width={bar(lesson.avgSeconds)} tone="fault" />
        <Row label="Na aanpassing" value="± 10 min per blok" width={bar(after)} tone="btc" delay={0.6} />
      </div>
      <p className="mt-6 text-[16px] text-fg-2">
        De difficulty gaat van {lesson.from.toLocaleString('nl-NL', { maximumFractionDigits: 2 })} naar{' '}
        <span className="text-fg">{lesson.to.toLocaleString('nl-NL', { maximumFractionDigits: 2 })}</span>: er zijn nu{' '}
        {factor.toLocaleString('nl-NL', { maximumFractionDigits: 1 })}× zoveel gokken nodig. Dat doet het netwerk zelf, zonder baas.
      </p>
      <p className="mt-3 font-mono text-[11px] text-fg-3">Echt gebeurd: de eerste verhoging was op 30 december 2009, bij blok 32.256.</p>
      <div className="mt-6">
        <Button size="lg" onClick={onDone} icon={<ArrowRight size={15} />}>
          Verder
        </Button>
      </div>
    </div>
  )
}

function Row({ label, value, width, tone, delay = 0 }: { label: string; value: string; width: string; tone: 'btc' | 'fault'; delay?: number }) {
  return (
    <div>
      <div className="flex justify-between font-mono text-[11px]">
        <span className="uppercase tracking-[0.14em] text-fg-3">{label}</span>
        <span className={tone === 'btc' ? 'text-btc' : 'text-fault'}>{value}</span>
      </div>
      <div className="relative mt-1.5 h-3 bg-line">
        <motion.div initial={{ width: 0 }} animate={{ width }} transition={{ delay, duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className={cn('h-full', tone === 'btc' ? 'bg-btc' : 'bg-fault')} />
        <span aria-hidden className="absolute -top-1 bottom-[-4px] right-0 w-px bg-fg" title="10 minuten" />
      </div>
    </div>
  )
}

export function OutcomeCard({ outcome, onDone }: { outcome: Outcome; onDone: () => void }) {
  return (
    <div>
      <div className={cn('font-mono text-[11px] uppercase tracking-[0.2em]', outcome.tone === 'btc' ? 'text-btc' : 'text-fault')}>Gevolg</div>
      <p className="mt-3 text-balance text-[clamp(1.3rem,3.5vw,1.8rem)] font-medium leading-snug">{outcome.title}</p>
      <p className="mt-4 text-[16px] text-fg-2">{outcome.text}</p>
      <div className="mt-8">
        <Button size="lg" onClick={onDone} icon={<ArrowRight size={15} />}>
          Verder
        </Button>
      </div>
    </div>
  )
}

const QUIZ = [
  {
    q: 'Wat doet je computer bij het minen?',
    choices: [
      { id: 'sum', title: 'Een moeilijke rekensom oplossen' },
      { id: 'guess', title: 'Gokken tot de hash met nullen begint' },
      { id: 'check', title: 'Bijhouden wie de baas is' },
    ],
    answer: 'guess',
    why: 'Gokken en hashen, miljoenen keren per seconde. Er is geen slimme route, alleen veel pogingen.',
  },
  {
    q: 'Waarom ging de difficulty omhoog?',
    choices: [
      { id: 'satoshi', title: 'Satoshi besloot het' },
      { id: 'year', title: 'Bitcoin wordt elk jaar moeilijker' },
      { id: 'fast', title: 'Meer rekenkracht, dus blokken kwamen te snel' },
    ],
    answer: 'fast',
    why: 'Elke 2016 blokken meet het netwerk de tijd en stelt zichzelf bij naar 10 minuten per blok.',
  },
  {
    q: 'Waarom mag niemand meer dan de helft van de rekenkracht hebben?',
    choices: [
      { id: 'reverse', title: 'Dan kan hij betalingen terugdraaien' },
      { id: 'slow', title: 'Dan wordt het netwerk trager' },
      { id: 'less', title: 'Dan krijgt hij minder BTC' },
    ],
    answer: 'reverse',
    why: 'De langste keten wint. Wie de meeste rekenkracht heeft, maakt altijd de langste.',
  },
]

/** Drie snelle vragen aan het eind: merk je zelf dat het is blijven hangen? */
export function Quiz({ onDone }: { onDone: (score: number) => void }) {
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const q = QUIZ[i]
  const right = picked === q.answer
  const choose = (id: string) => {
    if (picked) return
    setPicked(id)
    if (id === q.answer) setScore((x) => x + 1)
  }
  const next = () => {
    if (i === QUIZ.length - 1) onDone(score)
    else {
      setI(i + 1)
      setPicked(null)
    }
  }
  return (
    <div>
      <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-btc">
        Snelle check · vraag {i + 1} van {QUIZ.length}
      </div>
      <p className="mt-3 text-balance text-[clamp(1.2rem,3.2vw,1.6rem)] font-medium leading-snug">{q.q}</p>
      <div className="mt-6">
        {!picked ? (
          <ChoiceCards key={i} stack label={q.q} choices={q.choices} onChoose={choose} />
        ) : (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} role="status" className="space-y-3">
            <div className={cn('flex items-center justify-center gap-2 text-[17px]', right ? 'text-btc' : 'text-fault')}>
              {right ? <Check size={18} /> : <X size={18} />}
              {right ? 'Goed!' : `Het is: ${q.choices.find((c) => c.id === q.answer)!.title.toLowerCase()}`}
            </div>
            <p className="text-[15px] text-fg-2">{q.why}</p>
            <div className="pt-3">
              <Button size="lg" onClick={next} icon={<ArrowRight size={15} />}>
                {i === QUIZ.length - 1 ? 'Bekijk resultaat' : 'Volgende vraag'}
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
