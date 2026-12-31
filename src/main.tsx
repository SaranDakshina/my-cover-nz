import { StrictMode, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, MemoryRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import '@fontsource-variable/public-sans'
import './style.css'
import { Store, useStore } from './lib/store'
import { Icon } from './ui/Icon'
import Home from './pages/Home'
import Estimate from './pages/Estimate'
import Quotes from './pages/Quotes'
import Plan from './pages/Plan'
import Learn from './pages/Learn'
import Open from './pages/Open'
import Components from './pages/Components'
import NotFound from './pages/NotFound'
const NAMES: Record<string, string> = { '/': 'My Cover NZ: compare insurance in New Zealand', '/quotes': 'Compare quotes | My Cover NZ', '/plan': 'My plan | My Cover NZ', '/learn': 'Learn | My Cover NZ' }
function App() {
  const { pathname } = useLocation(), { s } = useStore(), main = useRef<HTMLElement>(null), first = useRef(true)
  useEffect(() => { if (NAMES[pathname]) document.title = NAMES[pathname]; scrollTo(0, 0); if (first.current) first.current = false; else main.current?.focus({ preventScroll: true }) }, [pathname])
  return <><a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
    <header><div className="wrap"><Link to="/" className="logo"><Icon name="shield" size={28} />My Cover NZ</Link><nav aria-label="Main"><NavLink to="/" end className={() => (pathname === '/' || pathname.startsWith('/estimate') ? 'active' : '')}>Home</NavLink><NavLink to="/quotes">Best deal{s.quotes.length > 0 && <i>{s.quotes.length}</i>}</NavLink><NavLink to="/plan">My plan{s.plan.length > 0 && <i>{s.plan.length}</i>}</NavLink><NavLink to="/learn">Help</NavLink></nav></div></header>
    <main id="main" ref={main} tabIndex={-1}><Routes><Route path="/" element={<Home />} /><Route path="/estimate/:kind" element={<Estimate />} /><Route path="/quotes" element={<Quotes />} /><Route path="/plan" element={<Plan />} /><Route path="/learn" element={<Learn />} /><Route path="/open/:code" element={<Open />} /><Route path="/components" element={<Components />} /><Route path="*" element={<NotFound />} /></Routes></main>
    <footer><div className="wrap"><p>My Cover NZ gives general information and estimates. It isn’t financial advice, and we don’t sell insurance.</p><Link to="/learn">How it works, sources and privacy</Link></div></footer></>
}
// The preview host doesn't pass hash routes, so it keeps the page in memory
const Router = import.meta.env.VITE_PREVIEW ? MemoryRouter : HashRouter
createRoot(document.getElementById('root')!).render(<StrictMode><Router><Store><App /></Store></Router></StrictMode>)
