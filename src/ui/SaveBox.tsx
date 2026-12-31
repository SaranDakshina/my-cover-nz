import { useState } from 'react'
import { cloudReady, savePlan } from '../lib/cloud'
import { useStore } from '../lib/store'
export function SaveBox() {
  const { s } = useStore(), [link, setLink] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  if (!cloudReady) return null
  const go = async () => { setBusy(true); setMsg(''); try { setLink(await savePlan(s)) } catch { setMsg('Couldn’t save. Check your internet connection and try again.') } setBusy(false) }
  return <section className="card keep"><h2>Save or share</h2><p className="sub">Get a private link to open this plan on another device, or send it to your partner. It’s locked before it leaves your browser, so only people with the link can read it. It lasts 12 months.</p>
    <button className="btn" onClick={go} disabled={busy}>{busy ? 'Saving…' : link ? 'Save a new link' : 'Get a private link'}</button>
    {link && <div className="linkbox"><input readOnly value={link} aria-label="Your private link" onFocus={(e) => e.target.select()} /><button className="btn alt" onClick={async () => { try { await navigator.clipboard.writeText(link); setMsg('Link copied. Anyone with it can see your plan.') } catch { setMsg('Press and hold the link to copy it.') } }}>Copy link</button></div>}<p className="msg" role="status">{msg}</p></section>
}
