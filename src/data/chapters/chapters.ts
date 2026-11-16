/**
 * Hoofdstukmetadata (FO §1.4, Sprint 1 §7).
 * Alleen 00 en 01 hebben in sprint 1 een volledige introductie.
 */
export interface ChapterMeta {
  id: string // "00".."09"
  title: string
  /** Periode of datum zoals getoond */
  period: string
  /** Virtueel jaar voor de Control Room */
  year: number
  intro: string
  /** Geschatte speelduur in minuten */
  minutes: number
  /** Visualisatiemotief voor de tegel */
  motif: 'ledger' | 'paper' | 'genesis' | 'hash' | 'difficulty' | 'supply' | 'adoption' | 'scaling' | 'lightning' | 'network'
}

export const CHAPTERS: ChapterMeta[] = [
  { id: '00', title: 'Before Bitcoin', period: 'Vóór 2008', year: 2008, minutes: 8, motif: 'ledger',
    intro: 'Waarom digitaal geld altijd een tussenpersoon nodig had — en wat er misgaat zonder.' },
  { id: '01', title: 'The Whitepaper', period: '31 oktober 2008', year: 2008, minutes: 40, motif: 'paper',
    intro: 'Negen pagina’s die beschrijven hoe geld kan werken zonder centrale autoriteit.' },
  { id: '02', title: 'The Genesis Block', period: '3 januari 2009', year: 2009, minutes: 10, motif: 'genesis',
    intro: 'Het eerste block wordt gemined. Het netwerk gaat live.' },
  { id: '03', title: 'Proof of Work', period: '2010 — 2012', year: 2010, minutes: 20, motif: 'hash',
    intro: 'Wapenwedloop: videokaarten, pools, een bug van 184 miljard munten. Houd het netwerk vrij tot de eerste halving.' },
  { id: '04', title: 'Difficulty Adjustment', period: 'Elke 2016 blocks', year: 2010, minutes: 12, motif: 'difficulty',
    intro: 'Hoe Bitcoin gemiddeld één block per tien minuten blijft maken, hoeveel rekenkracht er ook bijkomt.' },
  { id: '05', title: 'Monetary Policy', period: '2009 — 2140', year: 2012, minutes: 12, motif: 'supply',
    intro: 'Een vooraf vastgelegde uitgifte, halvings en een maximum van bijna 21 miljoen.' },
  { id: '06', title: 'Adoption', period: '2010 en verder', year: 2010, minutes: 12, motif: 'adoption',
    intro: 'Van experiment naar betaalmiddel: wallets, transacties en de eerste pizza’s.' },
  { id: '07', title: 'The Scaling Debate', period: '2015 — 2017', year: 2017, minutes: 15, motif: 'scaling',
    intro: 'Hoe groei je zonder decentralisatie op te geven? En wie beslist dat?' },
  { id: '08', title: 'Lightning Network', period: '2018 en verder', year: 2018, minutes: 15, motif: 'lightning',
    intro: 'Een tweede laag voor snelle betalingen, gedekt door de blockchain eronder.' },
  { id: '09', title: 'The Network Today', period: 'Nu', year: 2026, minutes: 10, motif: 'network',
    intro: 'Alles komt samen. Is dit nog het systeem dat je wilde bouwen?' },
]

export const chapterById = (id: string) => CHAPTERS.find((c) => c.id === id)
