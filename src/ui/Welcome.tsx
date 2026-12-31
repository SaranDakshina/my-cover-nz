/* App only: the animated splash, then a short welcome the first time. */
import { useEffect, useRef, useState } from 'react'
import { phone } from '../lib/native'
import { Hills, Kaka, KakaScene, Logo } from './Brand'
import { Button } from './kit'
import { Meter } from './Meter'
import { Motion } from './Motion'
const KEY = 'mycover-welcome'
const seen = () => { try { return !!localStorage.getItem(KEY) } catch { return true } }
const Rated = () => <ul className="demo">{([['State', 89], ['Tower', 85], ['AA Insurance', 83]] as const).map(([n, s]) => <li key={n}><span>{n}</span><span className="meter"><span style={{ width: s + '%' }} /></span><b>{s}</b></li>)}</ul>
const SLIDES = [
  { t: 'Kia ora!', d: 'I’m the kākā. I’ll help you get the right cover at a fair price.', art: <KakaScene /> },
  { t: 'Check your price', d: 'See if you’re paying too much.', art: <div className="wcard"><Kaka size={84} mood="wow" /><Meter low={103} high={162} dots={[{ label: 'Example price', price: 184 }]} /></div> },
  { t: 'Compare insurers', d: 'See who rates best, then add your quotes to find the best deal.', art: <div className="wcard"><Motion name="deal" size={84} /><Rated /></div> },
  { t: 'Your details stay private', d: 'They stay on this phone, unless you choose to make a private link.', art: <div className="wcard"><Motion name="good" size={120} /></div> },
]
export function Welcome() {
  const [step, setStep] = useState<'splash' | 'intro' | 'done'>('splash'), [at, setAt] = useState(0), box = useRef<HTMLDivElement>(null), first = useRef(!seen()), last = at === SLIDES.length - 1
  useEffect(() => {
    if (step !== 'splash') return
    const go = requestAnimationFrame(() => requestAnimationFrame(() => phone?.ready())) // our first frame is drawn: lift the launch screen
    const t = setTimeout(() => setStep(first.current ? 'intro' : 'done'), first.current ? 2600 : 1700)
    return () => { cancelAnimationFrame(go); clearTimeout(t) }
  }, [step])
  useEffect(() => { document.documentElement.classList.toggle('hold', step !== 'done'); return () => document.documentElement.classList.remove('hold') }, [step])
  const finish = () => { try { localStorage.setItem(KEY, '1') } catch { /* it will show again next time */ } setStep('done') }
  const to = (i: number) => box.current?.scrollTo({ left: i * box.current.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  if (step === 'done') return null
  if (step === 'splash') return <div className="splash" onClick={() => setStep(first.current ? 'intro' : 'done')} role="img" aria-label="My Cover NZ"><Hills /><div className="sbrand"><Logo height={64} /><p>The right cover at a fair price</p></div><KakaScene /></div>
  return <div className="welcome" role="dialog" aria-modal="true" aria-label="Welcome"><div className="wtop"><Logo height={34} />{!last && <Button variant="quiet" size="s" onClick={finish}>Skip</Button>}</div>
    <div className="slides" ref={box} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>{SLIDES.map((s, i) => <section key={s.t} aria-hidden={i !== at}><div className="wart">{s.art}</div><h1>{s.t}</h1><p>{s.d}</p></section>)}</div>
    <div className="wend"><div className="wdots" role="img" aria-label={`Screen ${at + 1} of ${SLIDES.length}`}>{SLIDES.map((s, i) => <i key={s.t} className={i === at ? 'on' : ''} />)}</div><Button block onClick={() => (last ? finish() : to(at + 1))}>{last ? 'Get started' : 'Next'}</Button></div></div>
}
