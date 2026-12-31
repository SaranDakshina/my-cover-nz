/* My Cover NZ component library. See them all at #/components */
import { useEffect, useId, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { Icon, type IconName } from './Icon'
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ')

/* Button */
type Look = { variant?: 'primary' | 'secondary' | 'quiet' | 'danger'; size?: 'm' | 's'; icon?: IconName; block?: boolean }
const look = ({ variant = 'primary', size = 'm', block }: Look) => cx('btn', variant, size, block && 'block')
export const Button = ({ variant, size, icon, block, children, ...p }: Look & ButtonHTMLAttributes<HTMLButtonElement>) => <button type="button" {...p} className={look({ variant, size, block })}>{icon && <Icon name={icon} size={20} />}{children}</button>
export const LinkButton = ({ to, children, icon, ...p }: Look & { to: string; children: ReactNode }) => <Link to={to} className={look(p)}>{icon && <Icon name={icon} size={20} />}{children}</Link>

/* Field: label, optional help and error around any control */
export function Field({ label, id, help, hint, error, aside, children, className, group }: { label: string; id: string; help?: string; hint?: string; error?: string; aside?: ReactNode; children: ReactNode; className?: string; group?: boolean }) {
  const [open, setOpen] = useState(false)
  return <div className={cx('field', className)} {...(group ? { role: 'radiogroup', 'aria-labelledby': id + '-l' } : {})}><div className="lab">{group ? <span id={id + '-l'}>{label}</span> : <label htmlFor={id} id={id + '-l'}>{label}</label>}
    {help && <button type="button" className="tip" aria-expanded={open} aria-label={`About: ${label}`} onClick={() => setOpen(!open)}><Icon name="info" size={18} /></button>}{aside && <span className="aside">{aside}</span>}</div>
    {open && <p className="help">{help}</p>}{children}{error ? <p className="err" id={id + '-e'}>{error}</p> : hint && <p className="hint" id={id + '-h'}>{hint}</p>}</div>
}

/* Popover list shared by Select and Combo */
function usePlace(anchor: RefObject<HTMLElement | null>, open: boolean, count: number) {
  const [st, set] = useState<React.CSSProperties>({ visibility: 'hidden' })
  useLayoutEffect(() => {
    if (!open) return
    const place = () => { const r = anchor.current!.getBoundingClientRect(), need = Math.min(430, count * 44 + 16), below = innerHeight - r.bottom - 12, up = below < need && r.top > below, w = Math.max(r.width, 180); set({ left: Math.max(8, Math.min(r.left, innerWidth - w - 8)), width: w, maxHeight: Math.min(430, (up ? r.top : below + 0) - (up ? 12 : 0)), ...(up ? { bottom: innerHeight - r.top + 6 } : { top: r.bottom + 6 }) }) }
    place(); addEventListener('scroll', place, true); addEventListener('resize', place)
    return () => { removeEventListener('scroll', place, true); removeEventListener('resize', place) }
  }, [open, count, anchor])
  return st
}
export type Option = { value: string | number; label: string; icon?: IconName; note?: string }
function List({ id, anchor, options, active, selected, onPick, onHover, onClose, labelledBy }: { id: string; anchor: RefObject<HTMLElement | null>; options: Option[]; active: number; selected?: string; onPick: (i: number) => void; onHover: (i: number) => void; onClose: () => void; labelledBy: string }) {
  const ul = useRef<HTMLUListElement>(null), st = usePlace(anchor, true, options.length)
  useEffect(() => { const out = (e: PointerEvent) => { if (!ul.current?.contains(e.target as Node) && !anchor.current?.contains(e.target as Node)) onClose() }; document.addEventListener('pointerdown', out); return () => document.removeEventListener('pointerdown', out) })
  useEffect(() => { ul.current?.children[active]?.scrollIntoView({ block: 'nearest' }) }, [active])
  return createPortal(<ul ref={ul} id={id} role="listbox" aria-labelledby={labelledBy} className="pop" style={st} onMouseDown={(e) => e.preventDefault()}>{options.map((o, i) => { const on = String(o.value) === selected; return <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={on} className={cx(i === active && 'act')} onPointerMove={() => i !== active && onHover(i)} onClick={() => onPick(i)}>{o.icon && <Icon name={o.icon} size={20} />}<span>{o.label}{o.note && <small>{o.note}</small>}</span>{on && <Icon name="check" size={20} />}</li> })}</ul>, document.body)
}

/* Select: replaces the system dropdown */
export function Select({ id, value, options, onChange, disabled, label, size }: { id: string; value: string | number; options: Option[]; onChange: (v: any) => void; disabled?: boolean; label?: string; size?: 's' }) {
  const btn = useRef<HTMLButtonElement>(null), [open, setOpen] = useState(false), at = Math.max(0, options.findIndex((o) => String(o.value) === String(value))), [act, setAct] = useState(at), typed = useRef({ s: '', t: 0 }), cur = options[at]
  const show = () => { setAct(at); setOpen(true) }, pick = (i: number) => { onChange(options[i].value); setOpen(false) }
  const key = (e: KeyboardEvent) => {
    const k = e.key, n = options.length
    if (k === 'Tab') return setOpen(false)
    if (k === 'Escape') { if (open) { e.preventDefault(); setOpen(false) } return }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(k)) {
      e.preventDefault(); if (!open) return show()
      if (k === 'Enter' || k === ' ') return pick(act)
      setAct(k === 'Home' ? 0 : k === 'End' ? n - 1 : k === 'ArrowDown' ? Math.min(n - 1, act + 1) : Math.max(0, act - 1))
    } else if (k.length === 1 && !e.ctrlKey && !e.metaKey) {
      const t = typed.current; t.s = Date.now() - t.t > 700 ? k : t.s + k; t.t = Date.now()
      const i = options.findIndex((o) => o.label.toLowerCase().startsWith(t.s.toLowerCase())); if (i >= 0) { if (!open) show(); setAct(i) }
    }
  }
  return <><button ref={btn} id={id} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={id + '-p'} aria-activedescendant={open ? `${id}-p-${act}` : undefined} {...(label ? { 'aria-label': label } : { 'aria-labelledby': `${id}-l ${id}-v` })} className={cx('ctl sel', size)} disabled={disabled} onClick={() => (open ? setOpen(false) : show())} onKeyDown={key} onBlur={() => setOpen(false)}>
    {cur?.icon && <Icon name={cur.icon} size={20} />}<span id={id + '-v'}>{cur?.label}</span><Icon name="down" size={22} /></button>
    {open && <List id={id + '-p'} anchor={btn} options={options} active={act} selected={String(value)} onPick={pick} onHover={setAct} onClose={() => setOpen(false)} labelledBy={id + '-l'} />}</>
}

