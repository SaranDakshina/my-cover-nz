import type { Answers, Catalogue, Insurer, Kind, Quote } from './types'

export const NEUTRAL = 70
/** Pull a rating toward 3.5 when it rests on few reviews. */
const reviews = (r?: [number, number]) => (r ? ((r[0] * r[1] + 3.5 * 100) / (r[1] + 100)) * 20 : NEUTRAL)
function valueStars(x: Insurer, a: Answers) {
  if (x.star) return x.star
  if (!x.stars) return null
  const age = parseFloat(a.age) || 35
  if (a.young === 'yes') return x.stars[2]
  return age >= 50 ? x.stars[3] : age >= 30 ? x.stars[1] : age >= 25 ? x.stars[0] : (x.stars[4] + x.stars[5]) / 2
}
export interface Ranked extends Insurer { score: number; ranked: boolean; parts: [string, number | null][] }
export function rank(cat: Catalogue, kind: Kind, a: Answers): Ranked[] {
  const src = cat[kind].same ?? kind, c = cat[src], old = (parseFloat(a.age) || 35) >= 40 ? 1 : 0
  const cheapest = Math.min(...c.list.filter((x) => x.sample).map((x) => x.sample![old]))
  return c.list.map((x): Ranked => {
    const rv = reviews(x.rev), revPart: [string, number | null] = ['Online reviews', x.rev ? rv : null]
    if (c.kind === 'reviews') return { ...x, score: rv, ranked: !x.shared, parts: [revPart] }
    if (c.kind === 'life') {
      if (!x.sample) return { ...x, score: 0, ranked: false, parts: [] }
      const p = (cheapest / x.sample[old]) * 100
      return { ...x, score: p * 0.4 + x.claim! * 0.4 + x.strength![1] * 0.2, ranked: true, parts: [['Price', p], ['Pays claims', x.claim!], ['Company strength', x.strength![1]]] }
    }
    const st = valueStars(x, a), sat = x.sat ?? null, aw = (x.awards?.length ?? 0) + (x.over50 && parseFloat(a.age) >= 50 ? 1 : 0)
    if (c.kind === 'health') return { ...x, score: (sat ?? NEUTRAL) * 0.75 + rv * 0.25, ranked: sat !== null, parts: [['Happy customers', sat], revPart] }
    const s = (st ? st * 20 : NEUTRAL) * 0.4 + (sat ?? NEUTRAL) * 0.4 + rv * 0.2 + aw * 3
    return { ...x, score: Math.min(100, s), ranked: !!(st || sat || aw), parts: [['Value for money', st ? st * 20 : null], ['Happy customers', sat], revPart] }
  }).sort((p, q) => +q.ranked - +p.ranked || q.score - p.score)
}
export const word = (s: number) => (s >= 84.5 ? 'Great' : s >= 74.5 ? 'Very good' : s >= 64.5 ? 'Good' : s >= 59.5 ? 'OK' : 'Low')

export interface Deal extends Quote { yearly: number; real: number; deal: number }
/** Best deal: 60% price (counting the excess as one claim every five years), 40% insurer score. */
export function deals(quotes: Quote[], kind: Kind, ranked: Ranked[]): Deal[] {
  const l = quotes.filter((q) => q.kind === kind).map((q) => ({ ...q, yearly: q.price * q.freq, real: q.price * q.freq + q.excess / 5 }))
  const min = Math.min(...l.map((q) => q.real))
  return l.map((q) => {
    const m = ranked.find((r) => r.id.toLowerCase() === q.insurer.trim().toLowerCase())
    return { ...q, deal: (q.real ? min / q.real : 1) * 60 + (m?.ranked ? m.score : NEUTRAL) * 0.4 }
  }).sort((a, b) => b.deal - a.deal)
}
