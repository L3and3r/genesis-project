/**
 * Herkomst van een gegeven. Kern van de regel uit Sprint 1 §6:
 * historische data en fictieve simulatiedata mogen nooit verward worden.
 *
 * - historical: gecontroleerd historisch feit (met bron)
 * - simulated:  door de game gegenereerd / fictief
 * - protocol:   vaste protocolregel (bv. 210.000 blocks per halving)
 */
export type DataOrigin = 'historical' | 'simulated' | 'protocol'

/** Categorieën voor tijdlijngebeurtenissen (Sprint 1 §5). */
export type EventCategory = 'historical' | 'technology' | 'economic'