/* Combo: type anything, or pick a suggestion */
export function Combo({ id, value, options, onChange, placeholder, invalid }: { id: string; value: string; options: string[]; onChange: (v: string) => void; placeholder?: string; invalid?: boolean }) {
  const box = useRef<HTMLDivElement>(null), [open, setOpen] = useState(false), [act, setAct] = useState(-1), exact = options.includes(value)
  const list = options.filter((o) => exact || o.toLowerCase().includes(value.trim().toLowerCase())).map((o) => ({ value: o, label: o })), vis = open && list.length > 0
  const pick = (i: number) => { onChange(list[i].label); setOpen(false); setAct(-1) }
  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!open) return setOpen(true); setAct(e.key === 'ArrowDown' ? Math.min(list.length - 1, act + 1) : Math.max(0, act - 1)) }
    else if (e.key === 'Enter' && vis && act >= 0) { e.preventDefault(); pick(act) } else if (e.key === 'Escape' || e.key === 'Tab') setOpen(false)
  }
  return <div ref={box} className={cx('ctl', invalid && 'bad')}><input id={id} role="combobox" aria-autocomplete="list" aria-expanded={vis} aria-controls={id + '-p'} aria-activedescendant={vis && act >= 0 ? `${id}-p-${act}` : undefined} aria-invalid={invalid} autoComplete="off" maxLength={60} placeholder={placeholder} value={value} onChange={(e) => { onChange(e.target.value); setOpen(true); setAct(-1) }} onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={key} /><Icon name="down" size={22} />
    {vis && <List id={id + '-p'} anchor={box} options={list} active={act} selected={exact ? value : undefined} onPick={pick} onHover={setAct} onClose={() => setOpen(false)} labelledBy={id + '-l'} />}</div>
}

