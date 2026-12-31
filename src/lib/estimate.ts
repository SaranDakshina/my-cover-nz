/* Price estimates. Every table below is a published NZ figure with its source.
   Anything marked "assumption" is ours, and the app tells people so. */
import type { Answers, Estimate, Kind } from './types'

type Pt = [number, number]
/** Straight-line interpolation, held flat outside the table. */
export function interp(t: Pt[], x: number) {
  if (x <= t[0][0]) return t[0][1]
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const [a, b] = t[i - 1], [c, d] = t[i]; return b + ((d - b) * (x - a)) / (c - a) }
  return t[t.length - 1][1]
}
export const money = (n: number) => '$' + Math.round(n).toLocaleString('en-NZ')
const n = (v: any, d = 0) => { const x = parseFloat(v); return Number.isFinite(x) ? x : d }
const fn2month = 26 / 12

// Quashed Index, Q3 2026, average yearly premiums. "other" is the national average.
const REGION = {
  car: { akl: 1505, wlg: 1154, can: 1173, other: 1268 },
  house: { akl: 2046, wlg: 4486, can: 2997, other: 2946 },
  contents: { akl: 727, wlg: 980, can: 924, other: 853 },
} as const
type Reg = 'akl' | 'wlg' | 'can' | 'other'
const reg = (a: Answers): Reg => (['akl', 'wlg', 'can'].includes(a.region) ? a.region : 'other')

// Quashed Index, Q4 2024, comprehensive car premium by age.
const CAR_AGE: Pt[] = [[21, 1667], [27, 1392], [35, 1341], [45, 1231], [55, 1122], [66, 1168]]
// Quashed Market Scan, Q1 2026, same car on each cover type: 314 / 778 / 1423.
const CAR_COVER = { full: 1, tpft: 778 / 1423, tp: 314 / 1423 } as const
const EXCESS: Record<string, Pt[]> = { // assumption: typical discount curve
  car: [[250, 1.08], [500, 1], [1000, 0.87], [2000, 0.76]],
  house: [[250, 1.05], [500, 1], [1000, 0.91], [2500, 0.78], [5000, 0.68]],
  contents: [[250, 1.08], [500, 1], [1000, 0.87], [2000, 0.76]],
}
const claims = (c: any) => [1, 1.2, 1.5][Math.min(2, n(c))] // assumption

// Building cost per m2: regional consent averages published by MoneyHub and Superior Homes, 2025-26.
export const BUILD: Record<Reg, number> = { akl: 3223, wlg: 3497, can: 2810, other: 3253 }

// QuoteHub Premium Index, 8 Sep 2026: $500,000 life cover a month, [low, high].
type R4 = [number, number]
const LIFE: Record<string, Record<number, R4>> = {
  m0: { 25: [40, 50], 30: [30, 40], 35: [30, 40], 40: [40, 50], 45: [50, 70], 50: [90, 120], 55: [170, 200], 60: [300, 375], 65: [625, 725] },
  m1: { 25: [60, 80], 30: [50, 80], 35: [60, 80], 40: [90, 110], 45: [130, 160], 50: [200, 275], 55: [375, 450], 60: [675, 800], 65: [1100, 1425] },
  f0: { 25: [20, 30], 30: [20, 30], 35: [25, 35], 40: [35, 40], 45: [50, 60], 50: [80, 100], 55: [130, 160], 60: [225, 275], 65: [400, 475] },
  f1: { 25: [35, 45], 30: [35, 45], 35: [45, 60], 40: [60, 80], 45: [90, 120], 50: [150, 190], 55: [250, 325], 60: [425, 525], 65: [650, 850] },
}
// QuoteHub Premium Index, 8 Sep 2026: $100,000 trauma cover, non-smoker.
const TRAUMA: Record<string, Record<number, R4>> = {
  m: { 25: [15, 30], 30: [20, 30], 35: [20, 35], 40: [35, 50], 45: [60, 80], 50: [110, 130], 55: [190, 225], 60: [300, 375], 65: [575, 625] },
  f: { 25: [20, 25], 30: [20, 30], 35: [20, 35], 40: [35, 50], 45: [50, 80], 50: [70, 100], 55: [110, 150], 60: [160, 225], 65: [325, 400] },
}
const band = (t: Record<number, R4>, age: number): R4 => {
  const k = Object.keys(t).map(Number)
  return [interp(k.map((x) => [x, t[x][0]] as Pt), age), interp(k.map((x) => [x, t[x][1]] as Pt), age)]
}
const sx = (a: Answers) => (a.sex === 'f' ? 'f' : 'm')

