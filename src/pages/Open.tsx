import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '../ui/kit'
import { deletePlan, openPlan } from '../lib/cloud'
import { TOPICS } from '../lib/content'
import { clean, useStore, type Saved } from '../lib/store'
export default function Open() {
  const { code = '' } = useParams(), { replace } = useStore(), nav = useNavigate(), [x, set] = useState<Saved | null>(null), [st, setSt] = useState('load')
  useEffect(() => { let on = true; setSt('load'); openPlan(code).then((d) => { if (on) { if (d) { set(clean(d)); setSt('ok') } else setSt('gone') } }).catch(() => on && setSt('bad')); return () => { on = false } }, [code])
  return <div className="wrap page"><h1>Open a saved plan</h1>
    {st === 'load' && <p role="status">Opening the plan…</p>}
    {st === 'gone' && <p>This plan has expired or been deleted. <Link to="/plan">Start a new one</Link>.</p>}
    {st === 'bad' && <p>This link didn’t work. Check that you copied all of it, then try again.</p>}
    {st === 'deleted' && <p role="status">The saved copy is deleted, and this link no longer works.</p>}
    {st === 'ok' && x && <><p>It has {x.plan.length ? x.plan.map((k) => TOPICS[k].name.toLowerCase()).join(', ') : 'no cover chosen'}, and {x.quotes.length} {x.quotes.length === 1 ? 'quote' : 'quotes'}.</p><p className="sub">Opening it replaces what’s on this device.</p><div className="btns"><Button onClick={() => { replace(x); nav('/plan') }}>Open this plan</Button><Button variant="secondary" onClick={() => deletePlan(code).then(() => setSt('deleted')).catch(() => setSt('bad'))}>Delete the saved copy</Button></div></>}</div>
}
