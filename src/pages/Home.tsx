import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { ORDER, TOPICS } from '../lib/content'
import { money } from '../lib/estimate'
import { FAQ, TILES } from '../lib/plain'
import { rank } from '../lib/score'
import { useStore } from '../lib/store'
import type { Kind } from '../lib/types'
import { Input } from '../ui/Form'
import { Icon } from '../ui/Icon'
import { Accordion, Field, LinkButton, Select } from '../ui/kit'
import { Meter } from '../ui/Meter'
import { Motion } from '../ui/Motion'
/** The three answers that move each price most, with short labels. */
const QUICK: Record<Kind, [string, string][]> = {
  car: [['value', 'Car value'], ['age', 'Your age'], ['region', 'Region']], house: [['area', 'Floor area'], ['region', 'Region'], ['built', 'Built']], contents: [['home', 'Home'], ['region', 'Region'], ['excess', 'Excess']],
  health: [['age', 'Your age'], ['sex', 'Sex'], ['smoker', 'Smoker or vaper']], life: [['mortgage', 'Home loan'], ['income', 'Yearly pay'], ['age', 'Your age']], income: [['income', 'Yearly pay'], ['age', 'Your age'], ['job', 'Work']],
  trauma: [['income', 'Yearly pay'], ['age', 'Your age'], ['smoker', 'Smoker or vaper']], pet: [['pet', 'Pet'], ['petAge', 'Pet’s age'], ['level', 'Cover']], travel: [['dest', 'Going to'], ['days', 'Days'], ['age', 'Oldest traveller']],
}
export default function Home() {
  const { cat, answersFor, answer, estimateFor } = useStore(), id = useId(), [k, setK] = useState<Kind>('car'), a = answersFor(k), e = estimateFor(k), top = rank(cat, k, a).filter((x) => x.ranked).slice(0, 3), all = TOPICS[k].fields.flatMap(([, f]) => f)
  return <>
    <section className="top"><div className="wrap"><h1>What should your insurance cost?</h1><p className="lead">Get a fair price and the best-rated insurers in seconds.</p>
      <div className="checker"><div className="ask"><Field id={id} label="Insurance"><Select id={id} value={k} onChange={setK} options={ORDER.map((o) => ({ value: o, label: TOPICS[o].name, icon: o }))} /></Field>
        {QUICK[k].map(([fid, label]) => <Input key={k + fid} compact f={{ ...all.find((f) => f.id === fid)!, label }} value={a[fid]} onChange={(v) => answer(k, { [fid]: v })} />)}</div>
        <div className="answer" aria-live="polite"><div className="fair"><div className="cap"><Motion name={k} size={48} key={k}><Icon name={k} size={28} /></Motion><h2>Fair price</h2></div>{e.unavailable ? <p>{e.unavailable}</p> : <><p className="price">{money(e.low)} – {money(e.high)}<span>{e.unit === 'trip' ? 'for the trip' : 'a month'}</span></p><Meter low={e.low} high={e.high} /></>}</div>
          <div className="best"><h2>Best rated</h2><ol>{top.map((x) => <li key={x.id}><span>{x.id}</span><span className="meter"><span style={{ width: x.score + '%' }} /></span><b>{Math.round(x.score)}</b></li>)}</ol><LinkButton to={'/estimate/' + k} block>See full comparison</LinkButton></div></div></div></div></section>
    <section className="wrap sec"><div className="hrow"><h2>All insurance</h2><Link to="/plan" className="more">Not sure what you need?<Icon name="right" size={20} /></Link></div>
      <ul className="rows">{TILES.map(([x, name, line]) => { const y = estimateFor(x); return <li key={x}><Link to={'/estimate/' + x}><Motion name={x} size={44}><Icon name={x} size={26} /></Motion><span><b>{name}</b><small>{line}</small></span>{!y.unavailable && <em>{money(y.low)} – {money(y.high)}</em>}<Icon name="right" size={20} /></Link></li> })}</ul></section>
    <section className="wrap sec"><h2>How it works</h2><ol className="how"><li><Motion name="fair" size={48} /><div><b>See a fair price</b><span>From your answers</span></div></li><li><Motion name="good" size={48} delay={250} /><div><b>Pick good insurers</b><span>Scored out of 100</span></div></li><li><Motion name="deal" size={48} delay={500} /><div><b>Find the best deal</b><span>Add your quotes</span></div></li></ol></section>
    <section className="wrap sec"><h2>Questions</h2><Accordion items={FAQ} /></section>
  </>
}
