/* Plays a small Lottie animation once it scrolls into view, and again on hover.
   The player loads after the page, and the plain icon shows until then. */
import { useEffect, useRef, useState, type ReactNode } from 'react'
export type MotionName = 'car' | 'house' | 'contents' | 'health' | 'life' | 'income' | 'trauma' | 'pet' | 'travel' | 'fair' | 'good' | 'deal' | 'win' | 'empty'
export function Motion({ name, size = 72, wide, loop, delay = 0, children }: { name: MotionName; size?: number; wide?: boolean; loop?: boolean; delay?: number; children?: ReactNode }) {
  const box = useRef<HTMLSpanElement>(null), [ready, setReady] = useState(false)
  useEffect(() => {
    let dead = false, off = () => {}
    const el = box.current!, calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    Promise.all([import('lottie-web/build/player/lottie_light'), import('../lib/anims.json')]).then(([l, a]) => {
      if (dead) return
      const data = (a.default as Record<string, any>)[name], an = l.default.loadAnimation({ container: el, renderer: 'svg', loop: !!loop && !calm, autoplay: false, animationData: JSON.parse(JSON.stringify(data)) })
      setReady(true)
      let t = 0
      an.goToAndStop(loop ? 0 : data.op - 1, true) // rest on the finished picture until it's seen
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !calm) { t = window.setTimeout(() => (loop ? an.play() : an.goToAndPlay(0, true)), delay); if (!loop) io.disconnect() } else if (loop) an.pause() }, { threshold: 0.4 })
      io.observe(el)
      const host = el.closest('a'), again = () => { if (!calm && an.isPaused) an.goToAndPlay(0, true) }
      host?.addEventListener('pointerenter', again)
      off = () => { clearTimeout(t); io.disconnect(); host?.removeEventListener('pointerenter', again); an.destroy() }
    }).catch(() => {}) // keep the icon if the player can't load
    return () => { dead = true; off(); setReady(false) }
  }, [name, loop, delay])
  return <span className="motion" style={{ width: wide ? size * (4 / 3) : size, height: size }} aria-hidden="true"><span ref={box} className="mbox" />{!ready && <span className="mfall">{children}</span>}</span>
}
