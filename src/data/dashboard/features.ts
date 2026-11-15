/**
 * Welke onderdelen van de Control Room zichtbaar zijn, en na welk hoofdstuk.
 * FO §1.8: "Het dashboard ontwikkelt zich mee met de historische periode."
 * `unlockAfter: null` = direct zichtbaar.
 */
export type FeatureId =
  | 'blockchain'
  | 'blockDetails'
  | 'stat.height'
  | 'stat.reward'
  | 'stat.hashrate'
  | 'stat.difficulty'
  | 'stat.supply'
  | 'stat.mempool'
  | 'stat.nodes'
  | 'panel.mining'
  | 'panel.nodes'

export interface FeatureDef {
  id: FeatureId
  unlockAfter: string | null
  /** Vraag die nieuwsgierig maakt zolang het nog op slot zit */
  teaser?: string
}

export const FEATURES: Record<FeatureId, FeatureDef> = {
  blockchain: { id: 'blockchain', unlockAfter: null },
  blockDetails: { id: 'blockDetails', unlockAfter: '01' }, // header, merkle root en nonce: begrippen uit de whitepaper
  'stat.height': { id: 'stat.height', unlockAfter: null },
  'stat.reward': { id: 'stat.reward', unlockAfter: '02', teaser: 'Waar komen nieuwe bitcoins vandaan?' },
  'stat.hashrate': { id: 'stat.hashrate', unlockAfter: '03', teaser: 'Hoeveel rekenkracht beschermt het netwerk?' },
  'stat.difficulty': { id: 'stat.difficulty', unlockAfter: '04', teaser: 'Waarom komt er steeds ongeveer elke 10 minuten een blok bij?' },
  'stat.supply': { id: 'stat.supply', unlockAfter: '05', teaser: 'Hoeveel bitcoin kan er ooit bestaan?' },
  'stat.mempool': { id: 'stat.mempool', unlockAfter: '06', teaser: 'Waar wachten betalingen voordat ze in een blok staan?' },
  'stat.nodes': { id: 'stat.nodes', unlockAfter: '06', teaser: 'Wie houdt deze keten eigenlijk bij?' },
  'panel.mining': { id: 'panel.mining', unlockAfter: '03', teaser: 'Hoe wordt een nieuw blok gevonden — en waarom kost dat zoveel moeite?' },
  'panel.nodes': { id: 'panel.nodes', unlockAfter: '06', teaser: 'Duizenden computers, één gedeelde administratie. Hoe kan dat?' },
}

export const isUnlocked = (id: FeatureId, completed: string[], sandbox = false) => {
  if (sandbox) return true
  const req = FEATURES[id].unlockAfter
  return req === null || completed.includes(req)
}
