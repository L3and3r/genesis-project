import { describe, expect, it } from 'vitest'
import { playOut, type BotId } from './bots'
import { rating } from './engine'

/**
 * Meetbare uitdaging (PLAN-SPRINT3). Computerspelers over 30 seeds:
 * - niets doen, alleen wegklikken of hebzuchtig spelen: je verliest;
 * - alleen waarschuwen is niet genoeg;
 * - wie alle middelen inzet, wint, en haalt meestal maar niet altijd de topscore.
 */
const N = 30
function results(bot: BotId) {
  const out = { lost: 0, won: 0, S: 0 }
  for (let seed = 1; seed <= N; seed++) {
    const s = playOut(bot, seed)
    if (s.status === 'lost') out.lost++
    if (s.status === 'won') {
      out.won++
      if (rating(s).grade === 'S') out.S++
    }
  }
  return out
}

describe('tijdperk 1 · balans', () => {
  it('niets doen verliest (overflow-bug)', () => {
    expect(results('passive').lost).toBeGreaterThanOrEqual(N * 0.95)
  })
  it('alleen kaarten wegklikken verliest (overname)', () => {
    expect(results('idle').lost).toBeGreaterThanOrEqual(N * 0.95)
  })
  it('hebzuchtig spelen verliest', () => {
    expect(results('greedy').lost).toBeGreaterThanOrEqual(N * 0.95)
  })
  it('alleen waarschuwen is niet genoeg', () => {
    expect(results('warner').lost).toBeGreaterThanOrEqual(N * 0.8)
  })
  it('zonder eigen pool haal je nooit de topscore', () => {
    expect(results('frugal').S).toBe(0)
  })
  it('met alle middelen win je, en de topscore is niet gegarandeerd', () => {
    const r = results('smart')
    expect(r.won).toBeGreaterThanOrEqual(N * 0.9)
    expect(r.S).toBeGreaterThanOrEqual(N * 0.4)
    expect(r.S).toBeLessThan(N)
  })
}, 300_000)
