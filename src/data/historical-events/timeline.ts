import type { DataOrigin, EventCategory } from '@/types/data'

/**
 * Historische gebeurtenissen — eerste selectie (Sprint 1 §5).
 * Datums in UTC. Gescheiden van simulatiedata (TO §2.3).
 * Status: inhoudelijk opgesteld, nog niet extern gereviewd (zie README).
 */
export interface SourceReference {
  label: string
  url: string
}

export interface HistoricalEvent {
  id: string
  /** ISO-datum, UTC */
  date: string
  title: string
  category: EventCategory
  origin: DataOrigin
  blockHeight?: number
  /** Korte beschrijving, beginnersniveau */
  description: string
  /** Wat het technisch betekent */
  technicalExplanation: string
  sourceReferences: SourceReference[]
}

const SRC = {
  whitepaper: { label: 'Bitcoin whitepaper (Nakamoto, 2008)', url: 'https://bitcoin.org/bitcoin.pdf' },
  chainparams: {
    label: 'Bitcoin Core — chainparams.cpp',
    url: 'https://github.com/bitcoin/bitcoin/blob/master/src/kernel/chainparams.cpp',
  },
  subsidy: {
    label: 'Bitcoin Core — GetBlockSubsidy (validation.cpp)',
    url: 'https://github.com/bitcoin/bitcoin/blob/master/src/validation.cpp',
  },
  pizza: { label: 'BitcoinTalk — "Pizza for bitcoins?"', url: 'https://bitcointalk.org/index.php?topic=137.0' },
  bip141: { label: 'BIP 141 — Segregated Witness', url: 'https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki' },
  bip340: { label: 'BIP 340 — Schnorr signatures', url: 'https://github.com/bitcoin/bips/blob/master/bip-0340.mediawiki' },
  bip341: { label: 'BIP 341 — Taproot', url: 'https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki' },
}

const halving = (
  n: number,
  date: string,
  height: number,
  from: string,
  to: string,
): HistoricalEvent => ({
  id: `halving-${n}`,
  date,
  title: ['First', 'Second', 'Third', 'Fourth'][n - 1] + ' Halving',
  category: 'economic',
  origin: 'historical',
  blockHeight: height,
  description: `Bij block ${height.toLocaleString('nl-NL')} halveert de nieuwe uitgifte per block automatisch: van ${from} naar ${to} BTC. Niemand hoeft daarvoor een besluit te nemen.`,
  technicalExplanation:
    'De block subsidy staat vast in de consensusregels: 50 BTC, gehalveerd na elke 210.000 blocks. Bitcoin Core rekent dit uit in satoshis met een bitshift, dus zonder afrondingsfouten. Een block dat meer uitgeeft, wordt door elke node geweigerd.',
  sourceReferences: [SRC.subsidy],
})

