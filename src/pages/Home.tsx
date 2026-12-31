import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ORDER, TOPICS } from '../lib/content'
import { money } from '../lib/estimate'
import { rank, word } from '../lib/score'
import { useStore } from '../lib/store'
import type { Kind } from '../lib/types'
import { Input } from '../ui/Form'
import { Icon } from '../ui/Icon'
/** The few answers that move each price most. */
const QUICK: Record<Kind, string[]> = { car: ['value', 'age', 'region', 'cover'], house: ['area', 'region', 'built', 'excess'], contents: ['region', 'home', 'excess', 'claims'], health: ['age', 'sex', 'smoker', 'excess'], life: ['mortgage', 'income', 'age', 'smoker'], income: ['income', 'age', 'job', 'wait'], trauma: ['income', 'age', 'sex', 'smoker'], pet: ['pet', 'petAge', 'level'], travel: ['dest', 'days', 'age', 'adults'] }
export default function Home() {
  const { s, cat, answersFor, answer, estimateFor } = useStore(), [k, setK] = useState<Kind>('car'), t = TOPICS[k], a = answersFor(k), e = estimateFor(k), top = rank(cat, k, a).filter((x) => x.ranked).slice(0, 3)
  const fields = QUICK[k].map((id) => t.fields.flatMap(([, f]) => f).find((f) => f.id === id)!).filter((f) => !f.show || f.show(a))
  return <>
    <section className="intro"><div className="wrap"><h1>Compare insurance in New Zealand</h1><p>Estimate a fair price, see how insurers rate, and compare your quotes. Free, with no sign-up.</p>
      <div className="tool"><div className="types" role="group" aria-label="Type of insurance">{ORDER.map((x) => <button key={x} aria-pressed={x === k} onClick={() => setK(x)}><Icon name={x} />{TOPICS[x].name}</button>)}</div>
        <div className="toolbody"><div><h2>{t.title}</h2><div className="grid">{fields.map((f) => <Input key={k + f.id} f={f} value={a[f.id]} onChange={(v) => answer(k, { [f.id]: v })} />)}</div></div>
          <div className="result" aria-live="polite"><h3>Estimated price</h3>{e.unavailable ? <p>{e.unavailable}</p> : <p className="price">{money(e.low)} – {money(e.high)}<span>{e.unit === 'trip' ? 'for the trip' : 'a month'}</span></p>}
            <h3>Top rated insurers</h3><ol className="top3">{top.map((x) => <li key={x.id}><span>{x.id}</span><em>{word(x.score)}</em></li>)}</ol><Link className="btn" to={'/estimate/' + k}>See full comparison</Link></div></div></div></div></section>
    <section className="wrap sec"><h2>Typical prices</h2><p className="sub">Based on {Object.keys(s.profile).length || Object.keys(s.answers).length ? 'your answers so far, and example answers for the rest' : 'example answers: a 35-year-old in Auckland earning $75,000'}.</p>
      <div className="table"><table className="typ"><thead><tr><th scope="col">Insurance</th><th scope="col" className="hide">What it does</th><th scope="col" className="r">Estimated price</th></tr></thead><tbody>{ORDER.map((x) => { const y = estimateFor(x); return <tr key={x}><th scope="row"><Link to={'/estimate/' + x}><Icon name={x} />{TOPICS[x].name}</Link></th><td className="hide mut">{TOPICS[x].one}</td><td className="r">{y.unavailable ? 'Ask an adviser' : <><b className="num">{money(y.low)} – {money(y.high)}</b><small>{y.unit === 'trip' ? 'a trip' : 'a month'}</small></>}</td></tr> })}</tbody></table></div></section>
    <section className="wrap sec"><h2>How to use this site</h2><ol className="steps"><li><h3>1. Estimate</h3><p>Know the usual price before you talk to an insurer.</p><Link to="/estimate/car">Open a calculator</Link></li><li><h3>2. Get quotes</h3><p>Use our question list so each quote is for the same cover.</p><Link to="/estimate/car">See the questions</Link></li><li><h3>3. Compare</h3><p>Enter your quotes to find the best deal on price, excess and rating.</p><Link to="/quotes">Compare quotes</Link></li></ol></section>
  </>
}
