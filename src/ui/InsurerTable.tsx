import { Fragment, useState } from 'react'
import { money } from '../lib/estimate'
import { word, type Ranked } from '../lib/score'
import type { Kind, Quote } from '../lib/types'
import { Badge, Button } from './kit'
import { Icon } from './Icon'
import { QuoteForm } from './QuoteForm'
export function InsurerTable({ kind, rows, best, by, mine, unit }: { kind: Kind; rows: Ranked[]; best: string; by: Record<string, number>; mine: Quote[]; unit: string }) {
  const [open, setOpen] = useState(''), low = Object.entries(by).sort((x, y) => x[1] - y[1])[0]?.[0]
  return <div className="table"><table><thead><tr><th scope="col">Insurer</th><th scope="col">Score</th><th scope="col" className="r">{low ? 'Estimated price' : 'Your quote'}</th><th scope="col"><span className="vh">Details</span></th></tr></thead><tbody>
    {rows.map((x) => { const q = mine.filter((m) => m.insurer.toLowerCase() === x.id.toLowerCase()).at(-1), on = open === x.id
      return <Fragment key={x.id}><tr className={on ? 'on' : ''}><th scope="row"><span className="nm">{x.id}</span><span className="tags">{x.ranked && x.id === best && <Badge tone="blue">Top rated</Badge>}{x.id === low && <Badge tone="green">Lowest price</Badge>}</span></th>
        <td>{x.ranked ? <span className="rate"><b>{Math.round(x.score)}</b><span className="meter"><span style={{ width: x.score + '%' }} /></span><em>{word(x.score)}</em></span> : <span className="mut">Not enough data</span>}</td>
        <td className="r">{q ? <><b className="num">{money((q.price * q.freq) / (kind === 'travel' ? 1 : 12))}</b><small>your quote</small></> : by[x.id] ? <><b className="num">{money(by[x.id])}</b><small>{unit}</small></> : <Button variant="quiet" size="s" onClick={() => setOpen(on ? '' : x.id)}>Add</Button>}</td>
        <td className="x"><button className="icon" aria-expanded={on} aria-label={`${on ? 'Hide' : 'Show'} details for ${x.id}`} onClick={() => setOpen(on ? '' : x.id)}><Icon name="down" /></button></td></tr>
        {on && <tr className="det"><td colSpan={4}><div className="cols"><div><h4>Good to know</h4><ul className="pros"><li><Icon name="check" size={20} />{x.plus}</li><li className="con"><Icon name="info" size={20} />{x.minus}</li></ul>{x.url && <a className="link" href={x.url} target="_blank" rel="noreferrer">Go to {x.id}<Icon name="open" size={18} /></a>}</div>
          <div><h4>How it scored</h4>{x.parts.length ? <dl className="kv">{x.parts.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v == null ? 'Not known' : Math.round(v) + ' / 100'}</dd></div>)}</dl> : <p className="mut">There isn’t enough public data to score this insurer fairly.</p>}{x.satSrc && <p className="hint">Survey: {x.satSrc}</p>}</div></div>
          <h4>Add your quote from {x.id}</h4><QuoteForm kind={kind} insurer={x.id} /></td></tr>}</Fragment> })}</tbody></table></div>
}
