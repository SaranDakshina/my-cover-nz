import { Link } from 'react-router-dom'
import { TOPICS } from '../lib/content'
import { money } from '../lib/estimate'
import { FAQ, GROUPS, PLAIN } from '../lib/plain'
import { useStore } from '../lib/store'
import { Icon } from '../ui/Icon'
export default function Home() {
  const { estimateFor } = useStore()
  return <>
    <section className="intro"><div className="wrap hero"><div><h1>Find out what insurance should cost you</h1>
      <p>Insurance is confusing, and it’s hard to know if you’re paying too much. This free site shows you what a fair price looks like, and helps you choose the best insurer.</p>
      <div className="btns"><a className="btn light" href="#choose" onClick={(e) => { e.preventDefault(); document.getElementById('choose')?.scrollIntoView() }}>Choose what to protect</a><Link className="btn ghost" to="/plan">I don’t know what I need</Link></div>
      <p className="fine">Free. No sign-up. We don’t sell insurance.</p></div>
      <div className="demo"><p className="tagline">Example</p><h2>Sam’s $18,000 car, Auckland</h2>
        <ol><li><Icon name="shield" /><div><b>A fair price is about $103 to $162 a month</b><span>Our calculator worked this out from Sam’s answers.</span></div></li><li><Icon name="life" /><div><b>Sam asks three insurers for a price</b><span>They say $175, $140 and $118 a month.</span></div></li><li className="good"><Icon name="check" /><div><b>Sam picks $118 and saves $684 a year</b><span>Compared with the $175 price.</span></div></li></ol></div></div></section>
    <section className="wrap sec"><h2>What this site does</h2><ol className="steps"><li><i>1</i><h3>Tells you a fair price</h3><p>Answer simple questions, such as your age and what your car is worth. We show what people usually pay.</p></li><li><i>2</i><h3>Shows which insurers are good</h3><p>We bring together customer reviews, surveys and awards into one score out of 100.</p></li><li><i>3</i><h3>Finds your best deal</h3><p>Ask a few insurers for their price. Type the prices in, and we’ll show which one is best and what you’d save.</p></li></ol></section>
    <section className="wrap sec" id="choose"><h2>What do you want to protect?</h2><p className="sub">Choose one to open its calculator.</p>
      {GROUPS.map(([t, d, ks], g) => <div className={'grp g' + g} key={t}><h3>{t}</h3><p className="sub">{d}</p><ul className="picks">{ks.map((k) => { const e = estimateFor(k); return <li key={k}><Link to={'/estimate/' + k}><span className="chip"><Icon name={k} size={28} /></span><span className="ptxt"><b>{PLAIN[k].my}</b><small>{TOPICS[k].title}</small><span>{PLAIN[k].what}</span>{!e.unavailable && <em>Often {money(e.low)} to {money(e.high)} {e.unit === 'trip' ? 'a trip' : 'a month'}</em>}</span><Icon name="right" /></Link></li> })}</ul></div>)}
      <p className="hint">Prices shown are examples for a 35-year-old in Auckland, until you add your own answers.</p></section>
    <section className="wrap sec"><div className="card ask"><div><h2>Not sure what you need?</h2><p>Tick a few boxes, like “I have a car” or “I have a home loan”. We’ll list the insurance that usually comes first, and add up the cost.</p></div><Link className="btn" to="/plan">Help me decide</Link></div></section>
    <section className="wrap sec"><h2>Common questions</h2><div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}<Icon name="down" /></summary><p>{a}</p></details>)}</div></section>
  </>
}
