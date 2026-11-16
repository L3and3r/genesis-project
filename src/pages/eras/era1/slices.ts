import { DANGER_SHARE, parties, totalGhs, type State } from '@/game/era1/engine'

export interface Slice {
  id: string
  name: string
  share: number
  you: boolean
  crowd?: boolean
}
export function slices(s: State): Slice[] {
  const tot = totalGhs(s)
  if (tot <= 0) return []
  const list: Slice[] = parties(s).map((p) => ({ id: p.id, name: p.name, share: p.ghs / tot, you: p.you }))
  list.sort((a, b) => b.share - a.share)
  // losse miners: veel kleine partijen, als één grijs vlak achteraan
  if (s.solo > 0) list.push({ id: 'crowd', name: 'Losse miners', share: s.solo / tot, you: false, crowd: true })
  return list.filter((x) => x.share > 0.002)
}

export const tone = (x: Slice) => (x.crowd ? 'crowd' : x.you ? 'you' : x.share > 0.5 ? 'over' : x.share > DANGER_SHARE ? 'danger' : 'other')
export const COLOR: Record<string, string> = {
  you: 'var(--color-btc)',
  over: 'var(--color-fault)',
  danger: '#e0642f',
  other: 'var(--color-fg-2)',
  crowd: 'var(--color-line-strong)',
}

