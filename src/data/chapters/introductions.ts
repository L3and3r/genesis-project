import type { LearningLevel } from '@/store/settingsStore'

/**
 * Volledige hoofdstukintroducties per leerniveau (Sprint 1 §8).
 * In sprint 1 alleen voor 00 en 01; de rest toont het framework met metadata.
 */
export interface LevelContent {
  story: string[]
  goals: string[]
}

export interface ChapterIntroduction {
  id: string
  /** Korte openingszin boven het verhaal */
  hook: string
  levels: Record<LearningLevel, LevelContent>
  /** Waar de start-knop naartoe gaat; null = inhoud volgt in een latere sprint */
  startRoute: string | null
  /** Toelichting als de inhoud nog niet speelbaar is */
  plannedIn?: string
  sources?: Array<{ label: string; url: string }>
}

export const INTRODUCTIONS: Record<string, ChapterIntroduction> = {
  '00': {
    id: '00',
    hook: 'Iemand moet de administratie bijhouden. Toch?',
    startRoute: '/before-bitcoin',
    levels: {
      beginner: {
        story: [
          'Stel dat je geld online wilt versturen. Een digitaal bestand kun je eindeloos kopiëren. Wat houdt iemand dan tegen om hetzelfde geld twee keer uit te geven?',
          'Tot 2008 was het antwoord altijd hetzelfde: een bank of betaalbedrijf houdt bij wie wat heeft. Dat werkt — zolang je die partij vertrouwt.',
        ],
        goals: [
          'Uitleggen waarom digitaal geld altijd een tussenpersoon nodig had',
          'Begrijpen wat "dubbel uitgeven" betekent',
          'Zien hoeveel macht de partij heeft die de administratie bijhoudt',
        ],
      },
      intermediate: {
        story: [
          'Een digitale betaling is een wijziging in een grootboek. Om dubbel uitgeven te voorkomen moet iemand saldi controleren én de volgorde van transacties vastleggen.',
          'In het traditionele systeem doet één centrale partij dat. Zij beheert het grootboek, kan transacties weigeren of terugdraaien en ziet elke betaling.',
        ],
        goals: [
          'Het grootboek herkennen als kern van elk betaalsysteem',
          'De rol van de centrale partij bij controle en volgorde beschrijven',
          'Uitleggen waarom kopieerbaarheid het eigenlijke probleem is',
        ],
      },
      'deep-dive': {
        story: [
          'Het double-spending-probleem is in de kern een ordeningsprobleem: zonder een gezaghebbende volgorde kunnen twee tegenstrijdige transacties allebei geldig lijken.',
          'DigiCash van David Chaum loste dat op met een centrale uitgever. b-money (Wei Dai) en Bit Gold (Nick Szabo) beschreven gedecentraliseerde varianten, maar werden nooit volledig gebouwd. Na de financiële crisis van 2008 werd de vraag urgenter: wie houdt de administratie bij, en waarom zouden we die partij vertrouwen?',
        ],
        goals: [
          'Double spending formuleren als probleem van ordening en consensus',
          'Ontwerpen vóór Bitcoin vergelijken en hun zwakke plek benoemen',
          'Vertrouwen zien als een ontwerpkeuze met kosten',
        ],
      },
    },
  },
  '01': {
    id: '01',
    hook: 'Negen pagina’s. Geen bank. Een nieuw soort geld.',
    startRoute: '/level/1',
    sources: [{ label: 'Bitcoin whitepaper (Nakamoto, 2008)', url: 'https://bitcoin.org/bitcoin.pdf' }],
    levels: {
      beginner: {
        story: [
          'Op 31 oktober 2008 stuurt iemand die zich Satoshi Nakamoto noemt een kort document naar een mailinglijst over cryptografie: "Bitcoin: A Peer-to-Peer Electronic Cash System".',
          'Het idee: geld dat mensen rechtstreeks aan elkaar kunnen betalen, zonder bank ertussen. In dit hoofdstuk ben jij Satoshi en leg je de wereld uit hoe dat kan.',
        ],
        goals: [
          'Het idee van peer-to-peer geld in je eigen woorden uitleggen',
          'Weten wie Satoshi Nakamoto is — en wat we níet weten',
          'De belangrijkste bouwstenen van Bitcoin herkennen',
        ],
      },
      intermediate: {
        story: [
          'De whitepaper combineert bestaande bouwstenen tot iets nieuws. Digitale handtekeningen bepalen wie geld mag uitgeven. Een openbare keten van tijdstempels legt de volgorde vast. Proof-of-work maakt het herschrijven van die geschiedenis duur.',
          'Een netwerk van gelijkwaardige deelnemers houdt de keten bij, en beloningen zorgen dat eerlijk meedoen loont.',
        ],
        goals: [
          'Een transactie zien als keten van digitale handtekeningen',
          'De timestamp server en proof-of-work uitleggen',
          'Begrijpen waarom de keten met het meeste werk telt',
        ],
      },
      'deep-dive': {
        story: [
          'Het document telt negen pagina’s en twaalf secties: van Transactions, Timestamp Server en Proof-of-Work tot Privacy, Calculations en Conclusion.',
          'De kernclaim: zolang eerlijke nodes samen meer rekenkracht hebben dan een aanvaller, groeit de eerlijke keten het snelst. De kans dat een aanvaller een achterstand van z blokken inhaalt, neemt exponentieel af naarmate z groter wordt (sectie 11).',
        ],
        goals: [
          'De opbouw van de whitepaper sectie voor sectie volgen',
          'Incentives begrijpen als onderdeel van de beveiliging',
          'De aanvalskansberekening uit sectie 11 interpreteren',
        ],
      },
    },
  },
}

/** De twaalf secties van de whitepaper (bitcoin.org/bitcoin.pdf). */
export const WHITEPAPER_SECTIONS = [
  'Introduction',
  'Transactions',
  'Timestamp Server',
  'Proof-of-Work',
  'Network',
  'Incentive',
  'Reclaiming Disk Space',
  'Simplified Payment Verification',
  'Combining and Splitting Value',
  'Privacy',
  'Calculations',
  'Conclusion',
]
