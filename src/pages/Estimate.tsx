import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ORDER, TOPICS } from '../lib/content'
import { estimate, lifeByInsurer, money, ROOMS } from '../lib/estimate'
import { PLAIN } from '../lib/plain'
import { rank } from '../lib/score'
import { useStore } from '../lib/store'
import type { Field, Kind } from '../lib/types'
import { Fields, Input } from '../ui/Form'
import { Icon } from '../ui/Icon'
import { Motion } from '../ui/Motion'
import { Meter } from '../ui/Meter'
import { InsurerTable } from '../ui/InsurerTable'
import NotFound from './NotFound'
export default function Page() { const { kind } = useParams(); return ORDER.includes(kind as Kind) ? <Calc key={kind} kind={kind as Kind} /> : <NotFound /> }
const TABS = [['compare', 'Insurers'], ['cover', 'What’s covered'], ['ask', 'Before you call']] as const

function Calc({ kind }: { kind: Kind }) {
  const { s, cat, answersFor, answer, togglePlan } = useStore(), t = TOPICS[kind], p = PLAIN[kind], a = answersFor(kind), e = estimate(kind, a), list = rank(cat, kind, a)
  const by = kind === 'life' && !e.unavailable ? lifeByInsurer(e, list, +a.age || 35) : e.byInsurer, priced = Object.keys(by).length > 0
  const [sort, setSort] = useState('score'), [tab, setTab] = useState<string>('compare'), result = useRef<HTMLDivElement>(null)
  useEffect(() => { document.title = `${t.name} insurance calculator | My Cover NZ` }, [t])
  const mine = s.quotes.filter((q) => q.kind === kind), unit = e.unit === 'trip' ? 'for the trip' : 'a month', inPlan = s.plan.includes(kind)
  const rows = sort === 'price' && priced ? [...list].sort((x, y) => (by[x.id] ?? 1e9) - (by[y.id] ?? 1e9)) : list
  const levers = e.levers.map((l) => { const x = estimate(kind, { ...a, ...l.patch }); return { ...l, save: (e.low + e.high - x.low - x.high) / 2 } }).filter((l) => l.save >= 1)
  return <>
    <div className="subnav"><div className="wrap">{ORDER.map((k) => <Link key={k} to={'/estimate/' + k} aria-current={k === kind ? 'page' : undefined}><Icon name={k} size={20} />{TOPICS[k].name}</Link>)}</div></div>
    <div className="wrap head"><div className="titl"><Motion name={kind} size={84}><Icon name={kind} size={40} /></Motion><h1>{t.title}</h1></div><p className="sub">{t.one}</p><details className="about"><summary><Icon name="info" size={20} />Explain this to me</summary><div className="card"><h3>For example</h3><p>{t.story}</p><h3>Who needs it?</h3><p>{p.who}</p></div></details></div>
    <div className="wrap calc"><div>
      <Fields groups={t.fields} a={a} set={(x) => answer(kind, x)} />
      {kind === 'contents' && <section className="card"><h2>What your things would cost to replace</h2><div className="grid">{ROOMS.map((r) => <Input key={r.id} f={{ id: r.id, label: r.label, type: 'range', min: 0, max: r.max, step: 1000, hint: r.eg } as Field} value={a['r_' + r.id] ?? r.def} onChange={(v) => answer(kind, { ['r_' + r.id]: v })} />)}</div></section>}</div>
      <aside ref={result} className="card panel" aria-live="polite"><h2>Your price</h2>
        {e.unavailable ? <p>{e.unavailable}</p> : <><p className="price">{money(e.low)} – {money(e.high)}<span>{unit}</span></p><Meter low={e.low} high={e.high} dots={mine.map((q) => ({ label: q.insurer, price: (q.price * q.freq) / (e.unit === 'trip' ? 1 : 12) })).slice(-3)} /></>}
        {e.cover && !e.unavailable && <div className="line"><p className="mut">{e.cover.label}</p><p className="big">{e.cover.value}</p><details><summary>How we worked it out</summary><p>{e.cover.how}</p></details></div>}
        {levers.length > 0 && <div className="line"><h3>Ways to pay less</h3>{levers.map((l) => <button className="lever" key={l.label} onClick={() => answer(kind, l.patch)}><span>{l.label}</span><b>Save {money(l.save)}{e.unit === 'trip' ? '' : ' a month'}</b></button>)}</div>}
        {e.notes.length > 0 && <details className="line"><summary>Good to know ({e.notes.length})</summary><ul className="dots">{e.notes.map((x) => <li key={x}>{x}</li>)}</ul></details>}
        <button className={'btn' + (inPlan ? ' alt' : '')} onClick={() => togglePlan(kind)}>{inPlan ? 'Remove from my plan' : 'Add to my plan'}</button>
        <details><summary>Where this price comes from</summary><p>{e.basis}</p></details><p className="hint">Estimate only, not a quote.</p></aside></div>
    <section className="wrap sec"><h2 className="mb">Compare insurers</h2><div className="tabs" role="group" aria-label="More about this insurance">{TABS.map(([k, l]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'compare' && <><div className="bar"><p className="sub">{kind === 'income' || kind === 'trauma' ? 'Scores are for life cover.' : priced ? 'Estimated prices.' : 'Get a quote, then add it here.'}</p>{priced && <label className="sort">Sort by <select value={sort} onChange={(ev) => setSort(ev.target.value)}><option value="score">Rating</option><option value="price">Price</option></select></label>}</div>
        <InsurerTable kind={kind} rows={rows} best={list[0].id} by={by} mine={mine} unit={unit} />{mine.length > 0 && <p className="ok">You’ve added {mine.length} {mine.length === 1 ? 'quote' : 'quotes'}. <Link to="/quotes">See your best deal</Link></p>}</>}
      {tab === 'cover' && <div className="cols"><div className="card"><h2>Usually covered</h2><ul className="pros">{t.covers.map((x) => <li key={x}><Icon name="check" size={20} />{x}</li>)}</ul></div><div className="card"><h2>Usually not covered</h2><ul className="pros no">{t.not.map((x) => <li key={x}><Icon name="close" size={20} />{x}</li>)}</ul></div><div className="card full"><h2>Example</h2><p>{t.story}</p></div></div>}
      {tab === 'ask' && <Questions kind={kind} />}</section>
    <button className="peek" onClick={() => result.current?.scrollIntoView({ block: 'start' })}><span>Estimate</span><b>{e.unavailable ? 'See note' : `${money(e.low)} – ${money(e.high)}`}</b></button>
  </>
}

function Questions({ kind }: { kind: Kind }) {
  const { answersFor } = useStore(), t = TOPICS[kind], a = answersFor(kind), [msg, setMsg] = useState('')
  const show = (f: Field) => { const v = a[f.id]; return f.options ? f.options.find(([o]) => String(o) === String(v))?.[1] ?? '' : v === '' || v == null ? '' : f.type === 'money' ? money(+v) : `${v}${f.unit ? ' ' + f.unit : ''}` }
  const text = () => [`${t.title}: my notes`, '', 'My details', ...t.fields.flatMap(([, fs]) => fs).filter((f) => (!f.show || f.show(a)) && show(f)).map((f) => `- ${f.label} ${show(f)}`), '', 'They will ask me', ...t.asked.map(([q]) => `- ${q}`), '', 'I will ask them', ...t.ask.map((q) => `- ${q}`), '', 'Have ready', ...t.ready.map((q) => `- ${q}`)].join('\n')
  const copy = async () => { try { await navigator.clipboard.writeText(text()); setMsg('Copied. Paste it into an email or your notes.') } catch { setMsg('Your browser blocked copying. Select the text and copy it instead.') } }
  const Ticks = ({ l }: { l: string[] }) => <ul className="ticks">{l.map((q) => <li key={q}><label><input type="checkbox" />{q}</label></li>)}</ul>
  return <div className="qa"><div className="cols"><div className="card"><h2>What insurers will ask you</h2><dl className="asked">{t.asked.map(([q, w]) => <div key={q}><dt>{q}</dt><dd>{w}</dd></div>)}</dl></div>
    <div className="card"><h2>What to ask them</h2><Ticks l={t.ask} /><h2>What to have ready</h2><Ticks l={t.ready} /></div></div>
    <p className="notice"><Icon name="info" /><span>Answer every question truthfully. If you’re not sure whether something matters, tell them anyway. Leaving it out can mean a claim isn’t paid.</span></p>
    <div className="btns"><button className="btn" onClick={copy}>Copy checklist and my details</button>{!import.meta.env.VITE_PREVIEW && <button className="btn alt" onClick={() => window.print()}>Print</button>}<span role="status">{msg}</span></div></div>
}
