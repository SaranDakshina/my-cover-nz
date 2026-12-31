/* Logo and kākā mascot. Artwork comes from tools/brand.py */
import { useEffect, useRef, useState } from 'react'
import face from '../brand/face.json'
import mark from '../brand/mark.json'
import word from '../brand/wordmark.json'
import scene from '../brand/scene.svg'
const raw = (h: string) => ({ dangerouslySetInnerHTML: { __html: h } }) // our own generated artwork only
export const Mark = ({ size = 40 }: { size?: number }) => <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" {...raw(mark)} />
export const Logo = ({ height = 40, light }: { height?: number; light?: boolean }) => <svg viewBox={`0 0 ${word.w} 64`} height={height} width={(height * word.w) / 64} role="img" aria-label="My Cover NZ"><g {...raw(mark)} /><path d={word.a} fill={light ? '#fff' : '#0b2a4a'} /><path d={word.b} fill={light ? '#a9c8f5' : '#1257c7'} /></svg>
export type Mood = 'calm' | 'happy' | 'wow'
export const Kaka = ({ size = 72, mood = 'calm' }: { size?: number; mood?: Mood }) => <svg viewBox="98 26 184 190" width={size} height={size} className={'kaka ' + mood} aria-hidden="true"><g className="hd"><g {...raw(face.head)} /><g className="ey" {...raw(face.eyeL + face.eyeR)} /><g className="ld" {...raw(face.lids)} /><g {...raw(face.beak)} /></g></svg>
/** The banner picture. The still image shows at once; the moving one takes over when it's ready. */
export function KakaScene() {
  const box = useRef<HTMLDivElement>(null), [on, setOn] = useState(false)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let dead = false, off = () => {}
    Promise.all([import('lottie-web/build/player/lottie_light'), import('../brand/scene.json')]).then(([l, d]) => {
      if (dead) return
      const an = l.default.loadAnimation({ container: box.current!, renderer: 'svg', loop: true, autoplay: false, animationData: structuredClone(d.default) })
      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? an.play() : an.pause())); io.observe(box.current!); setOn(true)
      off = () => { io.disconnect(); an.destroy() }
    }).catch(() => {})
    return () => { dead = true; off(); setOn(false) }
  }, [])
  return <div className="scene"><img src={scene} width="760" height="430" alt="A kākā, a native New Zealand parrot, spreading its wing over a family, their house and their car" style={on ? { opacity: 0 } : undefined} /><div ref={box} aria-hidden="true" /></div>
}
