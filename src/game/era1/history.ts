/**
 * Tijdperk 1 · Wapenwedloop (2010–2012): historische ijkpunten.
 * Alles hier is controleerbaar; spelregels staan in engine.ts.
 *
 * Bronnen:
 * - Bitcoin Wiki, 2010 en 2011: https://en.bitcoin.it/wiki/2010 · https://en.bitcoin.it/wiki/2011
 * - Value overflow incident: https://en.bitcoin.it/wiki/CVE-2010-5139
 * - Eerste pool-blok (Slush, 97.834, 16 dec 2010): https://www.blockchain.com/explorer/blocks/btc/97834
 * - DeepBit nadert 50%, mei 2011: https://bitcointalk.org/index.php?topic=8653.0
 * - Koersen 2011–2012: https://bitcoinmagazine.com/guides/bitcoin-price-history
 */

/** Minuten sinds 1 januari 2010 00:00 UTC (het begin van dit tijdperk). */
export const D = (y: number, m: number, d: number, h = 0, min = 0) =>
  Math.round((Date.UTC(y, m - 1, d, h, min) - Date.UTC(2010, 0, 1)) / 60_000)

export const DAY = 24 * 60

/** Echte stand op 1 januari 2010 (Bitcoin Wiki, 2010: eerste blok van het jaar 32.490, difficulty 1,18). */
export const START_HEIGHT = 32_490
export const START_DIFFICULTY = 1.18

/** De eerste halving: blok 210.000, in het echt op 28 november 2012. */
export const HALVING_HEIGHT = 210_000
export const REAL_HALVING_DATE = '28 november 2012'

/**
 * Koers in dollars, alleen bijgewerkt bij mijlpalen (besluit 16 nov 2026).
 * `approx`: bedrag is een afgeronde marktprijs rond die datum, geen exacte slotkoers.
 */
export interface PricePoint {
  at: number
  usd: number
  label: string
  approx: boolean
}
export const PRICES: PricePoint[] = [
  { at: D(2010, 1, 1), usd: 1 / 1309, label: 'Laatst bekende ruil (okt 2009): $1 voor 1.309 BTC', approx: false },
  { at: D(2010, 5, 22), usd: 41 / 10_000, label: 'Pizza Day: 10.000 BTC voor twee pizza’s (~$41)', approx: true },
  { at: D(2010, 7, 18), usd: 0.07, label: 'Mt. Gox opent', approx: true },
  { at: D(2010, 12, 31), usd: 0.3, label: 'Eind 2010', approx: true },
  { at: D(2011, 2, 9), usd: 1, label: 'Dollarpariteit op Mt. Gox', approx: false },
  { at: D(2011, 6, 8), usd: 31.91, label: 'Piek van de eerste bubbel', approx: false },
  { at: D(2011, 6, 19), usd: 15, label: 'Mt. Gox gehackt, koers stort in', approx: true },
  { at: D(2011, 11, 19), usd: 2, label: 'Dieptepunt na de bubbel', approx: true },
  { at: D(2012, 1, 1), usd: 5, label: 'Begin 2012', approx: true },
  { at: D(2012, 8, 16), usd: 13.5, label: 'Hoogste punt van 2012', approx: true },
  { at: D(2012, 11, 28), usd: 12.35, label: 'Rond de eerste halving', approx: true },
]
export const priceAt = (t: number) => {
  let p = PRICES[0]
  for (const x of PRICES) if (x.at <= t) p = x
  return p
}

/** Hardware. Rekenkracht in GH/s, stroom in watt. Orde van grootte per klasse (educatieve vereenvoudiging). */
export type HardwareId = 'cpu' | 'gpu' | 'fpga'
export interface Hardware {
  id: HardwareId
  name: string
  ghs: number
  watt: number
  price: number
  /** Vanaf wanneer te koop */
  from: number
}
export const HARDWARE: Record<HardwareId, Hardware> = {
  cpu: { id: 'cpu', name: 'CPU', ghs: 0.002, watt: 100, price: 400, from: D(2010, 1, 1) },
  // Bitcoin Wiki 2010: 1 okt 2010 de eerste openbare OpenCL-miner
  gpu: { id: 'gpu', name: 'GPU', ghs: 0.3, watt: 200, price: 400, from: D(2010, 10, 1) },
  fpga: { id: 'fpga', name: 'FPGA', ghs: 0.4, watt: 20, price: 550, from: D(2011, 9, 1) },
}
/** Stroomprijs in dollar per kWh (aanname). */
export const KWH_PRICE = 0.15
export const dollarsPerDay = (h: Hardware) => (h.watt * 24 * KWH_PRICE) / 1000

