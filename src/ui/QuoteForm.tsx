import { useId, useState, type FormEvent } from 'react'
import { ORDER, TOPICS } from '../lib/content'
import { useStore } from '../lib/store'
import type { Kind } from '../lib/types'
import { Button, Checkbox, Combo, Field, NumberInput, Select } from './kit'
const FREQ = [{ value: 12, label: 'Monthly' }, { value: 26, label: 'Fortnightly' }, { value: 52, label: 'Weekly' }, { value: 1, label: 'Yearly' }]
export function QuoteForm({ kind, insurer = '' }: { kind?: Kind; insurer?: string }) {
  const { cat, addQuote } = useStore(), id = useId()
  const [k, setK] = useState<Kind>(kind ?? 'car'), [n, setN] = useState(insurer), [p, setP] = useState(''), [f, setF] = useState(12), [x, setX] = useState<number | string>(500), [cur, setCur] = useState(false), [bad, setBad] = useState<'n' | 'p' | ''>(''), [done, setDone] = useState(false)
  const kk = kind ?? k, list = cat[cat[kk].same ?? kk].list, trip = kk === 'travel'
  const go = (e: FormEvent) => {
    e.preventDefault(); setDone(false); const price = parseFloat(p)
    if (!n.trim()) return setBad('n'); if (!(price > 0)) return setBad('p')
    addQuote({ kind: kk, insurer: n.trim(), price, freq: trip ? 1 : f, excess: Number(x) || 0, current: cur })
    setN(insurer); setP(''); setCur(false); setBad(''); setDone(true)
  }
  return <form className="qform" onSubmit={go} noValidate>
    {!kind && <Field id={id + 'k'} label="Insurance"><Select id={id + 'k'} value={k} onChange={setK} options={ORDER.map((o) => ({ value: o, label: TOPICS[o].name, icon: o }))} /></Field>}
    <Field id={id + 'n'} label="Insurer" error={bad === 'n' ? 'Enter the insurer.' : undefined}><Combo id={id + 'n'} value={n} onChange={(v) => { setN(v); setBad('') }} options={list.map((i) => i.id)} invalid={bad === 'n'} placeholder="Choose" /></Field>
    <Field id={id + 'p'} label="Price" error={bad === 'p' ? 'Enter the price.' : undefined}><NumberInput id={id + 'p'} value={p} onChange={(v) => { setP(v); setBad('') }} money decimals invalid={bad === 'p'} /></Field>
    <Field id={id + 'f'} label={trip ? 'For' : 'Paid'}><Select id={id + 'f'} value={trip ? 0 : f} onChange={setF} disabled={trip} options={trip ? [{ value: 0, label: 'The whole trip' }] : FREQ} /></Field>
    <Field id={id + 'x'} label="Excess"><NumberInput id={id + 'x'} value={x} onChange={setX} money /></Field>
    <div className="qend"><Checkbox checked={cur} onChange={setCur}>I pay this now</Checkbox><Button type="submit" icon="plus">Add quote</Button><span role="status" className="msg">{done && 'Added'}</span></div>
  </form>
}
