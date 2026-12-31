import { useId, useState } from 'react'
import type { Answers, Field } from '../lib/types'
import { Icon } from './Icon'
export function Input({ f, value, onChange }: { f: Field; value: any; onChange: (v: any) => void }) {
  const id = useId(), [help, setHelp] = useState(false)
  const tip = f.why && <button type="button" className="tip" aria-expanded={help} aria-label={`About: ${f.label}`} onClick={() => setHelp(!help)}><Icon name="info" size={20} /></button>
  const note = <>{f.hint && <p className="hint" id={id + 'h'}>{f.hint}</p>}{f.why && help && <p className="hint why">{f.why}</p>}</>
  if (f.type === 'choice' || f.type === 'yesno') {
    if (f.options!.length > 3) return <div className="field"><div className="lab"><label htmlFor={id}>{f.label}</label>{tip}</div><select id={id} value={String(value)} onChange={(e) => onChange(f.options!.find(([o]) => String(o) === e.target.value)![0])}>{f.options!.map(([v, l]) => <option key={v} value={String(v)}>{l}</option>)}</select>{note}</div>
    const long = !!f.desc || f.options!.some(([, l]) => l.length > 16)
    return <div className={'field' + (long ? ' wide' : '') + (f.desc ? ' rich' : '')} role="radiogroup" aria-labelledby={id + 'l'}><div className="lab"><span id={id + 'l'}>{f.label}</span>{tip}</div><div className="seg">{f.options!.map(([v, l]) => <label key={v}><input type="radio" name={id} checked={String(value) === String(v)} onChange={() => onChange(v)} /><span>{l}{f.desc && <small>{f.desc[v]}</small>}</span></label>)}</div>{note}</div>
  }
  if (f.type === 'range') return <div className="field"><div className="lab"><label htmlFor={id}>{f.label}</label>{tip}<output htmlFor={id}>{f.unit ? `${value} ${f.unit}` : '$' + Number(value).toLocaleString('en-NZ')}</output></div><input id={id} type="range" min={f.min} max={f.max} step={f.step} value={value} onChange={(e) => onChange(+e.target.value)} />{note}</div>
  const num = Number(value), bad = value !== '' && value != null && ((f.min != null && num < f.min) || (f.max != null && num > f.max))
  return <div className="field"><div className="lab"><label htmlFor={id}>{f.label}</label>{tip}</div><div className={'box' + (bad ? ' bad' : '')}>{f.type === 'money' && <span>$</span>}
    <input id={id} inputMode="numeric" autoComplete="off" aria-invalid={bad} aria-describedby={bad ? id + 'e' : f.hint ? id + 'h' : undefined} value={value === '' || value == null ? '' : f.type === 'money' ? Number(value).toLocaleString('en-NZ') : value} onChange={(e) => { const d = e.target.value.replace(/[^0-9]/g, '').slice(0, 9); onChange(d === '' ? '' : +d) }} />{f.unit && <span>{f.unit}</span>}</div>
    {bad && <p className="err" id={id + 'e'}>Enter a number from {f.min} to {f.max}.</p>}{note}</div>
}
export const Fields = ({ groups, a, set }: { groups: [string, Field[]][]; a: Answers; set: (p: Answers) => void }) => <>{groups.map(([t, fs]) => { const show = fs.filter((f) => !f.show || f.show(a)); return show.length ? <section className="card" key={t}><h2>{t}</h2><div className="grid">{show.map((f) => <Input key={f.id} f={f} value={a[f.id]} onChange={(v) => set({ [f.id]: v })} />)}</div></section> : null })}</>
