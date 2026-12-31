import { StrictMode, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, MemoryRouter, Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import '@fontsource-variable/public-sans'
import './style.css'
import './app.css'
import { isApp } from './lib/native'
import { Store, useStore } from './lib/store'
import { Logo } from './ui/Brand'
import { Icon } from './ui/Icon'
import { Welcome } from './ui/Welcome'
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
  const deep = /^\/(estimate|open|components)/.test(pathname), nav = useNavigate()
  /** Phone back button: close an open list, then go back a page, then Home. False lets the app close. */
  const goBack = () => {
    if (document.querySelector('.pop')) { document.dispatchEvent(new PointerEvent('pointerdown')); return true }
    const slides = document.querySelector('.slides')
    if (slides && slides.scrollLeft > 10) { slides.scrollBy({ left: -slides.clientWidth, behavior: 'smooth' }); return true }
    if (slides) return false
    if (pathname === '/') return false
    if ((history.state?.idx ?? 0) > 0) nav(-1); else nav('/', { replace: true })
    return true
  }
  useEffect(() => { (window as any).appBack = goBack })
  return <>{isApp && <Welcome />}<a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
    <header><div className="wrap">{isApp && deep && <button className="icon" aria-label="Back" onClick={() => goBack()}><Icon name="back" /></button>}<Link to="/" className="logo"><Logo height={40} /></Link><nav aria-label="Main"><NavLink to="/" end className={() => (pathname === '/' || pathname.startsWith('/estimate') ? 'active' : '')}><Icon name="tab_home" />Home</NavLink><NavLink to="/quotes"><Icon name="tab_deal" />Best deal{s.quotes.length > 0 && <i>{s.quotes.length}</i>}</NavLink><NavLink to="/plan"><Icon name="tab_plan" />My plan{s.plan.length > 0 && <i>{s.plan.length}</i>}</NavLink><NavLink to="/learn"><Icon name="tab_help" />Help</NavLink></nav></div></header>
    <main id="main" ref={main} tabIndex={-1}><Routes><Route path="/" element={<Home />} /><Route path="/estimate/:kind" element={<Estimate />} /><Route path="/quotes" element={<Quotes />} /><Route path="/plan" element={<Plan />} /><Route path="/learn" element={<Learn />} /><Route path="/open/:code" element={<Open />} /><Route path="/components" element={<Components />} /><Route path="*" element={<NotFound />} /></Routes></main>
    <footer><div className="wrap"><p>My Cover NZ gives general information and estimates. It isn’t financial advice, and we don’t sell insurance.</p><Link to="/learn">How it works, sources and privacy</Link></div></footer></>
}
// The preview host doesn't pass hash routes, so it keeps the page in memory
document.documentElement.classList.toggle('app', isApp)
const Router = import.meta.env.VITE_PREVIEW ? MemoryRouter : HashRouter
createRoot(document.getElementById('root')!).render(<StrictMode><Router><Store><App /></Store></Router></StrictMode>)
