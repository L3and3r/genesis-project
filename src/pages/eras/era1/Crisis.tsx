import { useReducedMotion } from 'framer-motion'
import { CRISIS_LIMIT_HOURS, crisisActions, type Input, type State } from '@/game/era1/engine'
import { OVERFLOW } from '@/game/era1/history'
import { cn } from '@/utils/cn'
import { Command } from './Command'

/**
 * De overflow-race (15 aug 2010). Twee ketens groeien naast elkaar vanaf blok 74.637.
 * De foute bevat de 184 miljard BTC; de goede groeit pas zodra miners de reparatie draaien.
 */
const KEYS: Record<string, string> = { fix: 'R', forum: 'F', list: 'M', miners: 'B', alert: 'A' }

export function Crisis({ s, dispatch }: { s: State; dispatch: (i: Input) => void }) {
  const reduce = useReducedMotion()
  const c = s.crisis!
  const left = Math.max(0, CRISIS_LIMIT_HOURS - c.hours)
  const fixed = c.fixReadyAt !== null && c.hours >= c.fixReadyAt
  const writing = c.fixReadyAt !== null && !fixed
  const good = Math.floor(c.good)
  const bad = Math.floor(c.bad)
  const max = Math.max(good, bad, 12)
  const h = Math.floor(left)
  const m = Math.floor((left - h) * 60)

  return (
    <section className="flex flex-1 flex-col gap-6 px-4 py-6 sm:px-8" aria-label="Crisis: de overflow-bug">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[12px] text-fault">blok {OVERFLOW.badBlock.toLocaleString('nl-NL')} bevat 184.467.440.737 BTC</p>
          <h2 className="mt-1 text-[clamp(1.5rem,4vw,2.4rem)] font-semibold leading-tight text-fg">De goede keten moet de foute inhalen.</h2>
        </div>
        <div className="text-right" aria-live="polite">
          <div className={cn('tnum font-mono text-[clamp(2.4rem,7vw,4rem)] leading-none', left < 8 ? 'text-fault' : 'text-fg')}>
            {String(h).padStart(2, '0')}:{String(m).padStart(2, '0')}
          </div>
          <p className="font-mono text-[12px] text-fg-3">uur over</p>
        </div>
      </div>

      {/* de race */}
      <div className="space-y-5 border border-line bg-bg-2/50 p-4 sm:p-6">
        <Chain label="goede keten" count={good} max={max} tone="good" note={fixed ? 'draait de reparatie' : writing ? 'reparatie wordt geschreven' : 'bestaat nog niet'} reduce={!!reduce} />
        <Chain label="foute keten" count={bad} max={max} tone="bad" note="accepteert 184 miljard BTC" reduce={!!reduce} />
        <div>
          <div className="flex justify-between font-mono text-[12px]">
            <span className="text-fg-2">rekenkracht op de reparatie</span>
            <span className={cn('tnum', c.upgraded > 0.5 ? 'text-btc' : 'text-fg')}>{Math.round(c.upgraded * 100)}%</span>
          </div>
          <div className="relative mt-1.5 h-3 bg-bg">
            <div className="h-full bg-btc transition-[width] duration-300" style={{ width: `${c.upgraded * 100}%` }} />
            <div className="absolute inset-y-[-4px] left-1/2 w-0.5 bg-fg" aria-hidden />
          </div>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {crisisActions(s).map((a) => (
          <Command
            key={a.id}
            k={KEYS[a.id]}
            label={a.label}
            hint={
              a.id === 'fix'
                ? c.fixReadyAt === null
                  ? '4 uur werk'
                  : fixed
                    ? 'klaar: versie 0.3.10'
                    : `klaar over ${Math.ceil(c.fixReadyAt - c.hours)} uur`
                : !fixed
                  ? 'eerst de reparatie'
                  : c.used.includes(a.id)
                    ? 'gedaan'
                    : a.id === 'alert'
                      ? 'alleen Satoshi kan dit'
                      : 'meer miners upgraden'
            }
            disabled={!a.ready}
            done={c.used.includes(a.id)}
            onClick={() => dispatch({ type: 'crisis', action: a.id })}
          />
        ))}
      </div>
      <p className="font-mono text-[11px] text-fg-3">
        in het echt: reparatie na ~{OVERFLOW.realFixHours} uur, goede keten weer voor bij blok {OVERFLOW.overtakeBlock.toLocaleString('nl-NL')}, ~{OVERFLOW.realOvertakeHours} uur na het begin
      </p>
    </section>
  )
}

function Chain({ label, count, max, tone, note, reduce }: { label: string; count: number; max: number; tone: 'good' | 'bad'; note: string; reduce: boolean }) {
  const n = Math.min(count, 80)
  return (
    <div>
      <div className="flex items-baseline justify-between font-mono text-[12px]">
        <span className={tone === 'good' ? 'text-btc' : 'text-fault'}>{label}</span>
        <span className="text-fg-3">{note}</span>
        <span className="tnum text-fg">{count} blokken</span>
      </div>
      <div className="mt-2 flex h-6 items-center gap-[3px]" aria-hidden>
        <span className="h-full w-6 shrink-0 border border-fg-3" title="blok 74.637" />
        {Array.from({ length: n }, (_, i) => (
          <span
            key={i}
            className={cn('h-full shrink-0', tone === 'good' ? 'bg-btc' : 'bg-fault/70', !reduce && i === n - 1 && 'animate-[blink_1s_steps(2,start)_infinite]')}
            style={{ width: `calc((100% - 1.5rem - ${Math.max(max, 1) * 3}px) / ${Math.max(max, 1)})` }}
          />
        ))}
      </div>
    </div>
  )
}