// Policywise sample quotes, Jan 2026, via QuoteHub: hospital plan, $500 excess, a fortnight at 30 / 40 / 50. [male, female]
const HEALTH: Record<string, [number[], number[]]> = {
  'Southern Cross': [[39.78, 57.07, 99.81], [39.78, 57.07, 99.81]],
  UniMed: [[53.03, 67.96, 112.53], [53.03, 67.96, 112.53]], // quoted as Accuro, now part of UniMed
  AIA: [[55.05, 66.75, 109.92], [68.78, 80.22, 116.02]],
  nib: [[62.38, 67.5, 114.42], [74.78, 80.33, 128.09]],
  'Partners Life': [[61.57, 73.36, 117.67], [75.1, 85.91, 130.79]],
}
const healthPrice = (row: number[], age: number) =>
  // After 50: growth of about 5% a year, which fits Consumer NZ's $547 a month average at 70.
  (age > 50 ? row[2] * Math.exp(0.05 * (age - 50)) : interp([[30, row[0]], [40, row[1]], [50, row[2]]], age)) * fn2month

// RiskDirect, Oct 2026: $5,000 a month, age 35, desk job, non-smoker, paid to 65.
const WAIT: Record<string, R4> = { 4: [168, 232], 8: [128, 187], 13: [86, 108], 26: [78, 98], 52: [74, 88] }

// Compare.org.nz pet cost guide, March 2026, a month.
const PET: Record<string, R4> = {
  'dog-large-full': [70, 130], 'dog-small-full': [40, 80], 'dog-mid': [30, 60], 'dog-acc': [10, 30],
  'cat-pedigree-full': [35, 60], 'cat-moggy-full': [25, 45], 'cat-mid': [18, 35], 'cat-acc': [8, 20],
}
// insurenz.co.nz via Quashed, 2026: [days, 18-60, 61-75], one adult.
const TRAVEL: Record<string, [number, R4, R4]> = {
  au: [7, [50, 100], [100, 180]], pac: [14, [80, 150], [150, 250]], asia: [14, [120, 200], [200, 350]],
  eu: [21, [200, 350], [350, 600]], us: [14, [250, 450], [450, 750]],
}

/** How much cover to ask for. */
export function suggest(kind: Kind, a: Answers): number {
  if (kind === 'life') {
    const years = a.dependants === 'yes' ? n(a.years, 5) : 0
    return Math.max(0, Math.ceil((n(a.mortgage) + n(a.debt) + n(a.income) * years + 15000 - n(a.savings)) / 10000) * 10000)
  }
  if (kind === 'income') return Math.round((n(a.income) * 0.75) / 12 / 50) * 50
  if (kind === 'trauma') return Math.max(10000, Math.round(Math.max(n(a.income) * (n(a.months, 12) / 12) + n(a.extra), 0) / 5000) * 5000)
  if (kind === 'house') {
    const rate = BUILD[reg(a)] * ({ basic: 0.8, standard: 1, high: 1.4 }[a.quality as string] ?? 1) // quality steps: assumption
    // Garage at 55% of the house rate, then 15% for demolition, fees and driveways: assumption.
    return Math.round(((n(a.area) + n(a.garage) * 0.55) * rate * 1.15) / 10000) * 10000
  }
  if (kind === 'contents') return ROOMS.reduce((t, r) => t + n(a['r_' + r.id], r.def), 0)
  return 0
}
/** Room by room starting values are ours; together they land near the $80,000-$100,000 average. */
export const ROOMS = [
  { id: 'living', label: 'Living room', eg: 'Sofa, TV, rugs, books', def: 18000, max: 80000 },
  { id: 'kitchen', label: 'Kitchen and laundry', eg: 'Fridge, washer, pots, dishes', def: 14000, max: 60000 },
  { id: 'bed', label: 'Bedrooms', eg: 'Beds, clothes, shoes, linen', def: 28000, max: 120000 },
  { id: 'tech', label: 'Phones and computers', eg: 'Laptops, phones, tablets', def: 9000, max: 60000 },
  { id: 'out', label: 'Garage and garden', eg: 'Tools, bikes, mower, BBQ', def: 10000, max: 80000 },
  { id: 'val', label: 'Jewellery and special items', eg: 'Rings, watches, art, instruments', def: 4000, max: 100000 },
]

