import { useState } from 'react'
import { cloudReady, savePlan } from '../lib/cloud'
import { Button } from './kit'
import { copyText, phone } from '../lib/native'
import { useStore } from '../lib/store'
export function SaveBox() {
  const { s } = useStore(), [link, setLink] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  if (!cloudReady) return null
  const go = async () => { setBusy(true); setMsg(''); try { setLink(await savePlan(s)) } catch { setMsg('Couldn’t save. Check your internet connection and try again.') } setBusy(false) }
  return <section className="card keep"><h2>Save or share</h2><p className="sub">Get a private link to open or share this plan. Only people with the link can read it. It lasts 12 months.</p>
    <Button onClick={go} disabled={busy}>{busy ? 'Saving…' : link ? 'Save a new link' : 'Get a private link'}</Button>
    {link && <div className="linkbox"><div className="ctl"><input readOnly value={link} aria-label="Your private link" onFocus={(e) => e.target.select()} /></div><Button variant="secondary" onClick={async () => { try { await copyText(link); setMsg('Link copied. Anyone with it can see your plan.') } catch { setMsg('Press and hold the link to copy it.') } }}>Copy link</Button>{phone && <Button icon="share" onClick={() => phone!.share(link)}>Share</Button>}</div>}<p className="msg" role="status">{msg}</p></section>
}
