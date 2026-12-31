import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { ORDER, TOPICS } from '../lib/content'
import { money } from '../lib/estimate'
import { FAQ, TILES } from '../lib/plain'
import { rank } from '../lib/score'
import { useStore } from '../lib/store'
import type { Kind } from '../lib/types'
import { Kaka, KakaScene, type Mood } from '../ui/Brand'
import { Input } from '../ui/Form'
import { Icon } from '../ui/Icon'
import { Accordion, Button, Field, LinkButton, NumberInput, Select } from '../ui/kit'
import { Meter } from '../ui/Meter'
import { Motion } from '../ui/Motion'
/** The three answers that move each price most, with short labels. */
const QUICK: Record<Kind, [string, string][]> = {
  car: [['value', 'Car value'], ['age', 'Your age'], ['region', 'Region']], house: [['area', 'Floor area'], ['region', 'Region'], ['built', 'Built']], contents: [['home', 'Home'], ['region', 'Region'], ['excess', 'Excess']],
  health: [['age', 'Your age'], ['sex', 'Sex'], ['smoker', 'Smoker or vaper']], life: [['mortgage', 'Home loan'], ['income', 'Yearly pay'], ['age', 'Your age']], income: [['income', 'Yearly pay'], ['age', 'Your age'], ['job', 'Work']],
  trauma: [['income', 'Yearly pay'], ['age', 'Your age'], ['smoker', 'Smoker or vaper']], pet: [['pet', 'Pet'], ['petAge', 'Pet’s age'], ['level', 'Cover']], travel: [['dest', 'Going to'], ['days', 'Days'], ['age', 'Oldest traveller']],
}
/** What the kākā says about the price you pay now. */
function verdict(pay: number, low: number, high: number, trip: boolean): [Mood, string, string] {
  const mid = (low + high) / 2, un = trip ? '' : ' a month'
  if (!pay) return ['calm', `Expect to pay ${money(low)} to ${money(high)}${un}.`, 'What do you pay now? Add it above and I’ll tell you if it’s fair.']
  if (pay > high) return ['wow', `That’s ${money(pay - high)}${un} above the fair range.`, trip ? 'Get another quote before you buy.' : `A mid-range price could save you about ${money((pay - mid) * 12)} a year.`]
  if (pay < low) return ['happy', 'That’s below the usual range.', 'Check it covers everything you need.']
  return ['happy', 'You’re paying a fair price.', 'Compare once a year to keep it that way.']
}
export default function Home() {
  const { cat, answersFor, answer, estimateFor } = useStore(), id = useId(), [k, setK] = useState<Kind>('car'), [pays, setPays] = useState<Partial<Record<Kind, number | string>>>({}), a = answersFor(k), e = estimateFor(k), top = rank(cat, k, a).filter((x) => x.ranked).slice(0, 3), all = TOPICS[k].fields.flatMap(([, f]) => f)
  const trip = e.unit === 'trip', pay = Number(pays[k]) || 0, [mood, head, tail] = e.unavailable ? (['calm', 'I can’t estimate this one.', e.unavailable] as [Mood, string, string]) : verdict(pay, e.low, e.high, trip)
  return <>
    <section className="banner"><svg className="hills" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true"><path d="M0 110C180 30 330 40 520 100S900 150 1090 70s260-40 350 0V220H0Z" fill="#c5dfd6" /><path d="M0 160C240 90 420 120 640 155s460 20 800-35V220H0Z" fill="#a3cdb9" /><path d="M0 192C300 168 700 176 1440 186V220H0Z" fill="#7fb898" /></svg>
      <div className="wrap"><div className="say"><h1>Get the right cover at a fair price</h1><p>See what your insurance should cost, which insurers rate best, and what to ask for. Free for everyone in Aotearoa.</p><div className="btns"><Button onClick={() => document.getElementById('check')?.scrollIntoView()}>Check my price</Button><LinkButton to="/plan" variant="secondary">What do I need?</LinkButton></div></div><KakaScene /></div></section>
    <section className="wrap check" id="check"><h2>Is your insurance price fair?</h2><p className="sub">Tell us a little, and the kākā will check it for you.</p>
      <div className="checker"><div className="ask"><Field id={id} label="Insurance"><Select id={id} value={k} onChange={setK} options={ORDER.map((o) => ({ value: o, label: TOPICS[o].name, icon: o }))} /></Field>
        {QUICK[k].map(([fid, label]) => <Input key={k + fid} compact f={{ ...all.find((f) => f.id === fid)!, label }} value={a[fid]} onChange={(v) => answer(k, { [fid]: v })} />)}
        <Field id={id + 'p'} label={trip ? 'Your quote' : 'You pay a month'} className="now"><NumberInput id={id + 'p'} money value={pays[k] ?? ''} onChange={(v) => setPays({ ...pays, [k]: v })} placeholder="Optional" /></Field></div>
        <div className={'talk ' + (pay && !e.unavailable ? (pay > e.high ? 'hi' : 'ok') : '')} aria-live="polite"><Kaka size={76} mood={mood} /><p><b>{head}</b>{tail}</p></div>
        <div className="answer"><div><h3>Fair price</h3>{e.unavailable ? <p className="mut">Not available</p> : <><p className="price">{money(e.low)} – {money(e.high)}<span>{trip ? 'for the trip' : 'a month'}</span></p><Meter low={e.low} high={e.high} dots={pay ? [{ label: 'You pay', price: pay }] : []} /></>}</div>
          <div className="best"><h3>Best-rated insurers</h3><ol>{top.map((x) => <li key={x.id}><span>{x.id}</span><span className="meter"><span style={{ width: x.score + '%' }} /></span><b>{Math.round(x.score)}</b></li>)}</ol><LinkButton to={'/estimate/' + k} block>See full comparison</LinkButton></div></div></div></section>
    <section className="wrap sec"><div className="hrow"><h2>All insurance</h2><Link to="/plan" className="more">Not sure what you need?<Icon name="right" size={20} /></Link></div>
      <ul className="rows">{TILES.map(([x, name, line]) => { const y = estimateFor(x); return <li key={x}><Link to={'/estimate/' + x}><Motion name={x} size={44}><Icon name={x} size={26} /></Motion><span><b>{name}</b><small>{line}</small></span>{!y.unavailable && <em>{money(y.low)} – {money(y.high)}</em>}<Icon name="right" size={20} /></Link></li> })}</ul></section>
    <section className="wrap sec"><h2>Questions</h2><Accordion items={FAQ} /></section>
  </>
}
