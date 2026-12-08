import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui'
import {
  ARGS,
  BAD_BLOCK,
  BAD_OUTPUT_SATS,
  BUILD_MIN,
  COST,
  INPUT_SATS,
  PAY_BTC,
  PEOPLE,
  TESTS,
  addInt64,
  clock,
  currentVersion,
  isAwake,
  isBusy,
  nextVersion,
  ruleIsEmpty,
  testsGreen,
  upgraded,
  type Arg,
  type Channel,
  type Input,
  type Rule,
  type State,
} from '@/game/overflow/engine'
import { cn } from '@/utils/cn'

type Props = { s: State; dispatch: (i: Input) => void }

/** Satoshis als BTC met alle 8 decimalen, met punten voor duizendtallen */
function btc(sats: bigint): string {
  const neg = sats < 0n
  const abs = neg ? -sats : sats
  const whole = (abs / 100_000_000n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  const frac = (abs % 100_000_000n).toString().padStart(8, '0')
  return `${neg ? '−' : ''}${whole},${frac}`
}

function Title({ children, sub }: { children: string; sub?: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-line pb-2">
      <h1 className="font-mono text-[14px] text-fg">{children}</h1>
      {sub && <span className="font-mono text-[11px] text-fg-3">{sub}</span>}
    </div>
  )
}

/** Een berichtenstroom (chat, mail): nieuwste onderaan, volgt automatisch */
export function Feed({ s, ch, title, empty }: { s: State; ch: Channel; title: string; empty: string }) {
  const msgs = s.feed.filter((m) => m.ch === ch)
  // de lijst zelf naar onderen schuiven, niet de hele pagina
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const el = list.current
    if (el) el.scrollTop = el.scrollHeight
  }, [msgs.length])
  return (
    <section aria-label={title}>
      <Title>{title}</Title>
      {msgs.length === 0 && <p className="font-mono text-[13px] text-fg-3">{empty}</p>}
      <ol ref={list} className="max-h-[60vh] space-y-2.5 overflow-y-auto pr-1 font-mono text-[13px] leading-relaxed lg:max-h-[calc(100dvh-14rem)]">
        {msgs.map((m) => (
          <motion.li key={m.id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="grid grid-cols-[3.2rem_minmax(0,1fr)] gap-x-2">
            <span className="tnum text-fg-3">{clock(m.t).slice(3)}</span>
            <span className="min-w-0">
              <span className={m.from === 'jij' ? 'text-btc' : 'text-fg-2'}>&lt;{m.from}&gt;</span>{' '}
              <span className={cn(m.tone === 'fault' ? 'text-fault' : m.tone === 'btc' ? 'text-btc' : 'text-fg')}>{m.text}</span>
              {m.tag === 'whatif' && <span className="ml-2 border border-fault/60 px-1 text-[10px] text-fault">wat als</span>}
            </span>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}

/** Argumentkaartjes; `allow` bepaalt welke er nu kunnen */
function ArgPicker({ args, onPick, picked, disabled }: { args: Arg[]; onPick: (a: Arg) => void; picked?: Arg[]; disabled?: (a: Arg) => string | null }) {
  return (
    <div className="flex flex-wrap gap-2">
      {args.map((a) => {
        const why = disabled?.(a) ?? null
        const on = picked?.includes(a)
        return (
          <button
            key={a}
            onClick={() => onPick(a)}
            disabled={!!why}
            title={why ?? ARGS[a].line}
            className={cn(
              'border px-3 py-2 text-left font-mono text-[12px] leading-snug disabled:opacity-40',
              on ? 'border-btc bg-btc/15 text-btc' : 'border-line-strong text-fg hover:border-btc',
            )}
          >
            {ARGS[a].label}
          </button>
        )
      })}
    </div>
  )
}

/** Waarom je nu niets nieuws kunt beginnen (of null) */
const busyWhy = (s: State) => (isBusy(s) ? `Je bent bezig: ${s.busy!.label} tot ${clock(s.busy!.until).slice(3)}` : null)

function Busy({ s }: { s: State }) {
  const why = busyWhy(s)
  return why ? <p className="font-mono text-[12px] text-btc">{why}</p> : null
}

export function ForumWindow({ s, dispatch }: Props) {
  const [picked, setPicked] = useState<Arg[]>([])
  const toggle = (a: Arg) => setPicked((p) => (p.includes(a) ? p.filter((x) => x !== a) : [...p, a].slice(-2)))
  const busy = isBusy(s)
  return (
    <div className="space-y-6">
      <Feed s={s} ch="forum" title="forum · Technical Discussion" empty="Niets nieuws op het forum." />
      <section aria-label="Schrijf een bericht" className="border border-line p-4">
        <h2 className="font-mono text-[12px] text-fg-2">forumbericht aan iedereen · hoogstens twee argumenten · kost {COST.forum} minuten</h2>
        {s.forumPost ? (
          <p className="mt-2 font-mono text-[12px] text-fg-3">Geplaatst om {clock(s.forumPost.at).slice(3)}. Losse miners lezen het en upgraden langzaam.</p>
        ) : s.released === null ? (
          <p className="mt-2 font-mono text-[12px] text-fg-3">Er staat nog geen versie online om naar te upgraden.</p>
        ) : (
          <div className="mt-3 space-y-3">
            <ArgPicker args={['winst', 'principe', 'bewijs', 'zeker']} picked={picked} onPick={toggle} />
            <Button disabled={picked.length === 0 || busy} onClick={() => dispatch({ type: 'forum', args: picked })}>
              Plaats
            </Button>
          </div>
        )}
      </section>
      <section aria-label="Mailinglijst" className="border border-line p-4">
        <h2 className="font-mono text-[12px] text-fg-2">waarschuwing naar de mailinglijst · kost {COST.list} minuten</h2>
        <p className="mt-1 text-[13.5px] text-fg-2">Je kunt niet alle nodes bereiken. Alleen wie de lijst leest, ziet het.</p>
        <div className="mt-3">
          <Button disabled={s.released === null || s.listAt !== null || busy} onClick={() => dispatch({ type: 'list' })}>
            {s.listAt !== null ? `Verstuurd om ${clock(s.listAt).slice(3)}` : 'Mail de lijst'}
          </Button>
        </div>
      </section>
      <Busy s={s} />
    </div>
  )
}

/** De node: het log, en blok 74.638 om zelf in te kijken */
export function NodeWindow({ s, dispatch }: Props) {
  const reduce = useReducedMotion()
  const sum = addInt64(BAD_OUTPUT_SATS, BAD_OUTPUT_SATS)
  return (
    <div className="space-y-6">
      <Title sub={`bitcoin ${s.released !== null ? currentVersion(s) : '0.3.9'}`}>node</Title>
      <ol className="space-y-1 font-mono text-[12.5px]">
        {s.feed
          .filter((m) => m.ch === 'node')
          .slice(-6)
          .map((m) => (
            <li key={m.id} className={cn(m.tone === 'fault' ? 'text-fault' : m.tone === 'btc' ? 'text-btc' : 'text-fg-2')}>
              <span className="text-fg-3">{clock(m.t).slice(3)}</span> {m.text}
            </li>
          ))}
      </ol>

      <section aria-label={`Blok ${BAD_BLOCK}`} className="border border-line p-4">
        {!s.opened.block ? (
          <button onClick={() => dispatch({ type: 'inspect', what: 'block' })} className="w-full text-left font-mono text-[13px] text-fg hover:text-btc">
            ▸ open blok {BAD_BLOCK.toLocaleString('nl-NL')}
          </button>
        ) : (
          <div className="space-y-3 font-mono text-[12.5px]">
            <p className="text-fg-2">blok {BAD_BLOCK.toLocaleString('nl-NL')} · 3 transacties</p>
            <p className="text-fg-3">1. beloning voor de miner · 50 BTC</p>
            <p className="text-fg-3">2. een gewone betaling</p>
            {!s.opened.tx ? (
              <button onClick={() => dispatch({ type: 'inspect', what: 'tx' })} className="text-left text-fg hover:text-btc">
                ▸ 3. transactie met 1 input en 2 outputs
              </button>
            ) : (
              <div className="space-y-1.5 border-l border-line-strong pl-3">
                <p className="text-fg-2">
                  input: <span className="tnum text-fg">{btc(INPUT_SATS)} BTC</span>
                </p>
                <p className="text-fg-2">
                  output 1: <span className="tnum text-fault">{btc(BAD_OUTPUT_SATS)} BTC</span>
                </p>
                <p className="text-fg-2">
                  output 2: <span className="tnum text-fault">{btc(BAD_OUTPUT_SATS)} BTC</span>
                </p>
                <p className="pt-1 text-fg">Er gaat 0,5 BTC in en 184 miljard uit. Waarom keurde je node dit goed?</p>
                {!s.opened.sum && (
                  <div className="space-y-2 pt-2">
                    <Button disabled={isBusy(s)} onClick={() => dispatch({ type: 'inspect', what: 'sum' })}>
                      Reken het na · {COST.sum} min
                    </Button>
                    <Busy s={s} />
                  </div>
                )}
              </div>
            )}
            {s.opened.sum && (
              <motion.div initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-2 border border-fault/50 bg-fault/5 p-3">
                <div className="tnum grid grid-cols-[1.2rem_minmax(0,1fr)] gap-x-1 text-right text-[12.5px]">
                  <span />
                  <span className="text-fg">{btc(BAD_OUTPUT_SATS)}</span>
                  <span className="text-fg-3">+</span>
                  <span className="text-fg">{btc(BAD_OUTPUT_SATS)}</span>
                  <span />
                  <span className="border-t border-line-strong pt-1 text-fg-3 line-through">184.467.440.737,08554078</span>
                  <span className="text-fault">=</span>
                  <motion.span initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="text-fault">
                    {btc(sum)}
                  </motion.span>
                </div>
                <p className="mt-3 text-[12.5px] leading-relaxed text-fg">
                  De teller heeft 64 bits. Het grootste getal dat erin past, is 92.233.720.368,54775807 BTC. Daarboven loopt hij rond naar negatief.{' '}
                  <span className="text-fault">−0,01 is minder dan 0,5, dus de controle zei: in orde.</span>
                </p>
              </motion.div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}

/** De code: CheckTransaction met regels die je aan en uit zet, de tests en het bouwen */
export function CodeWindow({ s, dispatch }: Props) {
  const r = s.rule
  const set = (rule: Partial<Rule>) => dispatch({ type: 'rule', rule })
  const building = s.buildReadyAt !== null
  const line = (on: boolean, children: ReactNode, toggle: () => void, label: string) => (
    <button
      onClick={toggle}
      aria-pressed={on}
      aria-label={label}
      className={cn(
        'my-1 flex w-full cursor-pointer items-baseline gap-2 border px-2 py-1.5 text-left',
        on ? 'border-btc/60 bg-btc/10 text-fg' : 'border-dashed border-fg-3/60 text-fg-2 hover:border-btc hover:text-fg',
      )}
    >
      <span className={cn('shrink-0', on ? 'text-btc' : 'text-fg-2')}>{on ? '[x]' : '[ ]'}</span>
      <span className="min-w-0 flex-1">{children}</span>
      <span className={cn('shrink-0 text-[10.5px] uppercase tracking-wider', on ? 'text-btc' : 'text-fg-3')}>{on ? 'aan' : 'uit'}</span>
    </button>
  )
  return (
    <div className="space-y-6">
      <Title sub="main.cpp">code</Title>
      <p className="font-mono text-[12.5px] text-fg">
        <span className="text-btc">&gt;</span> De regels met <span className="text-btc">[ ]</span> zijn van jou: tik erop om ze aan of uit te zetten. Tik op het bedrag om het te veranderen.
      </p>
      <div className="overflow-x-auto border border-line bg-bg-2 p-3 font-mono text-[12.5px] leading-relaxed">
        <p className="text-fg-2">bool CheckTransaction() {'{'}</p>
        <div className="pl-4">
          <p className="text-fg-2">for (txout : vout) {'{'}</p>
          <div className="pl-4">
            <p className="px-2 text-fg-3">if (txout.nValue &lt; 0) return error;</p>
            {line(
              r.perOutput !== 'none',
              <>
                if (txout.nValue &gt;{' '}
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation()
                    set({ perOutput: r.perOutput === 'max' ? '1000' : 'max' })
                  }}
                  className="border-b border-dashed border-btc text-btc"
                >
                  {r.perOutput === '1000' ? '1.000 BTC' : '21 miljoen BTC'}
                </span>
                ) return error;
              </>,
              () => set({ perOutput: r.perOutput === 'none' ? 'max' : 'none' }),
              'Grens per output',
            )}
            <p className="px-2 text-fg-3">som += txout.nValue;</p>
          </div>
          <p className="text-fg-2">{'}'}</p>
          {line(r.sumMax, <>if (som &gt; 21 miljoen BTC) return error;</>, () => set({ sumMax: !r.sumMax }), 'Grens op de som')}
          {line(r.blacklist, <>if (blok == 74638) return error;</>, () => set({ blacklist: !r.blacklist }), 'Blok 74.638 verbieden')}
          <p className="px-2 text-fg-3">if (som &gt; input) return error;</p>
        </div>
        <p className="text-fg-2">{'}'}</p>
      </div>

      <section aria-label="Tests" className="border border-line p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-mono text-[12px] text-fg-2">tests · kost {COST.tests} minuten van jouw tijd</h2>
          <Button disabled={isBusy(s) || s.tests !== null} onClick={() => dispatch({ type: 'runTests' })}>
            {s.testsRunning !== null ? 'Bezig…' : 'Draai tests'}
          </Button>
        </div>
        {s.tests !== null && s.testsRunning === null && (
          <p className="mt-2 font-mono text-[12px] text-fg-2">
            Getest om {clock(s.tests.at).slice(3)}. De code is sindsdien niet veranderd: opnieuw testen geeft dezelfde uitslag.
          </p>
        )}
        <ul className="mt-3 space-y-1.5 font-mono text-[12.5px]">
          {TESTS.map((t, i) => {
            const res = s.tests?.results[i]
            return (
              <li key={t.id} className="flex gap-2">
                <span className={res === undefined ? 'text-fg-3' : res ? 'text-btc' : 'text-fault'}>{res === undefined ? '○' : res ? '✓' : '✗'}</span>
                <span className="text-fg-2">
                  {t.label} → moet {t.shouldPass ? 'geldig' : 'ongeldig'} zijn
                </span>
              </li>
            )
          })}
        </ul>
        {s.tests && !testsGreen(s) && <p className="mt-3 text-[13.5px] text-fault">{hint(s)}</p>}
      </section>

      <section aria-label="Bouwen" className="border border-line p-4">
        <h2 className="font-mono text-[12px] text-fg-2">
          bouw versie {nextVersion(s)} · je computer doet er {BUILD_MIN} minuten over, jij hebt je handen vrij
        </h2>
        <div className="mt-3 space-y-3">
          {s.released !== null && <p className="font-mono text-[12.5px] text-btc">{currentVersion(s)} staat online sinds {clock(s.released).slice(3)}.</p>}
          {building ? (
            <p className="font-mono text-[12.5px] text-fg">bezig met bouwen… klaar om {clock(s.buildReadyAt!).slice(3)}</p>
          ) : (
            <>
              <Button disabled={ruleIsEmpty(r)} onClick={() => dispatch({ type: 'build' })}>
                Bouw {nextVersion(s)}
              </Button>
              {ruleIsEmpty(r) ? (
                <p className="font-mono text-[12px] text-fg-3">Zonder nieuwe regel is er niets om uit te brengen.</p>
              ) : !testsGreen(s) ? (
                <p className="text-[13.5px] text-fg-2">
                  {s.tests ? 'Niet alle tests slagen.' : 'Niet getest.'} Uitbrengen mag: het scheelt tijd. Maar dan merkt de wereld voor jou wat deze versie doet.
                </p>
              ) : null}
            </>
          )}
        </div>
      </section>
    </div>
  )
}

/** Wat de mislukte tests je vertellen, zonder het antwoord te geven */
function hint(s: State): string {
  const [attack, again, , large] = s.tests!.results
  if (ruleIsEmpty(s.rule)) return 'De aanval komt er nog steeds door: er staat nog geen nieuwe regel aan. Zet er hierboven een aan en test opnieuw.'
  if (!large) return 'Je regel houdt ook gewone, grote betalingen tegen.'
  if (attack && !again) return 'Blok 74.638 is tegengehouden, maar morgen doet iemand hetzelfde in een ander blok.'
  if (!attack && s.rule.sumMax) return 'De som controleren helpt niet: als je hem uitrekent, is hij al overgelopen.'
  return 'De aanval komt er nog steeds door.'
}

/** De mensen die je moet overtuigen */
export function PeopleWindow({ s, dispatch }: Props) {
  const u = upgraded(s)
  const busy = isBusy(s)
  return (
    <div className="space-y-4">
      <Title sub={`${Math.round(u * 100)}% draait jouw versie`}>mensen</Title>
      <Busy s={s} />
      <ul className="space-y-3">
        {PEOPLE.map((p) => {
          const ps = s.people[p.id]
          const awake = isAwake(p, s)
          const last = [...s.feed].reverse().find((m) => m.from === p.name)
          const wait = s.t < ps.cooldownUntil ? Math.ceil(ps.cooldownUntil - s.t) : 0
          const notYet = p.id !== 'bitwissel' && s.released === null
          return (
            <li key={p.id} className={cn('border p-4', ps.convinced ? 'border-btc/50' : ps.lost ? 'border-fault/50' : 'border-line')}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-mono text-[14px] text-fg">{p.name}</span>
                <span className="font-mono text-[11.5px] text-fg-3">
                  {p.share > 0 ? `${Math.round(p.share * 100)}% van de rekenkracht` : 'exchange'} · {awake ? <span className="text-btc">online</span> : `slaapt tot ${clock(p.wakesAt!).slice(3)}`}
                </span>
              </div>
              <p className="mt-1 text-[13.5px] text-fg-2">{p.about}</p>
              {last && <p className="mt-2 font-mono text-[12px] text-fg">“{last.text}”</p>}
              <div className="mt-3 space-y-2">
                {ps.lost ? (
                  <p className="font-mono text-[12px] text-fault">wil niets meer van je horen</p>
                ) : ps.convinced ? (
                  <p className="font-mono text-[12px] text-btc">
                    {p.id === 'bitwissel' ? 'stortingen staan stil' : ps.installedAt === null ? 'wacht op je nieuwe versie' : s.t >= ps.installedAt ? `draait ${currentVersion(s)}` : `installeert ${currentVersion(s)}…`}
                  </p>
                ) : ps.pendingMail ? (
                  <p className="font-mono text-[12px] text-fg-3">mail verstuurd · leest hem als hij wakker is</p>
                ) : notYet ? (
                  <p className="font-mono text-[12px] text-fg-3">Er staat nog geen versie online om naar over te stappen.</p>
                ) : p.id === 'koelkast' && ps.woken ? (
                  <Button disabled={busy} onClick={() => dispatch({ type: 'pay' })}>
                    Betaal {PAY_BTC} BTC uit je eigen munten
                  </Button>
                ) : wait > 0 ? (
                  <p className="font-mono text-[12px] text-fg-3">wil even niets horen · nog {wait} min</p>
                ) : (
                  <>
                    <p className="font-mono text-[11px] text-fg-3">
                      {awake ? `via de chat · kost ${COST.chat} min` : `via de mail · kost ${COST.mail} min`} · kies je argument
                    </p>
                    <ArgPicker
                      args={p.id === 'bitwissel' ? ['stop', 'principe'] : ['winst', 'principe', 'bewijs', 'zeker']}
                      disabled={() => (busy ? 'Je bent nog ergens mee bezig' : null)}
                      onPick={(a) => dispatch({ type: 'persuade', who: p.id, arg: a, via: awake ? 'chat' : 'mail' })}
                    />
                  </>
                )}
                {p.id === 'koelkast' && !awake && !ps.convinced && (
                  <button disabled={busy} onClick={() => dispatch({ type: 'call' })} className="block font-mono text-[12px] text-fg-2 underline decoration-dotted underline-offset-4 hover:text-btc disabled:opacity-40">
                    of bel hem wakker · {COST.call} min
                  </button>
                )}
              </div>
            </li>
          )
        })}
        <li className="border border-dashed border-line p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-mono text-[14px] text-fg">losse miners</span>
            <span className="font-mono text-[11.5px] text-fg-3">{Math.round(s.loose * 100)}% van hen draait jouw versie</span>
          </div>
          <p className="mt-1 text-[13.5px] text-fg-2">Honderden mensen met één computer. Je bereikt ze via het forum en de mailinglijst, en ze volgen als ze zien dat de rest overstapt.</p>
        </li>
      </ul>
    </div>
  )
}
