import { useState, type ReactNode } from 'react'
import { ORDER, TOPICS } from '../lib/content'
import { Accordion, Badge, Button, Checkbox, ChoiceCards, Combo, Field, Notice, NumberInput, Segmented, Select, Slider, Tabs } from '../ui/kit'
import { Kaka, KakaScene, Logo, Mark } from '../ui/Brand'
import { Icon } from '../ui/Icon'
import { Meter } from '../ui/Meter'
import { Motion, type MotionName } from '../ui/Motion'
const Box = ({ t, children }: { t: string; children: ReactNode }) => <section className="card"><h2>{t}</h2><div className="show">{children}</div></section>
const COLORS = [['Navy', '--navy'], ['Blue', '--blue'], ['Blue tint', '--tint'], ['Green', '--green'], ['Amber', '--amber'], ['Red', '--red'], ['Kākā crimson', '--kaka'], ['Kākā brown', '--brown'], ['Line', '--line'], ['Page', '--bg']]
export default function Components() {
  const [v, set] = useState<any>({ sel: 'car', combo: '', n: 35, m: 18000, seg: 'no', card: 'full', sld: 12, chk: true, tab: 'a' }), up = (k: string) => (x: any) => set((o: any) => ({ ...o, [k]: x }))
  return <div className="wrap page kitpage"><h1>Components</h1><p className="sub">Every building block on the site, in one place.</p><div className="kit">
    <Box t="Logo"><Logo height={52} /><div className="onnavy"><Logo height={44} light /></div><div className="ics"><Mark size={64} /><Mark size={40} /><Mark size={24} /></div></Box>
    <Box t="Mascot"><div className="ics"><Kaka size={88} /><Kaka size={88} mood="happy" /><Kaka size={88} mood="wow" /></div><KakaScene /></Box>
    <Box t="Colours"><div className="sw">{COLORS.map(([n, c]) => <div key={c}><span style={{ background: `var(${c})` }} />{n}</div>)}</div></Box>
    <Box t="Text"><h1>Heading 1</h1><h2>Heading 2</h2><h3>Heading 3</h3><p>Body text for reading.</p><p className="hint">Small text for hints.</p></Box>
    <Box t="Buttons"><div className="btns"><Button>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="quiet">Quiet</Button><Button variant="danger">Danger</Button><Button icon="plus">With icon</Button><Button size="s">Small</Button><Button disabled>Off</Button></div></Box>
    <Box t="Dropdown"><Field id="c1" label="Insurance" help="Help opens here."><Select id="c1" value={v.sel} onChange={up('sel')} options={ORDER.map((o) => ({ value: o, label: TOPICS[o].name, icon: o }))} /></Field><Field id="c1d" label="Off"><Select id="c1d" value="a" disabled onChange={() => {}} options={[{ value: 'a', label: 'Not available' }]} /></Field></Box>
    <Box t="Search and choose"><Field id="c2" label="Insurer"><Combo id="c2" value={v.combo} onChange={up('combo')} placeholder="Choose or type" options={['State', 'Tower', 'AMI', 'AA Insurance', 'MAS', 'FMG', 'Cove']} /></Field></Box>
    <Box t="Number fields"><Field id="c3" label="Age"><NumberInput id="c3" label="Age" value={v.n} onChange={up('n')} step={1} min={16} max={99} unit="years" /></Field><Field id="c4" label="Money"><NumberInput id="c4" value={v.m} onChange={up('m')} money /></Field><Field id="c5" label="Error" error="Enter 16 to 99."><NumberInput id="c5" value={5} onChange={() => {}} invalid /></Field></Box>
    <Box t="Choices"><Field id="c6" label="Short choices" group><Segmented name="c6" value={v.seg} onChange={up('seg')} options={[{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }]} /></Field><Field id="c7" label="Choices with notes" group><ChoiceCards name="c7" value={v.card} onChange={up('card')} options={[{ value: 'full', label: 'Everything', note: 'Fixes both cars' }, { value: 'tp', label: 'Third party', note: 'Fixes theirs only' }]} /></Field></Box>
    <Box t="Slider and checkbox"><Field id="c8" label="Months off work" aside={v.sld + ' months'}><Slider id="c8" value={v.sld} min={3} max={24} onChange={up('sld')} /></Field><Checkbox checked={v.chk} onChange={up('chk')}>I have a car</Checkbox><Checkbox>I have a pet</Checkbox></Box>
    <Box t="Tabs and badges"><Tabs label="Example" value={v.tab} onChange={up('tab')} tabs={[['a', 'Insurers'], ['b', 'What’s covered'], ['c', 'Before you call']]} /><div className="btns"><Badge tone="blue">Top rated</Badge><Badge tone="green">Lowest price</Badge><Badge tone="amber">Example</Badge><Badge>You pay this now</Badge></div></Box>
    <Box t="Messages"><Notice>Helpful information.</Notice><Notice tone="good">Switching would save $432 a year.</Notice></Box>
    <Box t="Price meter"><Meter low={103} high={162} dots={[{ label: 'A', price: 88 }, { label: 'B', price: 131 }, { label: 'C', price: 184 }]} /></Box>
    <Box t="Accordion"><Accordion items={[['What is an excess?', 'The part you pay first when you claim.'], ['Can I buy here?', 'No. You buy from the insurer.']]} /></Box>
    <Box t="Icons"><div className="ics">{(['car', 'house', 'contents', 'health', 'life', 'income', 'trauma', 'pet', 'travel', 'info', 'check', 'close', 'plus', 'minus', 'down', 'right', 'open', 'del', 'shield'] as const).map((i) => <Icon key={i} name={i} />)}</div></Box>
    <Box t="Animations"><div className="ics">{(['car', 'house', 'contents', 'health', 'life', 'income', 'trauma', 'pet', 'travel', 'fair', 'good', 'deal', 'win'] as MotionName[]).map((m) => <Motion key={m} name={m} size={48} loop />)}</div></Box></div></div>
}