/** Gebeurtenissen met een vaste datum. */
export type HistoryId =
  | 'pizza'
  | 'slashdot'
  | 'overflow'
  | 'gpu'
  | 'pools'
  | 'satoshi'
  | 'parity'
  | 'deepbit'
  | 'peak'
  | 'goxhack'
  | 'fpga'
export interface HistoryEvent {
  id: HistoryId
  at: number
  date: string
  title: string
  text: string
}
export const HISTORY: HistoryEvent[] = [
  { id: 'pizza', at: D(2010, 5, 22), date: '22 mei 2010', title: 'Pizza Day', text: 'Laszlo Hanyecz betaalt 10.000 BTC voor twee pizza’s. Voor het eerst heeft bitcoin een prijs in iets wat je kunt eten.' },
  { id: 'slashdot', at: D(2010, 7, 11), date: '11 juli 2010', title: 'Slashdot schrijft over Bitcoin', text: 'Duizenden techneuten lezen erover. Een paar dagen later stijgt de difficulty met een factor vier, de grootste stap ooit.' },
  { id: 'overflow', at: D(2010, 8, 15, 17, 45), date: '15 augustus 2010', title: 'Blok 74.638: 184 miljard BTC', text: 'Iemand misbruikt een fout in de code: twee uitgaven van elk 92 miljard BTC. De regel van 21 miljoen is gebroken.' },
  { id: 'gpu', at: D(2010, 10, 1), date: '1 oktober 2010', title: 'Minen met een videokaart', text: 'De eerste openbare GPU-miner is uit. Een videokaart rekent honderd keer zo snel als een processor.' },
  { id: 'pools', at: D(2010, 12, 16), date: '16 december 2010', title: 'De eerste pool vindt een blok', text: 'Slush laat miners samenwerken en de beloning delen. Elke dag een beetje, in plaats van maanden niets.' },
  { id: 'satoshi', at: D(2010, 12, 12, 18), date: '12 december 2010', title: 'Satoshi’s laatste bericht', text: '“There’s more work to do on DoS…” Daarna blijft het stil. In april 2011 schrijft hij nog dat hij “verder is gegaan met andere dingen”.' },
  { id: 'parity', at: D(2011, 2, 9), date: '9 februari 2011', title: 'Eén bitcoin is één dollar', text: 'Op Mt. Gox kost een bitcoin voor het eerst een dollar. Er valt nu echt iets te stelen.' },
  { id: 'deepbit', at: D(2011, 5, 17), date: 'mei 2011', title: 'Eén pool nadert de helft', text: 'Op het forum: “You are threatening Bitcoin’s security. Move to other pools.”' },
  { id: 'peak', at: D(2011, 6, 8), date: '8 juni 2011', title: 'De eerste bubbel', text: 'Een bitcoin kost $31,91. Iedereen wil minen.' },
  { id: 'goxhack', at: D(2011, 6, 19), date: '19 juni 2011', title: 'Mt. Gox gehackt', text: 'Een gestolen account dumpt bitcoins; de koers op Mt. Gox zakt even naar 1 cent. Het vertrouwen krijgt een klap.' },
  { id: 'fpga', at: D(2011, 9, 1), date: 'najaar 2011', title: 'FPGA’s', text: 'Programmeerbare chips: niet sneller dan een videokaart, maar tien keer zuiniger.' },
]

/** Feiten van de overflow-race (Bitcoin Wiki CVE-2010-5139). */
export const OVERFLOW = {
  badBlock: 74_638,
  /** De goede keten haalde de foute in bij dit blok */
  overtakeBlock: 74_691,
  realFixHours: 5,
  realOvertakeHours: 15,
}
