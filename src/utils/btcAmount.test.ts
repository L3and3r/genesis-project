import { describe, expect, it } from 'vitest'
import { formatBtc, parseBtc } from './btcAmount'

describe('btcAmount', () => {
  it('parset komma en punt naar hele satoshis', () => {
    expect(parseBtc('0,3')).toBe(30_000_000)
    expect(parseBtc('0.3')).toBe(30_000_000)
    expect(parseBtc('1')).toBe(100_000_000)
    expect(parseBtc('0,00000001')).toBe(1)
    expect(parseBtc('21000000')).toBe(2_100_000_000_000_000)
  })
  it('weigert ongeldige invoer en meer dan 8 decimalen', () => {
    for (const bad of ['', 'abc', '-1', '0,000000001', '1,2,3', '.5']) expect(parseBtc(bad)).toBeNull()
  })
  it('0,1 + 0,2 is exact 0,3 (geen floating point)', () => {
    expect(parseBtc('0,1')! + parseBtc('0,2')!).toBe(parseBtc('0,3'))
  })
  it('formatteert vast en ingekort', () => {
    expect(formatBtc(30_000_000)).toBe('0,30000000')
    expect(formatBtc(30_000_000, { trim: true })).toBe('0,3')
    expect(formatBtc(100_000_000, { trim: true })).toBe('1')
    expect(formatBtc(-1)).toBe('−0,00000001')
  })
})
