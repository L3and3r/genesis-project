/**
 * Educatief model voor hoofdstuk 00: waarom digitaal geld zonder
 * grootboek dubbel uitgegeven kan worden.
 *
 * VEREENVOUDIGING (bewust): bedragen in hele euro's, drie vaste personen,
 * geen netwerkvertraging. Dit is geen Bitcoin-model, maar het probleem
 * dat Bitcoin oplost.
 */
export type Person = 'alice' | 'bob' | 'charlie'

/**
 * - copy:    geld is een bestand; versturen = kopiëren (niemand houdt bij wat is uitgegeven)
 * - central: één partij houdt het grootboek bij en controleert elk saldo
 */
export type LedgerMode = 'copy' | 'central'

export interface DemoState {
  mode: LedgerMode
  balances: Record<Person, number>
  /** Hoeveel geld er werkelijk heeft bestaan aan het begin */
  issued: number
}

export type TransferResult =
  | { ok: true; state: DemoState; note: 'copied' | 'booked' }
  | { ok: false; state: DemoState; reason: 'insufficient-funds' }

export function initialState(mode: LedgerMode, start = 100): DemoState {
  return { mode, balances: { alice: start, bob: 0, charlie: 0 }, issued: start }
}

export function transfer(state: DemoState, from: Person, to: Person, amount: number): TransferResult {
  if (!Number.isInteger(amount) || amount <= 0) throw new Error('Bedrag moet een positief geheel getal zijn')

  if (state.mode === 'copy') {
    // Zolang de afzender het "bestand" heeft, kan hij het kopiëren. Er wordt niets afgeschreven.
    if (state.balances[from] < amount) return { ok: false, state, reason: 'insufficient-funds' }
    return {
      ok: true,
      note: 'copied',
      state: { ...state, balances: { ...state.balances, [to]: state.balances[to] + amount } },
    }
  }

  if (state.balances[from] < amount) return { ok: false, state, reason: 'insufficient-funds' }
  return {
    ok: true,
    note: 'booked',
    state: {
      ...state,
      balances: { ...state.balances, [from]: state.balances[from] - amount, [to]: state.balances[to] + amount },
    },
  }
}

/** Totaal dat iedereen denkt te bezitten. Groter dan `issued` = geld uit het niets. */
export const totalClaimed = (s: DemoState) => s.balances.alice + s.balances.bob + s.balances.charlie
