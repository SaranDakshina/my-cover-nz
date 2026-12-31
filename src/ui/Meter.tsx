/* Shows where a price sits: low, fair or high. */
import { money } from '../lib/estimate'
export function Meter({ low, high, dots = [] }: { low: number; high: number; dots?: { label: string; price: number }[] }) {
  const span = high - low || 1, a = Math.max(0, low - span * 0.75), b = high + span * 0.75, at = (v: number) => Math.min(97, Math.max(3, ((v - a) / (b - a)) * 100)), L = at(low), H = at(high)
  return <div className={'pm' + (dots.length ? ' has' : '')} role="img" aria-label={`Fair price: ${money(low)} to ${money(high)}. ${dots.map((d) => `${d.label}: ${money(d.price)}`).join('. ')}`}>
    {dots.map((d) => <span key={d.label + d.price} className={'dot ' + (d.price < low ? 'lo' : d.price > high ? 'hi' : '')} style={{ left: at(d.price) + '%' }}><b>{money(d.price)}</b></span>)}
    <div className="track"><span className="lo" style={{ width: L + '%' }} /><span className="fair" style={{ width: H - L + '%' }} /><span className="hi" style={{ width: 100 - H + '%' }} /></div>
    <div className="marks"><span style={{ left: L + '%' }}>{money(low)}</span><span style={{ left: H + '%' }}>{money(high)}</span></div>
    <div className="zones"><span style={{ width: L + '%' }}>Low</span><span style={{ width: H - L + '%' }}>Fair price</span><span style={{ width: 100 - H + '%' }}>High</span></div></div>
}
