import { useEffect, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence, useMotionValue, useSpring } from 'motion/react'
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
// Intro video, shown once per browser session. File: public/videos/intro.mp4
const INTRO = '/videos/intro.mp4'
const seenIntro = () => { try { return sessionStorage.getItem('treue-intro') === '1' } catch { return false } }
export function Preloader() {
  const [done, setDone] = useState(() => seenIntro() || matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [playing, setPlaying] = useState(false)
  const finish = () => { try { sessionStorage.setItem('treue-intro', '1') } catch {} setDone(true) }
  // Never trap the visitor: leave if the video has not started in 4s, or has run for 15s.
  useEffect(() => { if (done) return; const t = setTimeout(finish, playing ? 15000 : 4000); return () => clearTimeout(t) }, [done, playing])
  return <AnimatePresence>{!done && <motion.div className="loader" exit={{ y: '-100%' }} transition={{ duration: .6, ease: [.76,0,.24,1] }}>
    <video src={INTRO} autoPlay muted playsInline preload="auto" onPlaying={() => setPlaying(true)} onEnded={finish} onError={finish} />
    <button onClick={finish}>SKIP</button>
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
