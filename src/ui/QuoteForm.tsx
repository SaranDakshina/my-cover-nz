import { useId, useState, type FormEvent } from 'react'
import { ORDER, TOPICS } from '../lib/content'
import { useStore } from '../lib/store'
import type { Kind } from '../lib/types'
export function QuoteForm({ kind, insurer = '', onDone }: { kind?: Kind; insurer?: string; onDone?: () => void }) {
  const { cat, addQuote } = useStore(), id = useId()
  const [k, setK] = useState<Kind>(kind ?? 'car'), [n, setN] = useState(insurer), [p, setP] = useState(''), [f, setF] = useState(12), [x, setX] = useState('500'), [cur, setCur] = useState(false), [msg, setMsg] = useState('')
  const kk = kind ?? k, list = cat[cat[kk].same ?? kk].list
  const go = (e: FormEvent) => {
    e.preventDefault(); const price = parseFloat(p.replace(/[^0-9.]/g, ''))
    if (!n.trim()) return setMsg('Enter the insurer’s name.')
    if (!(price > 0)) return setMsg('Enter the price you were quoted.')
    addQuote({ kind: kk, insurer: n.trim(), price, freq: kk === 'travel' ? 1 : f, excess: parseFloat(x.replace(/[^0-9.]/g, '')) || 0, current: cur })
    setN(insurer); setP(''); setCur(false); setMsg('Quote added'); onDone?.()
  }
  return <form className="qform" onSubmit={go} noValidate>
    {!kind && <div><label htmlFor={id + 'k'}>Insurance</label><select id={id + 'k'} value={k} onChange={(e) => setK(e.target.value as Kind)}>{ORDER.map((o) => <option key={o} value={o}>{TOPICS[o].name}</option>)}</select></div>}
    <div><label htmlFor={id + 'n'}>Insurer</label><input id={id + 'n'} list={id + 'l'} value={n} onChange={(e) => setN(e.target.value)} maxLength={60} autoComplete="off" /><datalist id={id + 'l'}>{list.map((i) => <option key={i.id} value={i.id} />)}</datalist></div>
    <div><label htmlFor={id + 'p'}>Price ($)</label><input id={id + 'p'} inputMode="decimal" value={p} onChange={(e) => setP(e.target.value)} autoComplete="off" /></div>
    <div><label htmlFor={id + 'f'}>{kk === 'travel' ? 'For' : 'Paid'}</label><select id={id + 'f'} value={kk === 'travel' ? 1 : f} onChange={(e) => setF(+e.target.value)} disabled={kk === 'travel'}>{kk === 'travel' ? <option value={1}>The whole trip</option> : <><option value={12}>Monthly</option><option value={26}>Fortnightly</option><option value={52}>Weekly</option><option value={1}>Yearly</option></>}</select></div>
    <div><label htmlFor={id + 'x'}>Excess ($)</label><input id={id + 'x'} inputMode="numeric" value={x} onChange={(e) => setX(e.target.value)} autoComplete="off" /></div>
    <label className="tick"><input type="checkbox" checked={cur} onChange={(e) => setCur(e.target.checked)} /> I pay this now</label>
    <button className="btn">Add quote</button><p className="msg" role="status">{msg}</p>
  </form>
}
