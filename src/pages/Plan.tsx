import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ORDER, TOPICS } from '../lib/content'
import { money } from '../lib/estimate'
import { useStore } from '../lib/store'
import type { Answers, Kind } from '../lib/types'
import { Icon } from '../ui/Icon'
import { SaveBox } from '../ui/SaveBox'
const Q: [string, string][] = [['own', 'I own my home'], ['loan', 'I have a home loan'], ['rely', 'Someone relies on my pay'], ['work', 'I work for a living'], ['car', 'I have a car'], ['pet', 'I have a dog or cat'], ['trip', 'I’m going overseas soon']]
/** Simple, visible rules. Order means "usually comes first". */
export function needs(p: Answers): [Kind, string][] {
  const o: [Kind, string][] = []
  if (p.own) o.push(['house', p.loan ? 'Your bank will normally require it.' : 'Your home is probably the biggest thing you own.'])
  if (p.car) o.push(['car', 'Hitting a dear car without cover could cost you tens of thousands.'])
  if (p.rely || p.loan) o.push(['life', p.rely ? 'It replaces your pay for the people who need it.' : 'It clears the home loan if you die.'])
  if (p.work) o.push(['income', 'ACC covers accidents, but not illness.'])
  o.push(['contents', p.own ? 'It replaces what’s inside the house.' : 'Your landlord’s insurance doesn’t cover your things.'])
  if (p.trip) o.push(['travel', 'Overseas hospital bills can be huge.'])
  o.push(['health', 'Optional. It gets you private care faster.'])
  if (p.rely || p.work) o.push(['trauma', 'Optional. It pays a lump sum if you get seriously ill.'])
  if (p.pet) o.push(['pet', 'Optional. A vet savings account can work too.'])
  return o
}
export default function Plan() {
  const { s, setPlan, togglePlan, estimateFor, answersFor, clear } = useStore(), [p, set] = useState<Answers>({}), [ask, setAsk] = useState(false), found = needs(p), picked = Object.values(p).some(Boolean)
  const items = s.plan.map((k) => ({ k, e: estimateFor(k), q: s.quotes.find((q) => q.kind === k && q.current) })), m = items.filter((i) => i.k !== 'travel' && !i.e.unavailable)
  const lo = m.reduce((t, i) => t + (i.q ? (i.q.price * i.q.freq) / 12 : i.e.low), 0), hi = m.reduce((t, i) => t + (i.q ? (i.q.price * i.q.freq) / 12 : i.e.high), 0), pay = +answersFor('income').income / 12, share = pay ? ((lo + hi) / 2 / pay) * 100 : 0
  return <div className="wrap page"><h1>My plan</h1><p className="sub">Not sure what insurance you need? Tick what’s true for you. We’ll show what usually comes first, and what it could cost each month.</p>
    <section className="card"><h2>What do I need?</h2><p className="sub">Tick what’s true for you.</p><div className="checks">{Q.map(([k, l]) => <label key={k}><input type="checkbox" checked={!!p[k]} onChange={(e) => set({ ...p, [k]: e.target.checked })} />{l}</label>)}</div>
      {picked && <div aria-live="polite"><ol className="order">{found.map(([k, w]) => <li key={k}><b>{TOPICS[k].name}</b><span>{w}</span></li>)}</ol><button className="btn" onClick={() => setPlan([...s.plan, ...found.filter(([, w]) => !w.startsWith('Optional')).map(([k]) => k)])}>Add the main ones to my plan</button></div>}</section>
    <section className="sec"><h2>My budget</h2>{!items.length ? <p className="blank">Your plan is empty. Tick the boxes above, or add cover from any calculator.</p> : <>
      <div className="card sum"><p className="price">{money(lo)} – {money(hi)}<span>a month</span></p>{share > 0 && <p>That’s about {share < 1 ? 'less than 1' : Math.round(share)}% of {s.profile.income ? 'your pay' : 'a $75,000 salary'} before tax.</p>}</div>
      <ul className="card plan">{items.map(({ k, e, q }) => <li key={k}><Icon name={k} /><div><b>{TOPICS[k].name}</b><small>{q ? `You pay ${q.insurer} now` : s.answers[k] ? 'Uses your answers' : 'Uses example answers'}</small></div><span>{q ? money((q.price * q.freq) / (k === 'travel' ? 1 : 12)) : e.unavailable ? 'Ask an adviser' : `${money(e.low)} – ${money(e.high)}`}{k === 'travel' && <small>for the trip, not in the total</small>}</span><div className="acts"><Link to={'/estimate/' + k}>{s.answers[k] ? 'Edit' : 'Add my answers'}</Link><button onClick={() => togglePlan(k)} aria-label={`Remove ${TOPICS[k].name}`}>Remove</button></div></li>)}</ul></>}
      {items.length < ORDER.length && items.length > 0 && <div className="add"><span>Add</span>{ORDER.filter((k) => !s.plan.includes(k)).map((k) => <button key={k} onClick={() => togglePlan(k)}>{TOPICS[k].name}</button>)}</div>}</section>
    <SaveBox />
    <section className="sec"><h2>Start again</h2><p className="sub">This clears your answers, plan and quotes on this device.</p>{ask ? <div className="btns"><button className="btn red" onClick={() => { clear(); set({}); setAsk(false) }}>Yes, clear everything</button><button className="btn alt" onClick={() => setAsk(false)}>Keep it</button></div> : <button className="btn alt" onClick={() => setAsk(true)}>Clear everything</button>}</section></div>
}
