import { motion } from 'framer-motion'
import { Check, RotateCcw, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui'
import {
  BTC_GOAL,
  malloryChance,
  pct,
  rating,
  soldAtPeak,
  TAKEOVER_DAYS,
  USERS_GOAL,
  type Card,
  type Input,
  type State,
} from '@/game/era1/engine'
import { HISTORY, REAL_HALVING_DATE } from '@/game/era1/history'
import { cn } from '@/utils/cn'
import { btc, dateOf, int, usd } from './format'
import { LESSON_SUBJECT } from './lessonSubjects'
import { LessonBody } from './Lessons'

type Dispatch = (i: Input) => void

/** Een binnenkomend bericht, opgemaakt als mail op de mailinglijst */
function Message({ from, date, subject, whatIf, tone = 'fg', children }: { from: string; date: string; subject: string; whatIf?: boolean; tone?: 'fg' | 'fault' | 'btc'; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-bg/80 p-0 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="msg-subject"
    >
      <motion.article
        initial={{ y: 24 }}
        animate={{ y: 0 }}
        className={cn(
          'max-h-[92dvh] w-full max-w-xl overflow-y-auto border-t bg-bg-2 sm:border',
          tone === 'fault' ? 'border-fault' : tone === 'btc' ? 'border-btc' : 'border-line-strong',
        )}
      >
        <header className="border-b border-line px-5 py-3 font-mono text-[12px] leading-relaxed text-fg-3 sm:px-7">
          <p>
            <span className="text-fg-3">from:</span> <span className="text-fg-2">{from}</span>
          </p>
          <p>
            <span className="text-fg-3">date:</span> <span className="text-fg-2">{date}</span>
            {whatIf && <span className="ml-3 border border-fg-3 px-1.5 text-[10.5px] text-fg-2">wat als · geen historisch feit</span>}
          </p>
          <p id="msg-subject" className={cn('mt-1 text-[15px]', tone === 'fault' ? 'text-fault' : tone === 'btc' ? 'text-btc' : 'text-fg')}>
            <span className="text-fg-3">subject:</span> {subject}
          </p>
        </header>
        <div className="px-5 py-6 sm:px-7">{children}</div>
      </motion.article>
    </motion.div>
  )
}

const Body = ({ children }: { children: ReactNode }) => <div className="space-y-3 text-[15px] leading-relaxed text-fg-2">{children}</div>
const Actions = ({ children }: { children: ReactNode }) => <div className="mt-7 flex flex-wrap gap-3">{children}</div>

export function EventCard({ s, card, dispatch }: { s: State; card: Card; dispatch: Dispatch }) {
  const when = dateOf(s.t)
  if (card.type === 'history') {
    const h = HISTORY.find((x) => x.id === card.id)!
    if (h.id === 'deepbit')
      return (
        <Message from="bitcointalk.org" date={h.date} subject={h.title} tone="fault">
          <Body>
            <p>{h.text}</p>
            <p>De grootste pool groeit omdat hij groot is: grote pools betalen regelmatiger uit. Doe je mee met de oproep?</p>
          </Body>
          <Actions>
            <Button onClick={() => dispatch({ type: 'campaign', join: true })}>Deel de oproep</Button>
            <Button variant="ghost" onClick={() => dispatch({ type: 'campaign', join: false })}>
              Laat het aan anderen over
            </Button>
          </Actions>
        </Message>
      )
    if (h.id === 'satoshi')
      return (
        <Message from="satoshi@vistomail.com" date={h.date} subject="Ik ga verder met andere dingen" tone="btc">
          <Body>
            <p>{h.text}</p>
            <p className="text-fg">Satoshi vertrekt. Jij blijft, als een van de vele mensen die een node draaien.</p>
          </Body>
          <div className="mt-6 grid gap-4 font-mono text-[12.5px] sm:grid-cols-2">
            <div>
              <p className="text-fault">wat je achterlaat</p>
              <ul className="mt-2 space-y-1.5 text-fg-2">
                <li className="line-through decoration-fault/70">Satoshi’s {btc(s.btc)} BTC</li>
                <li className="line-through decoration-fault/70">het alarmbericht naar alle nodes</li>
                <li className="line-through decoration-fault/70">je naam als bedenker</li>
              </ul>
            </div>
            <div>
              <p className="text-btc">wat je houdt</p>
              <ul className="mt-2 space-y-1.5 text-fg">
                <li>één GPU en $1.500</li>
                <li>je eigen node</li>
                <li>je stem op het forum</li>
              </ul>
            </div>
          </div>
          <p className="mt-6 text-[15px] leading-relaxed text-fg-2">
            Niemand kan nu nog de regels veranderen, ook jij niet. Je kunt alleen anderen overtuigen. <span className="text-fg">Precies zoals het bedoeld was.</span>
          </p>
          <Actions>
            <Button onClick={() => dispatch({ type: 'dismiss' })}>Ga verder zonder Satoshi</Button>
          </Actions>
        </Message>
      )
    const from = h.id === 'pizza' || h.id === 'gpu' || h.id === 'pools' ? 'bitcointalk.org' : h.id === 'slashdot' ? 'slashdot.org' : h.id === 'overflow' ? 'jgarzik (bitcointalk.org)' : 'nieuws'
    return (
      <Message from={from} date={h.date} subject={h.title} tone={h.id === 'overflow' || h.id === 'goxhack' ? 'fault' : 'fg'}>
        <Body>
          <p>{h.text}</p>
          {h.id === 'overflow' && <p className="text-fg">Schrijf de reparatie en zorg dat genoeg miners upgraden voordat de foute keten wint. Je hebt 36 uur.</p>}
          {h.id === 'gpu' && <p className="text-fg">Vanaf nu kun je GPU’s kopen. Iedereen anders ook.</p>}
          {h.id === 'pools' && <p className="text-fg">Je kunt nu bij een pool minen, of een eigen pool beginnen (reputatie 3 en $500).</p>}
          {h.id === 'fpga' && <p className="text-fg">Vanaf nu kun je FPGA’s kopen.</p>}
        </Body>
        <Actions>
          <Button onClick={() => dispatch({ type: 'dismiss' })}>{h.id === 'overflow' ? 'Naar de crisis' : 'Verder'}</Button>
        </Actions>
      </Message>
    )
  }
  if (card.type === 'mallory') {
    const q = card.q
    const options = [1, 3, 6].map((z) => ({ z, p: malloryChance(q, z) }))
    return (
      <Message from="mallory" date={when} subject="Ik huur rekenkracht. Jouw exchange is de volgende." whatIf tone="fault">
        <Body>
          <p>
            Mallory heeft <span className="tnum text-fg">{Math.round(q * 100)}%</span> van de rekenkracht gehuurd. Ze betaalt de exchange, wacht tot die uitbetaalt en probeert dan een geheime, langere keten te publiceren
            waarin ze die betaling nooit deed.
          </p>
          <p>Hoeveel bevestigingen moet de exchange afwachten? Meer is veiliger, maar gebruikers vinden wachten vervelend: de groei remt een tijdje af.</p>
        </Body>
        <div className="mt-6 grid gap-2 sm:grid-cols-3">
          {options.map((o) => (
            <button
              key={o.z}
              onClick={() => dispatch({ type: 'confirmations', z: o.z })}
              className="group border border-line-strong px-4 py-3 text-left transition-colors hover:border-btc focus-visible:border-btc"
            >
              <div className="font-mono text-[13px] text-fg">
                {o.z} bevestiging{o.z > 1 ? 'en' : ''}
              </div>
              <div className={cn('tnum mt-1 font-mono text-[22px]', o.p > 0.1 ? 'text-fault' : o.p > 0.02 ? 'text-[#e0642f]' : 'text-btc')}>{pct(o.p)}</div>
              <div className="font-mono text-[11px] text-fg-3">{o.z === 1 ? '~10 minuten wachten' : o.z === 3 ? 'groei −20%, 45 dagen' : 'groei −50%, 45 dagen'}</div>
            </button>
          ))}
        </div>
        <p className="mt-4 font-mono text-[11px] text-fg-3">kans dat Mallory slaagt, volgens §11 van de whitepaper</p>
      </Message>
    )
  }
  if (card.type === 'danger')
    return (
      <Message from="netwerkmonitor" date={when} subject={card.clock ? `${card.name} heeft meer dan de helft` : `${card.name} nadert de helft`} tone="fault">
        <Body>
          <p>
            <span className="tnum text-fg">{card.name}</span> heeft <span className="tnum text-fault">{Math.round(card.share * 100)}%</span> van alle rekenkracht.
          </p>
          {card.clock ? (
            <p className="text-fg">De klok loopt. Blijft het {TAKEOVER_DAYS} dagen zo, dan kan {card.name} betalingen terugdraaien en blokken weigeren. Dan is het netwerk niet meer vrij.</p>
          ) : (
            <p>Boven de 50% kan één partij betalingen terugdraaien. Waarschuw de community, begin een eigen pool, of begrens je eigen pool als die het probleem is.</p>
          )}
        </Body>
        <Actions>
          <Button onClick={() => dispatch({ type: 'dismiss' })}>Begrepen</Button>
        </Actions>
      </Message>
    )
  if (card.type === 'lesson')
    return (
      <Message from="zo werkt het" date={when} subject={LESSON_SUBJECT[card.lesson.id]} tone="btc">
        <LessonBody lesson={card.lesson} />
        <Actions>
          <Button onClick={() => dispatch({ type: 'dismiss' })}>Verder spelen</Button>
        </Actions>
      </Message>
    )
  return (
    <Message from="netwerkmonitor" date={when} subject={card.title} tone={card.tone}>
      <Body>
        <p>{card.text}</p>
      </Body>
      <Actions>
        <Button onClick={() => dispatch({ type: 'dismiss' })}>Verder</Button>
      </Actions>
    </Message>
  )
}

/** Startscherm van het tijdperk */
export function Intro({ onStart }: { onStart: () => void }) {
  return (
    <section className="mx-auto flex max-w-2xl flex-1 flex-col justify-center px-5 py-10">
      <p className="font-mono text-[12px] text-fg-3">tijdperk 1 van 5 · hoofdstuk 03 proof of work</p>
      <h1 className="mt-4 text-[clamp(2.6rem,9vw,5.2rem)] font-semibold leading-[0.95] tracking-[-0.01em] text-fg">Wapenwedloop</h1>
      <p className="mt-2 font-mono text-[15px] text-fg-2">januari 2010 tot de eerste halving</p>
      <p className="mt-8 max-w-xl text-[17px] leading-relaxed text-fg-2">
        Een paar honderd mensen gebruiken Bitcoin. Straks komen videokaarten, pools, een bug die 184 miljard munten maakt, en een miljoen nieuwe miners. Houd het netwerk vrij tot blok 210.000.
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="font-mono text-[12px] text-fault">je verliest als</p>
          <ul className="mt-2 space-y-1.5 text-[14px] text-fg-2">
            <li>één partij {TAKEOVER_DAYS} dagen meer dan de helft heeft</li>
            <li>de foute keten van de overflow-bug wint</li>
            <li>de gebruikers weglopen</li>
          </ul>
        </div>
        <div>
          <p className="font-mono text-[12px] text-btc">topscore als</p>
          <ul className="mt-2 space-y-1.5 text-[14px] text-fg-2">
            <li>Mallory nooit slaagt</li>
            <li>niemand ooit boven de 50% komt</li>
            <li>{int(USERS_GOAL)} mensen Bitcoin gebruiken</li>
            <li>jij zelf {int(BTC_GOAL / 1e8)} BTC hebt</li>
          </ul>
        </div>
      </div>
      <div className="mt-10">
        <Button size="lg" onClick={onStart} autoFocus>
          Begin in januari 2010
        </Button>
      </div>
    </section>
  )
}

const REASON: Record<string, { title: string; text: string }> = {
  takeover: {
    title: 'Eén partij nam het netwerk over.',
    text: 'Met meer dan de helft van de rekenkracht kan een pool betalingen terugdraaien en blokken van anderen negeren. Het netwerk werkt nog, maar het is niet meer vrij.',
  },
  overflow: {
    title: 'De foute keten won.',
    text: 'Er bestaan nu 184 miljard bitcoins. De belofte van 21 miljoen is gebroken. In het echt was de reparatie er binnen vijf uur en upgradede bijna iedereen meteen.',
  },
  collapse: { title: 'Iedereen is weg.', text: 'Na te veel geslaagde aanvallen vertrouwt niemand Bitcoin nog.' },
}

/** Einde: gewonnen (met score) of verloren (met de les) */
export function End({ s, onRetry }: { s: State; onRetry: () => void }) {
  if (s.status === 'lost') {
    const r = REASON[s.loseReason ?? 'takeover']
    return (
      <section className="mx-auto flex max-w-2xl flex-1 flex-col justify-center px-5 py-10" aria-live="polite">
        <p className="font-mono text-[12px] text-fault">
          verloren op {dateOf(s.t)} · wat als, geen historisch feit
        </p>
        <h1 className="mt-4 text-balance text-[clamp(2rem,6vw,3.4rem)] font-semibold leading-tight text-fg">{r.title}</h1>
        <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-fg-2">{r.text}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button size="lg" onClick={onRetry} icon={<RotateCcw size={14} />}>
            Opnieuw vanaf januari 2010
          </Button>
          <Link to="/chapters" className="inline-flex h-14 items-center px-4 font-mono text-[13px] text-fg-2 hover:text-btc">
            naar de hoofdstukken
          </Link>
        </div>
      </section>
    )
  }
  const r = rating(s)
  const regret = soldAtPeak(s)
  const rows = [
    { ok: r.safe, text: 'Mallory slaagde nooit' },
    { ok: r.decentral, text: `Niemand kwam boven de 50% (hoogste: ${Math.round(s.peakShare * 100)}%)` },
    { ok: r.users, text: `${int(s.users)} gebruikers (doel ${int(USERS_GOAL)})` },
    { ok: r.btc, text: `${btc(s.btc)} BTC eigen stapel (doel ${int(BTC_GOAL / 1e8)})` },
  ]
  return (
    <section className="mx-auto grid max-w-4xl flex-1 items-center gap-10 px-5 py-10 sm:grid-cols-[auto_1fr]" aria-live="polite">
      <div className="flex h-44 w-44 items-center justify-center rounded-full border-[10px] border-btc sm:h-56 sm:w-56" aria-label={`Score ${r.grade}`}>
        <span className="font-mono text-[6rem] leading-none text-btc sm:text-[8rem]">{r.grade}</span>
      </div>
      <div>
        <p className="font-mono text-[12px] text-btc">blok 210.000 · de beloning is nu 25 BTC · echt: {REAL_HALVING_DATE}</p>
        <h1 className="mt-3 text-balance text-[clamp(1.8rem,5vw,3rem)] font-semibold leading-tight text-fg">Het netwerk heeft de eerste halving gehaald.</h1>
        <ul className="mt-6 space-y-2">
          {rows.map((x) => (
            <li key={x.text} className="flex items-start gap-3 text-[15px]">
              {x.ok ? <Check size={18} className="mt-0.5 shrink-0 text-btc" /> : <X size={18} className="mt-0.5 shrink-0 text-fault" />}
              <span className={x.ok ? 'text-fg' : 'text-fg-2'}>{x.text}</span>
            </li>
          ))}
        </ul>
        {regret > 1000 && (
          <p className="mt-6 max-w-lg text-[14px] text-fg-3">
            Je verkocht onderweg {btc(s.sold.reduce((a, x) => a + x.btc, 0))} BTC voor {usd(s.sold.reduce((a, x) => a + x.usd, 0))}. Op 8 juni 2011 waren die {usd(regret)} waard.
          </p>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" onClick={onRetry} icon={<RotateCcw size={14} />}>
            Nog een keer
          </Button>
          <Link to="/chapters" className="inline-flex h-14 items-center px-4 font-mono text-[13px] text-fg-2 hover:text-btc">
            tijdperk 2 volgt · naar de hoofdstukken
          </Link>
        </div>
      </div>
    </section>
  )
}
