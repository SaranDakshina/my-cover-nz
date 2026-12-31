import { Link } from 'react-router-dom'
import { ORDER, TOPICS } from '../lib/content'
import { money } from '../lib/estimate'
import { deals, rank, word } from '../lib/score'
import { phone } from '../lib/native'
import { useStore } from '../lib/store'
import { Badge, Button, Notice } from '../ui/kit'
import { Icon } from '../ui/Icon'
import { Kaka } from '../ui/Brand'
import { Motion } from '../ui/Motion'
import { QuoteForm } from '../ui/QuoteForm'
/** Opens the phone's calendar with a reminder in 11 months, so the person can set the right date. */
function remind(name: string, insurer: string) { const d = new Date(); d.setMonth(d.getMonth() + 11); d.setHours(9, 0, 0, 0); phone!.remind(`Compare ${name.toLowerCase()} insurance (${insurer})`, 'Get two or three fresh quotes before you renew.', String(d.getTime())) }
export default function Quotes() {
  const { s, cat, answersFor, estimateFor, removeQuote } = useStore(), kinds = ORDER.filter((k) => s.quotes.some((q) => q.kind === k))
  return <div className="wrap page"><h1>Find your best deal</h1><p className="sub">Type in the prices insurers give you. We’ll pick the best.</p><section className="card"><h2>Add a quote</h2><QuoteForm /></section>
    {!kinds.length && <div className="nil"><Kaka size={88} /><p>No quotes yet. <Link to="/">Check a fair price first</Link>.</p></div>}
    {kinds.map((k) => {
      const r = rank(cat, k, answersFor(k)), l = deals(s.quotes, k, r) as (ReturnType<typeof deals>[number] & { current?: boolean })[], best = l[0], trip = k === 'travel', now = l.find((q) => q.current), save = now && now.id !== best.id ? now.yearly - best.yearly : 0, e = estimateFor(k), m = trip ? 1 : 12, many = l.length > 1
      return <section key={k} className="sec"><h2 className="ih"><Icon name={k} />{TOPICS[k].name}</h2>
        {many && <div className="winner" key={best.id}><Motion name="win" size={56} /><div><small>Best deal</small><b>{best.insurer}</b><span>{money(best.yearly)} {trip ? 'for the trip' : 'a year'}</span></div></div>}{!many ? <p className="sub">Add one more {TOPICS[k].name.toLowerCase()} quote to find the best deal.</p> : save > 0 ? <Notice tone="good">Switching from {now!.insurer} to {best.insurer} would save {money(save)}{trip ? '' : ' a year'}. Check both cover the same things first.</Notice> : null}
        <div className="table"><table><thead><tr><th scope="col">Insurer</th><th scope="col" className="r">{trip ? 'Trip price' : 'Price a year'}</th><th scope="col" className="r hide">Excess</th><th scope="col" className="hide">Rating</th><th scope="col"><span className="vh">Remove</span></th></tr></thead><tbody>{l.map((q, i) => { const x = r.find((y) => y.id.toLowerCase() === q.insurer.toLowerCase()); return <tr key={q.id} className={i === 0 && many ? 'win' : ''}><th scope="row"><span className="nm">{q.insurer}</span><span className="tags">{i === 0 && many && <Badge tone="green">Best deal</Badge>}{q.current && <Badge>You pay this now</Badge>}</span></th><td className="r"><b className="num">{money(q.yearly)}</b><small className="show">{money(q.excess)} excess</small></td><td className="r hide">{money(q.excess)}</td><td className="hide">{x?.ranked ? word(x.score) : <span className="mut">Not known</span>}</td><td className="x"><button className="icon" onClick={() => removeQuote(q.id)} aria-label={`Remove ${q.insurer} quote`}><Icon name="del" size={22} /></button></td></tr> })}</tbody></table></div>
        {!e.unavailable && <p className="hint">Our estimate for you: {money(e.low * m)} – {money(e.high * m)}{trip ? ' for the trip' : ' a year'}.</p>}{phone && now && !trip && <Button variant="secondary" size="s" icon="bell" onClick={() => remind(TOPICS[k].name, now.insurer)}>Remind me before it renews</Button>}</section>
    })}
    {kinds.length > 0 && <details className="sec"><summary>How we pick the best deal</summary><p>Price counts for 60% and the insurer’s rating for 40%. We add the excess as if you claim once every five years. Insurers we can’t rate count as 70 out of 100.</p></details>}</div>
}
