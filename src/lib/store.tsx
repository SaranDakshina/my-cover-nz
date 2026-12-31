import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import bundled from './insurers.json'
import { BASE, ORDER, TOPICS } from './content'
import { estimate } from './estimate'
import { fetchCatalogue } from './cloud'
import type { Answers, Catalogue, Kind, Quote } from './types'

export interface Saved { profile: Answers; answers: Partial<Record<Kind, Answers>>; plan: Kind[]; quotes: (Quote & { current?: boolean })[] }
const EMPTY: Saved = { profile: {}, answers: {}, plan: [], quotes: [] }
const KEY = 'mycover-web-1'
const SHARED = ['age', 'sex', 'region', 'smoker', 'income']

/** Accept only the shape we expect, so an old or damaged save can't break the page. */
export function clean(x: any): Saved {
  const o = x && typeof x === 'object' ? x : {}
  const kinds = (l: any): Kind[] => (Array.isArray(l) ? ORDER.filter((k) => l.includes(k)) : [])
  const obj = (v: any) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
  return {
    profile: obj(o.profile), answers: obj(o.answers), plan: kinds(o.plan),
    quotes: (Array.isArray(o.quotes) ? o.quotes : []).filter((q: any) => q && ORDER.includes(q.kind)).slice(0, 100).map((q: any) => ({ id: String(q.id), kind: q.kind, insurer: String(q.insurer).slice(0, 60), price: Number(q.price) || 0, freq: Number(q.freq) || 1, excess: Number(q.excess) || 0, current: !!q.current })),
  }
}
const read = () => { try { return clean(JSON.parse(localStorage.getItem(KEY) || '{}')) } catch { return EMPTY } }

function useStoreValue() {
  const [s, set] = useState<Saved>(read)
  const [cat, setCat] = useState<Catalogue>(bundled as unknown as Catalogue)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* private mode: keep going */ } }, [s])
  useEffect(() => { fetchCatalogue().then((c) => c && setCat(c)).catch(() => {}) }, [])
  return useMemo(() => {
    const answersFor = (k: Kind): Answers => ({ ...BASE, ...TOPICS[k].defaults, ...s.answers[k], ...s.profile })
    return {
      s, cat, answersFor,
      estimateFor: (k: Kind) => estimate(k, answersFor(k)),
      answer: (k: Kind, patch: Answers) => set((o) => {
        const shared = Object.fromEntries(Object.entries(patch).filter(([f]) => SHARED.includes(f)))
        const own = Object.fromEntries(Object.entries(patch).filter(([f]) => !SHARED.includes(f)))
        return { ...o, profile: { ...o.profile, ...shared }, answers: { ...o.answers, [k]: { ...o.answers[k], ...own } } }
      }),
      setPlan: (plan: Kind[]) => set((o) => ({ ...o, plan: ORDER.filter((k) => plan.includes(k)) })),
      togglePlan: (k: Kind) => set((o) => ({ ...o, plan: ORDER.filter((x) => (x === k ? !o.plan.includes(k) : o.plan.includes(x))) })),
      addQuote: (q: Omit<Quote, 'id'> & { current?: boolean }) => set((o) => ({ ...o, quotes: [...(q.current ? o.quotes.map((x) => (x.kind === q.kind ? { ...x, current: false } : x)) : o.quotes), { ...q, id: crypto.randomUUID() }] })),
      removeQuote: (id: string) => set((o) => ({ ...o, quotes: o.quotes.filter((q) => q.id !== id) })),
      replace: (x: unknown) => set(clean(x)), clear: () => set(EMPTY),
    }
  }, [s, cat])
}
const Ctx = createContext<ReturnType<typeof useStoreValue>>(null!)
export const useStore = () => useContext(Ctx)
export const Store = ({ children }: { children: ReactNode }) => <Ctx.Provider value={useStoreValue()}>{children}</Ctx.Provider>
