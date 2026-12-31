import { Link } from 'react-router-dom'
import { money } from '../lib/estimate'
import { FAQ, TILES } from '../lib/plain'
import { useStore } from '../lib/store'
import { Icon } from '../ui/Icon'
import { Motion } from '../ui/Motion'
import { Meter } from '../ui/Meter'
export default function Home() {
  const { estimateFor } = useStore()
  return <>
    <section className="intro"><div className="wrap hero"><div><h1>Are you paying too much for insurance?</h1><p>Check a fair price in a few taps.</p>
      <div className="btns"><Link className="btn light" to="/estimate/car">Check my car</Link><Link className="btn ghost" to="/plan">What do I need?</Link></div></div>
      <div className="demo"><p className="tagline">Example</p><h2>Three quotes for one car</h2><Meter low={103} high={162} dots={[{ label: 'First quote', price: 88 }, { label: 'Second quote', price: 131 }, { label: 'Third quote', price: 184 }]} /></div></div></section>
    <section className="wrap sec"><h2>What do you want to protect?</h2><ul className="tiles">{TILES.map(([k, name, line], i) => { const e = estimateFor(k); return <li key={k}><Link to={'/estimate/' + k}><Motion name={k} size={84} delay={i * 90}><Icon name={k} size={40} /></Motion><b>{name}</b><small>{line}</small>{!e.unavailable && <em>{money(e.low)}–{money(e.high)}<span>{e.unit === 'trip' ? ' a trip' : ' a month'}</span></em>}</Link></li> })}</ul><p className="hint wide-only">Example prices until you add your answers.</p></section>
    <section className="wrap sec"><h2>How it works</h2><ol className="how"><li><Motion name="fair" size={84}><Icon name="income" size={34} /></Motion><b>1. See a fair price</b></li><li><Motion name="good" size={84} delay={250}><Icon name="shield" size={34} /></Motion><b>2. Pick good insurers</b></li><li><Motion name="deal" size={84} delay={500}><Icon name="check" size={34} /></Motion><b>3. Find the best deal</b></li></ol></section>
    <section className="wrap sec"><h2>Questions?</h2><div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}<Icon name="down" /></summary><p>{a}</p></details>)}</div></section>
  </>
}
