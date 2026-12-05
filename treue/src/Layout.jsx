import { useEffect, useRef, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence, useMotionValue, useSpring, animate } from 'motion/react'
import { Menu, X } from 'lucide-react'

const links = [['/','HOME'],['/collection','COLLECTION'],['/blog','BLOG']]
export function Nav() {
  const [solid, setSolid] = useState(false), [hide, setHide] = useState(false), [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    let last = 0
    const on = () => { const y = scrollY; setSolid(y > 80); if (Math.abs(y - last) > 4) { setHide(y > 300 && y > last); last = y } }
    addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; open ? window.lenis?.stop() : window.lenis?.start() }, [open])
  return <>
    <header className={`nav ${solid ? 'solid' : ''} ${hide && !open ? 'hide' : ''}`}>
      <Link to="/" className="logo">TREUE<i>.</i></Link>
      <nav>{links.map(([to, l]) => <NavLink key={to} to={to}>{l}{pathname === to && <motion.span layoutId="line" />}</NavLink>)}</nav>
      <button className="burger" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button>
    </header>
    <AnimatePresence>{open && <motion.div className="menu" initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ ease: [.76,0,.24,1], duration: .5 }}>
      <button aria-label="Close menu" onClick={() => setOpen(false)}><X size={34} /></button>
      {links.map(([to, l], i) => <motion.div key={to} initial={{ x: -60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: .2 + i * .08 }}><Link className="display" to={to} onClick={() => setOpen(false)}>{l}</Link></motion.div>)}
    </motion.div>}</AnimatePresence>
  </>
}
export function Preloader() {
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const seen = (() => { try { return sessionStorage.getItem('treue-intro') } catch { return null } })()
  const [done, setDone] = useState(!!reduce || !!seen)
  const [n, setN] = useState(0), [ready, setReady] = useState(false), [ended, setEnded] = useState(false)
  const vid = useRef(null), prog = useRef(0)
  const finish = () => { try { sessionStorage.setItem('treue-intro', '1') } catch {} setDone(true) }

  // page assets loaded?
  useEffect(() => {
    if (done) return
    if (document.readyState === 'complete') { setReady(true); return }
    const f = () => setReady(true); addEventListener('load', f); return () => removeEventListener('load', f)
  }, [done])
  // lock scroll while the intro is up
  useEffect(() => { if (done) return; document.body.style.overflow = 'hidden'; window.lenis?.stop(); return () => { document.body.style.overflow = ''; window.lenis?.start() } }, [done])
  // counter follows the video; fallback timer if the video cannot play
  useEffect(() => {
    if (done) return
    const v = vid.current; let raf, fb
    const tick = () => { if (v && v.duration) { prog.current = Math.max(prog.current, Math.min(99, Math.round(v.currentTime / v.duration * 100))); setN(prog.current) } raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    const p = v?.play?.(); if (p?.catch) p.catch(() => { fb = setTimeout(() => setEnded(true), 1800) })
    const guard = setTimeout(() => setEnded(true), 9000)
    return () => { cancelAnimationFrame(raf); clearTimeout(fb); clearTimeout(guard) }
  }, [done])
  // leave only when the video finished AND the page is loaded
  useEffect(() => {
    if (done || !ended || !ready) return
    const c = animate(prog.current, 100, { duration: .35, onUpdate: x => setN(Math.round(x)), onComplete: () => setTimeout(finish, 120) })
    return () => c.stop()
  }, [ended, ready, done])

  return <AnimatePresence>{!done && <motion.div className="loader" role="status" aria-label="Loading TREUE" exit={{ y: '-100%' }} transition={{ duration: .7, ease: [.76,0,.24,1] }}>
    <video ref={vid} className="loader-vid" src="/videos/intro.mp4" poster="/images/posters/intro.jpg" autoPlay muted playsInline preload="auto" onEnded={() => setEnded(true)} onError={() => setEnded(true)} aria-hidden="true" />
    <div className="loader-shade" />
    <div className="loader-logo display">TREUE<i /></div>
    <span className="display">{String(n).padStart(2, '0')}<small>%</small></span>
    <button className="loader-skip" onClick={finish}>SKIP INTRO</button>
    <b style={{ width: `${n}%` }} />
  </motion.div>}</AnimatePresence>
}
export function Cursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100), sx = useSpring(x, { stiffness: 300, damping: 28 }), sy = useSpring(y, { stiffness: 300, damping: 28 })
  const [label, setLabel] = useState('')
  useEffect(() => {
    const move = e => { x.set(e.clientX); y.set(e.clientY); setLabel(e.target.closest?.('[data-cursor]')?.dataset.cursor || '') }
    addEventListener('pointermove', move); return () => removeEventListener('pointermove', move)
  }, [x, y])
  return <motion.div className={`cursor ${label ? 'big' : ''}`} style={{ x: sx, y: sy }}><span>{label}</span></motion.div>
}
export const Footer = () => <footer><motion.div className="display word" initial={{ y: 100, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }}>TREUE</motion.div>
  <div className="flinks">{links.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</div><small>Demo website. Names and prices are placeholders.</small></footer>
