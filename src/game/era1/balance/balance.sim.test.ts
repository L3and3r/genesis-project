import { test } from 'vitest'

/** Meetinstrument voor de balans. Alleen met N gezet: N=100 npx vitest run src/game/era1/balance --silent=false */
const ENV = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
import { playOut, type BotId } from '@/game/era1/bots'
import { rating, totalGhs, fmtBtc } from '@/game/era1/engine'

test.skipIf(!ENV.N)('balans', () => {
  const N = Number(ENV.N)
  for (const bot of ['passive', 'idle', 'warner', 'greedy', 'smart', 'frugal', 'expert'] as BotId[]) {
    const tally: Record<string, number> = {}
    let users = 0, btc = 0, peak = 0
    const btcs: number[] = []
    const crit = { safe: 0, decentral: 0, users: 0, btc: 0 }
    for (let seed = 1; seed <= N; seed++) {
      const s = playOut(bot, seed)
      const key = s.status === 'lost' ? `lost:${s.loseReason}` : `won:${rating(s).grade}`
      tally[key] = (tally[key] ?? 0) + 1
      users += s.users; btc += s.btc; peak += s.peakShare
      if (bot === 'smart') btcs.push(s.btc / 1e8)
      if (s.status === 'won') { const r = rating(s); for (const k of ['safe','decentral','users','btc'] as const) if (r[k]) crit[k]++ }
      if (seed === 1) console.log(bot, 'seed1', key, 'jaar', (s.t / 525600 + 2010).toFixed(2), 'users', Math.round(s.users), 'TH', (totalGhs(s)/1000).toFixed(2), 'diff', Math.round(s.difficulty), 'btc', fmtBtc(s.btc), 'peak', s.peakShare.toFixed(2), 'attacks', JSON.stringify(s.attacks.map(a=>[a.z,a.q.toFixed(2),a.p.toFixed(3),a.success])), 'halving', s.halvingAt && (s.halvingAt/525600+2010).toFixed(2))
    }
    console.log(bot, JSON.stringify(tally), 'gem users', Math.round(users / N), 'gem btc', (btc / N / 1e8).toFixed(0), 'gem piek', (peak / N).toFixed(2), 'criteria', JSON.stringify(crit))
    if (bot === 'smart') { btcs.sort((a,b)=>a-b); console.log('smart btc p25/p50/p75/p90', [0.25,0.5,0.75,0.9].map(q=>Math.round(btcs[Math.floor(q*btcs.length)])).join('/')) }
  }
}, 600_000)
