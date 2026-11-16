import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { Lesson } from '@/game/era1/engine'
import { HARDWARE, REAL_HALVING_DATE } from '@/game/era1/history'
import { cn } from '@/utils/cn'
import { hashrate, int } from './format'

/**
 * De aha-momenten van tijdperk 1. Elk laat één begrip zien met de getallen uit jouw eigen spel.
 * De kaarten veranderen niets aan het spel.
 */

const nl = (v: number, d = 1) => v.toLocaleString('nl-NL', { maximumFractionDigits: d })
const dollars = (v: number) => `${v < 0 ? '−' : '+'}$${Math.abs(v).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export function LessonBody({ lesson }: { lesson: Lesson }) {
  switch (lesson.id) {
    case 'redqueen':
      return <RedQueen l={lesson} />
    case 'pools':
      return <Pools l={lesson} />
    case 'softfork':
      return <SoftFork l={lesson} />
    case 'halving':
      return <Halving l={lesson} />
  }
}

function Lead({ children }: { children: ReactNode }) {
  return <p className="text-balance text-[clamp(1.15rem,3vw,1.4rem)] leading-snug text-fg">{children}</p>
}
function Note({ children }: { children: ReactNode }) {
  return <p className="text-[15px] leading-relaxed text-fg-2">{children}</p>
}

/** Twee balken naast elkaar: toen en nu */
function Bars({ rows, unit }: { rows: { label: string; value: number; tone: 'btc' | 'fault' | 'fg' }[]; unit: string }) {
  const reduce = useReducedMotion()
  const max = Math.max(...rows.map((r) => Math.abs(r.value)), 1e-9)
  return (
    <div className="space-y-3">
      {rows.map((r, i) => (
        <div key={r.label}>
          <div className="flex items-baseline justify-between gap-3 font-mono text-[12px]">
            <span className="text-fg-3">{r.label}</span>
            <span className={cn('tnum text-[14px]', r.tone === 'btc' ? 'text-btc' : r.tone === 'fault' ? 'text-fault' : 'text-fg')}>
              {nl(r.value, r.value < 10 ? 2 : 0)} {unit}
            </span>
          </div>
          <div className="mt-1 h-2.5 bg-line">
            <motion.div
              initial={{ width: reduce ? `${(Math.abs(r.value) / max) * 100}%` : 0 }}
              animate={{ width: `${Math.max(0.5, (Math.abs(r.value) / max) * 100)}%` }}
              transition={{ delay: reduce ? 0 : 0.2 + i * 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className={cn('h-full', r.tone === 'btc' ? 'bg-btc' : r.tone === 'fault' ? 'bg-fault' : 'bg-fg-2')}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function RedQueen({ l }: { l: Extract<Lesson, { id: 'redqueen' }> }) {
  const growth = l.ghsNow / Math.max(1e-9, l.ghsThen)
  return (
    <div className="space-y-5">
      <Lead>
        Je eerste GPU vond {l.days} dagen geleden veel blokken. Toen kocht iedereen er een. <span className="text-btc">Je voorsprong is weg.</span>
      </Lead>
      <Bars
        unit="BTC per dag"
        rows={[
          { label: `één GPU, ${l.days} dagen geleden`, value: l.btcDayThen, tone: 'btc' },
          { label: 'dezelfde GPU, nu', value: l.btcDayNow, tone: 'fault' },
        ]}
      />
      <div className="grid grid-cols-2 gap-3 font-mono text-[12px]">
        <Stat label="rekenkracht netwerk" value={`${hashrate(l.ghsThen)} → ${hashrate(l.ghsNow)}`} />
        <Stat label="jouw aandeel" value={`${nl(l.shareThen * 100, 1)}% → ${nl(l.shareNow * 100, 1)}%`} />
      </div>
      <Note>
        Iedereen rent harder en niemand komt vooruit. Maar het netwerk is wel {nl(growth, 0)}× zo sterk geworden: wie het wil aanvallen, moet nu {nl(growth, 0)}× zoveel rekenkracht huren. Dat is het
        punt van proof of work.
      </Note>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line px-3 py-2">
      <div className="text-fg-3">{label}</div>
      <div className="tnum mt-0.5 text-[14px] text-fg">{value}</div>
    </div>
  )
}

/** 60 dagen solo tegenover 60 dagen in een pool, als staafjes per dag */
function Pools({ l }: { l: Extract<Lesson, { id: 'pools' }> }) {
  const reduce = useReducedMotion()
  const soloBtc = l.solo.map((k) => k * 50)
  const max = Math.max(50, ...soloBtc)
  const emptyRun = l.solo.reduce((acc, k) => (k === 0 ? { cur: acc.cur + 1, best: Math.max(acc.best, acc.cur + 1) } : { cur: 0, best: acc.best }), { cur: 0, best: 0 }).best
  const totalSolo = soloBtc.reduce((a, b) => a + b, 0)
  const row = (values: number[], tone: string, label: string, total: string) => (
    <div>
      <div className="flex items-baseline justify-between font-mono text-[12px]">
        <span className="text-fg-3">{label}</span>
        <span className="tnum text-fg">{total}</span>
      </div>
      <div className="mt-1 flex h-14 items-end gap-px border-b border-line" aria-hidden>
        {values.map((v, i) => (
          <motion.span
            key={i}
            className={cn('flex-1', tone)}
            initial={{ height: reduce ? `${(v / max) * 100}%` : 0 }}
            animate={{ height: `${v > 0 ? Math.max(2, (v / max) * 100) : 0}%` }}
            transition={{ delay: reduce ? 0 : i * 0.012, duration: 0.3 }}
          />
        ))}
      </div>
    </div>
  )
  return (
    <div className="space-y-5">
      <Lead>
        Met jouw rekenkracht vind je solo gemiddeld <span className="text-btc">elke {nl(l.daysPerBlock)} dag{l.daysPerBlock >= 1.5 ? 'en' : ''}</span> een blok. Maar gemiddeld is niet hetzelfde als elke keer.
      </Lead>
      {row(soloBtc, 'bg-btc', '60 dagen solo · 50 BTC als je een blok vindt', `${int(totalSolo)} BTC`)}
      {row(
        l.solo.map(() => l.poolPerDay),
        'bg-fg-2',
        '60 dagen in een pool · elke dag een stukje',
        `${int(l.poolPerDay * 60)} BTC`,
      )}
      <Note>
        Solo zat je hier {emptyRun} dagen achter elkaar zonder iets. Groeit het netwerk tien keer, dan wacht je solo gemiddeld {nl(l.daysPerBlock * 10, 0)} dagen. Een pool deelt de beloning: minder spanning, bijna
        dezelfde opbrengst.
      </Note>
      <p className="border-l-2 border-fault pl-3 text-[15px] leading-relaxed text-fg">
        Het addertje: grote pools betalen het regelmatigst. Dus groeien ze, omdat ze groot zijn. Let op de ring.
      </p>
    </div>
  )
}

function SoftFork({ l }: { l: Extract<Lesson, { id: 'softfork' }> }) {
  return (
    <div className="space-y-5">
      <Lead>
        De reparatie maakte iets <span className="text-btc">ongeldig</span> dat eerst mocht. Dat heet een soft fork.
      </Lead>
      {/* geneste verzamelingen: de nieuwe regels zijn strenger dan de oude */}
      <div className="border border-line-strong p-3 font-mono text-[12px]" role="img" aria-label="De nieuwe regels liggen binnen de oude regels">
        <div className="text-fg-3">geldig voor een oude node</div>
        <div className="mt-2 flex flex-wrap items-end gap-3">
          <div className="flex-1 border border-btc bg-btc/10 p-3">
            <div className="text-btc">geldig voor een nieuwe node</div>
            <div className="mt-1 text-fg-2">alle gewone betalingen, de goede keten</div>
          </div>
          <div className="border border-dashed border-fault px-3 py-2 text-fault">
            uitgave van 92 miljard BTC
            <div className="text-fg-3">alleen oud: geldig</div>
          </div>
        </div>
      </div>
      <Note>
        De nieuwe regels zijn strenger dan de oude. Een node die niet upgradet, accepteert de goede keten dus ook gewoon. Zodra die langer was, stapte iedereen over. Niemand hoefde zijn oude software weg te gooien.
      </Note>
      <p className="border-l-2 border-fault pl-3 text-[15px] leading-relaxed text-fg">
        {int(l.lostBlocks)} blokken op de foute keten verdwenen. Wie die minede op oude software, deed {nl(l.hours, 0)} uur werk voor niets.
      </p>
    </div>
  )
}

function Halving({ l }: { l: Extract<Lesson, { id: 'halving' }> }) {
  return (
    <div className="space-y-5">
      <Lead>
        Precies na 210.000 blokken: van 50 naar <span className="text-btc">25 BTC</span> per blok. Geen vergadering, geen besluit. Het staat in de code sinds 2009.
      </Lead>
      <div>
        <div className="grid grid-cols-[1fr_auto_auto] gap-x-5 gap-y-1.5 font-mono text-[13px]">
          <span className="text-[11px] text-fg-3">winst per dag</span>
          <span className="text-right text-[11px] text-fg-3">voor</span>
          <span className="text-right text-[11px] text-fg-3">na</span>
          {l.rows.map((r) => (
            <Row key={r.id} name={HARDWARE[r.id].name} before={r.before} after={r.after} />
          ))}
        </div>
        <p className="mt-2 font-mono text-[11px] text-fg-3">opbrengst min stroom, bij de huidige koers</p>
      </div>
      <Note>
        Wie verlies maakt, zet zijn machine uit. Dan komen de blokken trager, en binnen hoogstens 2016 blokken zakt de difficulty. Voor wie blijft, loont het dan weer. Ook dit regelt het netwerk zelf.
      </Note>
      {l.btcDayBefore > 0.01 && (
        <p className="font-mono text-[12px] text-fg-2">
          jij: {nl(l.btcDayBefore, 2)} → {nl(l.btcDayAfter, 2)} BTC per dag
        </p>
      )}
      <p className="font-mono text-[11px] text-fg-3">echt: blok 210.000 viel op {REAL_HALVING_DATE}. In jouw spel valt het wanneer het valt: dat hangt af van de rekenkracht.</p>
    </div>
  )
}

function Row({ name, before, after }: { name: string; before: number; after: number }) {
  const tone = (v: number) => (v >= 0 ? 'text-btc' : 'text-fault')
  return (
    <>
      <span className="text-fg">{name}</span>
      <span className={cn('tnum text-right', tone(before))}>{dollars(before)}</span>
      <span className={cn('tnum text-right', tone(after))}>{dollars(after)}</span>
    </>
  )
}