const none = (basis: string, why: string): Estimate => ({ low: 0, high: 0, unit: 'month', byInsurer: {}, notes: [], levers: [], basis, unavailable: why })

export function estimate(kind: Kind, a: Answers): Estimate {
  const age = n(a.age, 35), notes: string[] = []
  const by: Record<string, number> = {}
  if (kind === 'car') {
    const val = Math.max(1000, n(a.value, 18000))
    let y = REGION.car[reg(a)] * (interp(CAR_AGE, age) / 1300) * CAR_COVER[(a.cover ?? 'full') as keyof typeof CAR_COVER]
    // assumption: price rises more slowly than car value, from an $18,000 car
    if (a.cover === 'full' || !a.cover) y *= Math.pow(val / 18000, 0.4)
    y *= interp(EXCESS.car, n(a.excess, 500)) * claims(a.claims)
    if (a.parking === 'street') y *= 1.06 // assumption
    if (a.young === 'yes' && age >= 25) y *= 1.25 // under-25s pay about 20-30% more: Quashed
    if (a.young === 'yes' || age < 25) notes.push('Drivers under 25 often pay a bigger excess as well.')
    if (a.cover === 'full' && y > val * 0.15) notes.push(`Full cover costs a lot next to a ${money(val)} car. Compare it with third party, fire and theft.`)
    if (a.cover !== 'full' && a.cover) notes.push('This cover won’t repair your own car after a crash you caused.')
    const levers = [{ label: 'Raise the excess to $1,000', patch: { excess: 1000 } }, { label: 'Switch to third party, fire and theft', patch: { cover: 'tpft' } }]
    return { low: (y * 0.8) / 12, high: (y * 1.25) / 12, unit: 'month', byInsurer: by, notes, levers, basis: 'Average car prices by region, age and cover type from Quashed. Car value, claims, parking and excess effects are our assumptions.' }
  }
  if (kind === 'house') {
    const sum = suggest('house', a)
    // Regional average, scaled from a 150 m2 standard home in that region: assumption
    const typical = 150 * BUILD[reg(a)] * 1.15
    let y = REGION.house[reg(a)] * Math.pow(Math.max(sum, 50000) / typical, 0.7) * interp(EXCESS.house, n(a.excess, 500)) * claims(a.claims)
    y *= { old: 1.2, mid: 1, new: 0.93 }[a.built as string] ?? 1 // assumption
    if (a.hazard === 'yes') { y *= 1.25; notes.push('Flood or slip risk can change the price a lot, and some insurers may say no. Get quotes early.') }
    if (a.built === 'old') notes.push('Insurers often ask about wiring, roofing and wall linings in homes built before 1940.')
    if (a.use !== 'own') notes.push('Tell the insurer if the house is rented out or empty. You may need a landlord or holiday home policy.')
    return {
      low: (y * 0.75) / 12, high: (y * 1.3) / 12, unit: 'month', byInsurer: by, notes, levers: [{ label: 'Raise the excess to $1,000', patch: { excess: 1000 } }, { label: 'Raise the excess to $2,500', patch: { excess: 2500 } }],
      cover: { label: 'Rebuild cost to insure', value: money(sum), how: 'Floor area × regional building cost, plus the garage and 15% for demolition, fees and driveways. Check it with a valuer or your insurer’s own calculator.' },
      basis: 'Average house prices by region from Quashed. Size, age, risk and excess effects are our assumptions.',
    }
  }
  if (kind === 'contents') {
    const sum = suggest('contents', a)
    let y = REGION.contents[reg(a)] * Math.pow(Math.max(sum, 5000) / 85000, 0.6) * interp(EXCESS.contents, n(a.excess, 500)) * claims(a.claims) // size effect: assumption
    if (a.alarm === 'yes') y *= 0.95 // assumption
    if (a.home === 'flat') notes.push('If you flat with others, check the policy covers just your things and thefts by someone who lives there.')
    if (n(a.r_val, 4000) > 5000) notes.push('List jewellery and other special items one by one. Most policies cap what they pay for each.')
    return {
      low: (y * 0.75) / 12, high: (y * 1.3) / 12, unit: 'month', byInsurer: by, notes, levers: [{ label: 'Raise the excess to $1,000', patch: { excess: 1000 } }],
      cover: { label: 'Cost to replace your things', value: money(sum), how: 'The total of the rooms above, at today’s prices for new items.' },
      basis: 'Average contents prices by region from Quashed. Amount, alarm, claims and excess effects are our assumptions.',
    }
  }
  if (kind === 'health') {
    if (age > 75) return none('', 'Published prices stop at 75. Ask insurers directly, as some don’t take new customers at this age.')
    const s = a.sex === 'f' ? 1 : 0, ex = interp([[0, 1.3], [500, 1], [1000, 0.88], [2000, 0.75]], n(a.excess, 500)) // assumption, except $500
    const smoke = a.smoker === 'yes' ? 1.2 : 1 // assumption
    for (const k in HEALTH) {
      let m = healthPrice(HEALTH[k][s], age) * smoke
      if (a.partner === 'yes') { const p = n(a.partnerAge, 35); m += p > 75 ? 0 : (healthPrice(HEALTH[k][0], p) + healthPrice(HEALTH[k][1], p)) / 2 }
      by[k] = m * ex
    }
    if (a.partner === 'yes' && n(a.partnerAge, 35) > 75) notes.push('Your partner isn’t in this price. Published prices stop at 75.')
    if (n(a.kids) > 0) notes.push('Children aren’t in this price. Ask each insurer what they charge to add them.')
    if (a.conditions === 'yes') notes.push('Health problems you already have are often left out at first. Ask which ones, and for how long.')
    if (age > 50) notes.push('Prices after 50 are our projection, so treat them as a rough guide.')
    const v = Object.values(by)
    return { low: Math.min(...v) * 0.95, high: Math.max(...v) * 1.05, unit: 'month', byInsurer: by, notes, levers: [{ label: 'Raise the excess to $1,000', patch: { excess: 1000 } }, { label: 'Raise the excess to $2,000', patch: { excess: 2000 } }], basis: 'Sample hospital plan prices for ages 30, 40 and 50 from Policywise, January 2026. Excess and smoking effects, and prices after 50, are our assumptions.' }
  }
  if (kind === 'life' || kind === 'trauma') {
    if (age > 65) return none('', 'Published prices stop at 65. Talk to a licensed adviser about cover at this age.')
    const amt = n(a.amount) || suggest(kind, a)
    if (kind === 'life') {
      if (!amt) return none('', 'Your savings already cover your debts, so you may not need life insurance.')
      const [l, h] = band(LIFE[sx(a) + (a.smoker === 'yes' ? 1 : 0)], age), k = amt / 500000
      const low = 5 + (l - 5) * k, high = 5 + (h - 5) * k // $5 policy fee: assumption
      if (a.conditions === 'yes') notes.push('A health condition can raise the price or change what’s covered. An adviser can check insurers for you first.')
      notes.push('This price usually rises every year as you get older.')
      return { low, high, unit: 'month', byInsurer: by, notes, cover: { label: 'Cover to ask for', value: money(amt), how: 'Mortgage and debts, plus years of pay if people rely on you, plus $15,000 for a funeral, less savings.' }, levers: [{ label: `Cover ${money(Math.round(amt * 0.75 / 10000) * 10000)} instead`, patch: { amount: Math.round((amt * 0.75) / 10000) * 10000 } }], basis: 'QuoteHub Premium Index, September 2026: insurers’ rate cards for $500,000 of cover, scaled to your amount.' }
    }
    const [l, h] = band(TRAUMA[sx(a)], age), s = a.smoker === 'yes' ? 2.2 : 1, k = amt / 100000 // smokers at 40 pay about 2.2x: QuoteHub
    if (a.conditions === 'yes') notes.push('Illnesses you’ve already had may be left out.')
    notes.push('Only illnesses listed in the policy count. Compare the lists, not just the prices.')
    return { low: l * k * s, high: h * k * s, unit: 'month', byInsurer: by, notes, cover: { label: 'Cover to ask for', value: money(amt), how: 'Your pay for the months you’d want off work, plus any extra costs.' }, levers: [{ label: `Cover ${money(amt / 2)} instead`, patch: { amount: amt / 2 } }], basis: 'QuoteHub Premium Index, September 2026, for $100,000 of cover, scaled to your amount.' }
  }
  if (kind === 'income') {
    if (age > 60) return none('', 'We don’t have reliable prices after 60. Talk to a licensed adviser.')
    const ben = suggest('income', a)
    if (!ben) return none('', 'Enter your income to see a price.')
    const [l, h] = WAIT[String(a.wait ?? 13)] ?? WAIT[13]
    let f = (ben / 5000) * interp([[25, 0.8], [35, 1], [45, 1.7], [55, 2.8], [60, 3.3]], age) // age curve: assumption
    f *= { desk: 1, mixed: 1.3, manual: 1.8 }[a.job as string] ?? 1 // assumption
    f *= { '2': 0.4, '5': 0.6, '65': 1 }[String(a.pays ?? '65')] ?? 1 // to 65 costs 2-3x a 2-year benefit: Compare.org.nz
    if (a.smoker === 'yes') f *= 1.4 // assumption
    if (a.self === 'yes') notes.push('Self-employed? Ask about “agreed value” cover, and have two years of accounts ready.')
    notes.push('ACC helps after an accident. This cover is mainly for illness.')
    return { low: l * f, high: h * f, unit: 'month', byInsurer: by, notes, cover: { label: 'Monthly payment to ask for', value: money(ben), how: '75% of your pay before tax. Most policies pay up to about that much.' }, levers: [{ label: 'Wait 26 weeks before it pays', patch: { wait: 26 } }, { label: 'Get paid for up to 5 years', patch: { pays: '5' } }], basis: 'RiskDirect prices by waiting period, October 2026, for a 35-year-old desk worker. Age, job and smoking effects are our assumptions.' }
  }
  if (kind === 'pet') {
    const lv = a.level ?? 'full', key = lv === 'full' ? `${a.pet ?? 'dog'}-${a.pet === 'cat' ? a.catType ?? 'moggy' : a.dogSize ?? 'small'}-full` : `${a.pet ?? 'dog'}-${lv}`
    const [l, h] = PET[key], pa = n(a.petAge, 3), f = interp([[1, 0.9], [4, 1], [8, 1.3], [12, 1.6]], pa) // assumption
    if (pa >= 8) notes.push('Some insurers won’t take new pets after about 8. Check the joining age.')
    if (a.pet !== 'cat' && a.flat === 'yes') notes.push('Flat-faced breeds, like French bulldogs, usually cost more and may have limits.')
    const up = a.pet !== 'cat' && a.flat === 'yes' ? 1.25 : 1 // assumption
    return { low: l * f * up, high: h * f * up, unit: 'month', byInsurer: by, notes, levers: [{ label: 'Choose a mid-range plan', patch: { level: 'mid' } }, { label: 'Cover accidents only', patch: { level: 'acc' } }].filter((x) => x.patch.level !== lv), basis: 'Compare.org.nz pet cost guide, March 2026. The effect of age and breed is our assumption.' }
  }
  // travel
  const t = TRAVEL[a.dest ?? 'au'], days = Math.max(1, n(a.days, 7))
  if (age > 75) return none('', 'Published prices stop at 75. Ask insurers directly and tell them your age first.')
  const [l, h] = age > 60 ? t[2] : t[1]
  let f = Math.pow(days / t[0], 0.75) * Math.max(1, n(a.adults, 1)) // longer trips cost less per day: assumption
  if (a.risky === 'yes') { f *= 1.3; notes.push('Skiing, cruises and motorbikes often need an add-on. Check before you go.') } // assumption
  if (a.conditions === 'yes') notes.push('Tell the insurer about health conditions. They may charge more or leave them out.')
  if (n(a.kids) > 0) notes.push('Children aren’t in this price. Many policies include them with a parent, so ask.')
  if (days > 90) notes.push('Long trips may need a special policy.')
  return { low: l * f, high: h * f, unit: 'trip', byInsurer: by, notes, levers: [], basis: 'Price ranges from insurenz.co.nz, published by Quashed in 2026. Trip length and activity effects are our assumptions.' }
}

/** Life insurers: spread the estimate using each insurer's published sample price. */
export function lifeByInsurer(e: Estimate, list: { id: string; sample?: [number, number] }[], age: number) {
  const i = age >= 40 ? 1 : 0, s = list.filter((x) => x.sample), avg = s.reduce((t, x) => t + x.sample![i], 0) / s.length
  return Object.fromEntries(s.map((x) => [x.id, ((e.low + e.high) / 2) * (x.sample![i] / avg)]))
}
