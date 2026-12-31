import { SOURCES, WORDS } from '../lib/content'
export default function Learn() {
  return <div className="wrap page learn"><h1>Insurance explained</h1><dl className="words">{WORDS.map(([w, d]) => <div key={w}><dt>{w}</dt><dd>{d}</dd></div>)}</dl>
    <h2>Switching insurer</h2><ul className="dots"><li>Keep your old cover until the new policy has started.</li><li>New health, life, income and trauma cover may leave out conditions you have now, even if your old policy covered them.</li><li>Ask whether you’ll get a refund for the time left on your old policy.</li></ul>
    <h2>How our estimates work</h2><p>We start from published New Zealand prices, then adjust for your answers. Some adjustments, such as the effect of a higher excess, are our own assumptions. Each calculator tells you which. Your real quote could be higher or lower.</p>
    <h2>How we score insurers</h2><p>Car, house and contents: value ratings count for 40%, independent customer surveys for 40% and online reviews for 20%. Each customer award adds 3 points.</p><p>Health: surveys count for 75% and online reviews for 25%. Life: price counts for 40%, claims paid for 40% and financial strength for 20%. Pet and travel use online reviews only.</p><p>When something isn’t known, we count it as 70 out of 100. No insurer pays to be here.</p>
    <h2>If something goes wrong</h2><p>Complain to your insurer first. If you can’t agree, their free disputes service can look at it. The insurer must tell you which one it uses.</p>
    <h2>Your privacy</h2><p>Your answers stay in this browser unless you ask for a private link. Then we store a locked copy that we can’t read. There are no ads or trackers.</p>
    <h2>Sources</h2><p>Checked 1 January 2027. Prices and ratings change, so check before you buy. We aren’t linked to any insurer or rating company.</p><ul className="src">{SOURCES.map(([n, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{n}</a></li>)}</ul></div>
}
