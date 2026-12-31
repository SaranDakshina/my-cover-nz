import { describe, expect, it } from 'vitest'
import { estimate, interp, lifeByInsurer, suggest } from './estimate'
import { BASE, ORDER, TOPICS } from './content'
import { deals, rank } from './score'
import cat from './insurers.json'
const C = cat as any
const d = (k: any, x = {}) => ({ ...BASE, ...TOPICS[k as 'car'].defaults, ...x })
describe('estimates', () => {
  it('interpolates and clamps', () => { expect(interp([[0, 0], [10, 100]], 5)).toBe(50); expect(interp([[0, 0], [10, 100]], 99)).toBe(100) })
  it.each(ORDER)('%s gives a sensible default', (k) => { const e = estimate(k, d(k)); expect(e.unavailable).toBeUndefined(); expect(e.low).toBeGreaterThan(5); expect(e.high).toBeGreaterThan(e.low); expect(e.high).toBeLessThan(900); console.log(k, Math.round(e.low), Math.round(e.high), e.unit, e.cover?.value ?? '') })
  it('matches published points', () => {
    const l = estimate('life', d('life', { age: 40, sex: 'm', amount: 500000 })); expect([l.low, l.high]).toEqual([40, 50])
    const t = estimate('trauma', d('trauma', { age: 50, sex: 'f', amount: 100000 })); expect([t.low, t.high]).toEqual([70, 100])
    const i = estimate('income', d('income', { income: 80000, wait: 13 })); expect([i.low, i.high]).toEqual([86, 108])
    const h = estimate('health', d('health', { age: 40, sex: 'm' })); expect(h.byInsurer['Southern Cross']).toBeCloseTo((57.07 * 26) / 12, 5)
    const v = estimate('travel', d('travel', { dest: 'us', days: 14 })); expect([v.low, v.high]).toEqual([250, 450])
    const p = estimate('pet', d('pet', { petAge: 4, dogSize: 'large' })); expect([p.low, p.high]).toEqual([70, 130])
  })
  it('levers always lower the price', () => { for (const k of ORDER) { const a = d(k), e = estimate(k, a); for (const l of e.levers) expect(estimate(k, { ...a, ...l.patch }).high, k + l.label).toBeLessThan(e.high) } })
  it('life cover adds up', () => { expect(suggest('life', { mortgage: 400000, debt: 10000, savings: 25000, income: 50000, years: 2, dependants: 'yes' })).toBe(500000); expect(estimate('life', d('life', { mortgage: 0, debt: 0, savings: 90000, dependants: 'no' })).unavailable).toBeTruthy() })
  it('survives empty and extreme input', () => { for (const k of ORDER) for (const x of [{}, { age: 16 }, { age: 99 }, { age: '', income: '', value: '', area: '', days: '' }]) { const e = estimate(k, { ...x }); expect(Number.isFinite(e.low) && Number.isFinite(e.high)).toBe(true) } })
  it('ranks and finds the best deal', () => {
    expect(rank(C, 'car', d('car'))[0].id).toBe('State'); expect(rank(C, 'income', d('income')).length).toBe(6)
    const r = rank(C, 'car', d('car')), q = (insurer: string, price: number, excess: number, freq = 1) => ({ id: insurer, kind: 'car' as const, insurer, price, freq, excess })
    const x = deals([q('State', 1250, 500), q('tower', 95, 500, 12), q('Nobody', 2000, 0)], 'car', r); expect(x[0].insurer).toBe('tower'); expect(x[0].yearly).toBe(1140)
    const e = estimate('life', d('life')); const b = lifeByInsurer(e, C.life.list, 35); expect(Object.keys(b).length).toBe(5)
  })
})
