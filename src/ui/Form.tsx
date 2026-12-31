import { useId } from 'react'
import type { Answers, Field as F } from '../lib/types'
import { ChoiceCards, Field, NumberInput, Segmented, Select, Slider } from './kit'
/** Turns one question into the right component. */
export function Input({ f, value, onChange, compact }: { f: F; value: any; onChange: (v: any) => void; compact?: boolean }) {
  const id = useId(), base = { id, label: f.label, help: compact ? undefined : f.why, hint: compact ? undefined : f.hint }
  if (f.type === 'choice') {
    const o = f.options!.map(([v, l]) => ({ value: v, label: l, note: f.desc?.[v] }))
    if (compact || (o.length > 3 && !f.desc) || (!f.desc && o.some((x) => x.label.length > 16))) return <Field {...base}><Select id={id} value={value} options={o} onChange={onChange} /></Field>
    return f.desc ? <Field {...base} group className="wide"><ChoiceCards name={id} value={value} options={o} onChange={onChange} /></Field> : <Field {...base} group><Segmented name={id} value={value} options={o} onChange={onChange} /></Field>
  }
  if (f.type === 'range') { const text = f.unit ? `${value} ${f.unit}` : '$' + Number(value).toLocaleString('en-NZ'); return <Field {...base} aside={text}><Slider id={id} value={value} min={f.min!} max={f.max!} step={f.step} onChange={onChange} text={text} /></Field> }
  const n = Number(value), bad = value !== '' && value != null && ((f.min != null && n < f.min) || (f.max != null && n > f.max))
  return <Field {...base} error={bad ? `Enter ${f.min} to ${f.max}.` : undefined}><NumberInput id={id} label={f.label} value={value} onChange={onChange} money={f.type === 'money'} unit={compact && f.unit !== 'm²' ? undefined : f.unit} min={f.min} max={f.max} step={f.type === 'number' && f.unit !== 'm²' ? 1 : undefined} invalid={bad} describedBy={bad ? id + '-e' : base.hint ? id + '-h' : undefined} /></Field>
}
export const Fields = ({ groups, a, set }: { groups: [string, F[]][]; a: Answers; set: (p: Answers) => void }) => <>{groups.map(([t, fs]) => { const show = fs.filter((f) => !f.show || f.show(a)); return show.length ? <section className="card" key={t}><h2>{t}</h2><div className="grid">{show.map((f) => <Input key={f.id} f={f} value={a[f.id]} onChange={(v) => set({ [f.id]: v })} />)}</div></section> : null })}</>