/* Number: optional $ or unit, optional minus and plus */
export function NumberInput({ id, value, onChange, money, unit, min = 0, max = 999999999, step, decimals, invalid, describedBy, label, placeholder }: { placeholder?: string; id: string; value: number | string; onChange: (v: any) => void; money?: boolean; unit?: string; min?: number; max?: number; step?: number; decimals?: boolean; invalid?: boolean; describedBy?: string; label?: string }) {
  const n = Number(value) || 0, bump = (d: number) => onChange(Math.min(max, Math.max(min, n + d))), empty = value === '' || value == null
  return <div className={cx('ctl', !!step && 'stp', invalid && 'bad')}>{step && <button type="button" aria-label={`Less${label ? ': ' + label : ''}`} disabled={!empty && n <= min} onClick={() => bump(-step)}><Icon name="minus" size={20} /></button>}{money && <span className="fix">$</span>}
    <input id={id} inputMode={decimals ? 'decimal' : 'numeric'} autoComplete="off" placeholder={placeholder} aria-invalid={invalid} aria-describedby={describedBy} value={empty ? '' : decimals ? value : money ? n.toLocaleString('en-NZ') : value} onChange={(e) => { if (decimals) return onChange(e.target.value.replace(/[^0-9.]/g, '').slice(0, 10)); const d = e.target.value.replace(/[^0-9]/g, '').slice(0, 9); onChange(d === '' ? '' : +d) }} />
    {unit && <span className="fix">{unit}</span>}{step && <button type="button" aria-label={`More${label ? ': ' + label : ''}`} disabled={n >= max} onClick={() => bump(step)}><Icon name="plus" size={20} /></button>}</div>
}

/* Segmented: two or three short choices. Cards: choices that need a line of explanation */
export function Segmented({ name, value, options, onChange }: { name: string; value: any; options: Option[]; onChange: (v: any) => void }) {
  return <div className="seg">{options.map((o) => <label key={o.value}><input type="radio" name={name} checked={String(value) === String(o.value)} onChange={() => onChange(o.value)} /><span>{o.label}</span></label>)}</div>
}
export function ChoiceCards({ name, value, options, onChange }: { name: string; value: any; options: Option[]; onChange: (v: any) => void }) {
  return <div className="cards">{options.map((o) => <label key={o.value}><input type="radio" name={name} checked={String(value) === String(o.value)} onChange={() => onChange(o.value)} /><span><i /><b>{o.label}</b>{o.note && <small>{o.note}</small>}</span></label>)}</div>
}
export const Slider = ({ id, value, min, max, step, onChange, text }: { id: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; text?: string }) => <input id={id} className="sld" type="range" min={min} max={max} step={step} value={value} aria-valuetext={text} style={{ '--p': ((value - min) / (max - min)) * 100 + '%' } as React.CSSProperties} onChange={(e) => onChange(+e.target.value)} />
export const Checkbox = ({ checked, onChange, children }: { checked?: boolean; onChange?: (v: boolean) => void; children: ReactNode }) => <label className="chk"><input type="checkbox" {...(onChange ? { checked: !!checked, onChange: (e) => onChange(e.target.checked) } : {})} /><i><Icon name="check" size={16} /></i><span>{children}</span></label>

/* Display */
export const Badge = ({ tone, children }: { tone?: 'blue' | 'green' | 'amber'; children: ReactNode }) => <i className={cx('badge', tone)}>{children}</i>
export const Notice = ({ tone = 'info', children }: { tone?: 'info' | 'good'; children: ReactNode }) => <div className={cx('notice', tone)}><Icon name={tone === 'good' ? 'check' : 'info'} size={22} /><div>{children}</div></div>
export const Accordion = ({ items }: { items: [string, ReactNode][] }) => <div className="accord">{items.map(([q, a]) => <details key={q}><summary>{q}<Icon name="down" /></summary><div>{a}</div></details>)}</div>
export function Tabs({ tabs, value, onChange, label }: { tabs: readonly (readonly [string, string])[]; value: string; onChange: (v: string) => void; label: string }) {
  const id = useId(), key = (e: KeyboardEvent, i: number) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const j = (i + d + tabs.length) % tabs.length; onChange(tabs[j][0]); document.getElementById(id + j)?.focus() } }
  return <div className="tabs" role="tablist" aria-label={label}>{tabs.map(([k, l], i) => <button key={k} id={id + i} type="button" role="tab" aria-selected={k === value} tabIndex={k === value ? 0 : -1} onKeyDown={(e) => key(e, i)} onClick={() => onChange(k)}>{l}</button>)}</div>
}