export const HISTORICAL_EVENTS: HistoricalEvent[] = [
  {
    id: 'whitepaper',
    date: '2008-10-31',
    title: 'Bitcoin Whitepaper published',
    category: 'historical',
    origin: 'historical',
    description:
      'Satoshi Nakamoto stuurt het document "Bitcoin: A Peer-to-Peer Electronic Cash System" naar een cryptografie-mailinglijst. Negen pagina’s die beschrijven hoe digitaal geld kan werken zonder bank of andere tussenpersoon.',
    technicalExplanation:
      'Het ontwerp combineert digitale handtekeningen (wie mag geld uitgeven), een tijdstempelketen met proof-of-work (in welke volgorde gebeurde het) en een open peer-to-peer-netwerk (iedereen kan controleren). Samen lossen ze het double-spending-probleem op zonder vertrouwde derde partij.',
    sourceReferences: [SRC.whitepaper],
  },
  {
    id: 'genesis',
    date: '2009-01-03',
    title: 'Genesis Block mined',
    category: 'historical',
    origin: 'historical',
    blockHeight: 0,
    description:
      'Het eerste block van de Bitcoin-blockchain. In de data zit een krantenkop van die dag: "The Times 03/Jan/2009 Chancellor on brink of second bailout for banks".',
    technicalExplanation:
      'Block 0 heeft geen voorganger: het veld met de vorige block-hash bestaat uit nullen. Het block staat vast in de software van elke node. De beloning van 50 BTC uit dit block kan door een eigenaardigheid in de code nooit worden uitgegeven.',
    sourceReferences: [SRC.chainparams, SRC.whitepaper],
  },
  {
    id: 'pizza',
    date: '2010-05-22',
    title: 'Bitcoin Pizza Day',
    category: 'economic',
    origin: 'historical',
    description:
      'Programmeur Laszlo Hanyecz betaalt 10.000 BTC aan iemand die twee pizza’s voor hem bestelt. Het is de eerste bekende aankoop van een fysiek product met bitcoin.',
    technicalExplanation:
      'Een gewone on-chain transactie, maar economisch een kantelpunt: bitcoin krijgt een prijs in de echte wereld. Daarmee wordt het meer dan een experiment tussen cryptografen.',
    sourceReferences: [SRC.pizza],
  },
  halving(1, '2012-11-28', 210_000, '50', '25'),
  halving(2, '2016-07-09', 420_000, '25', '12,5'),
  {
    id: 'segwit',
    date: '2017-08-24',
    title: 'SegWit activation',
    category: 'technology',
    origin: 'historical',
    blockHeight: 481_824,
    description:
      'Na jarenlange discussie over hoe Bitcoin moet groeien, wordt Segregated Witness geactiveerd. De handtekeningen van een transactie worden apart van de rest opgeslagen.',
    technicalExplanation:
      'SegWit (BIP 141) is een soft fork: oude nodes blijven geldig meedraaien. Het lost transaction malleability op, vervangt de block size-limiet door block weight (max. 4 miljoen weight units) en maakt betrouwbare tweede lagen zoals het Lightning Network mogelijk.',
    sourceReferences: [SRC.bip141],
  },
  halving(3, '2020-05-11', 630_000, '12,5', '6,25'),
  {
    id: 'taproot',
    date: '2021-11-14',
    title: 'Taproot activation',
    category: 'technology',
    origin: 'historical',
    blockHeight: 709_632,
    description:
      'De grootste protocolupgrade sinds SegWit. Complexe betaalvoorwaarden worden goedkoper en zien er op de blockchain hetzelfde uit als een gewone betaling.',
    technicalExplanation:
      'Taproot (BIP 340–342) introduceert Schnorr-handtekeningen en een nieuwe manier om scripts vast te leggen: alleen het pad dat daadwerkelijk wordt gebruikt, komt on-chain. Dat verbetert privacy en efficiëntie. Ook dit was een soft fork.',
    sourceReferences: [SRC.bip341, SRC.bip340],
  },
  halving(4, '2024-04-20', 840_000, '6,25', '3,125'),
  {
    id: 'today',
    date: '2026-11-12',
    title: 'Bitcoin today',
    category: 'historical',
    origin: 'protocol',
    description:
      'Bitcoin draait nog steeds volgens dezelfde kernregels als in 2009. De beloning per block is 3,125 BTC. De volgende halving staat ingepland bij block 1.050.000, naar verwachting in 2028.',
    technicalExplanation:
      'Wat hier vaststaat, zijn protocolregels: de halving-hoogte, de block subsidy en het maximum van net onder 21 miljoen BTC. Actuele netwerkcijfers zoals hashrate en aantal nodes haalt deze versie niet live op; in de Control Room zijn ze gemarkeerd als simulatie.',
    sourceReferences: [SRC.subsidy],
  },
]

export const TIMELINE_START = 2008
export const TIMELINE_END = 2026

/** Positie 0..1 op een lineaire tijdas (op dag nauwkeurig). */
export function timelinePosition(isoDate: string): number {
  const t = Date.parse(isoDate + 'T00:00:00Z')
  const a = Date.UTC(TIMELINE_START, 0, 1)
  const b = Date.UTC(TIMELINE_END, 11, 31)
  return Math.min(1, Math.max(0, (t - a) / (b - a)))
}

export const yearOf = (isoDate: string) => Number(isoDate.slice(0, 4))

/** Compatibele alias voor bestaande code (intro). */
export const TIMELINE = HISTORICAL_EVENTS
