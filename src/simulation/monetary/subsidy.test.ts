import { blockSubsidySats, formatSatsAsBTC, issuedSupplySats, SATS_PER_BTC } from './subsidy'

describe('block subsidy (protocolregels)', () => {
  it('genesis block heeft 50 BTC subsidy', () => {
    expect(blockSubsidySats(0)).toBe(50 * SATS_PER_BTC)
  })
  it('eerste halving bij block 210.000', () => {
    expect(blockSubsidySats(209_999)).toBe(50 * SATS_PER_BTC)
    expect(blockSubsidySats(210_000)).toBe(25 * SATS_PER_BTC)
  })
  it('historische halvings', () => {
    expect(blockSubsidySats(420_000)).toBe(1_250_000_000)
    expect(blockSubsidySats(630_000)).toBe(625_000_000)
    expect(blockSubsidySats(840_000)).toBe(312_500_000)
  })
  it('na 64 halvings is de subsidy 0', () => {
    expect(blockSubsidySats(64 * 210_000)).toBe(0)
  })
  it('totale uitgifte blijft onder 21 miljoen BTC', () => {
    const total = issuedSupplySats(64 * 210_000)
    expect(total).toBeLessThanOrEqual(21_000_000 * SATS_PER_BTC)
    expect(total).toBe(2_099_999_997_690_000) // bekende exacte maximale subsidy-som
  })
  it('uitgifte na de eerste blocks', () => {
    expect(issuedSupplySats(0)).toBe(50 * SATS_PER_BTC)
    expect(issuedSupplySats(9)).toBe(500 * SATS_PER_BTC)
  })
  it('formatteert zonder floating-point', () => {
    expect(formatSatsAsBTC(312_500_000)).toBe('3,125')
    expect(formatSatsAsBTC(5_000_000_000)).toBe('50')
  })
})
