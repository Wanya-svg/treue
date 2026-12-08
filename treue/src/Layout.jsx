import { useEffect, useRef, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence, useMotionValue, useSpring, animate } from 'motion/react'
import { Check, ChevronDown, Globe, Menu, X } from 'lucide-react'
import { useRegion } from './currency'

const links = [['/','HOME'],['/collection','COLLECTION'],['/blog','BLOG']]

export function RegionSelector() {
  const { region, regions, status, fetchedAt, setRegion } = useRegion()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDown = e => { if (!wrapRef.current?.contains(e.target)) setOpen(false) }
    const onKey = e => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  const statusText = () => {
    if (region.currency === 'PKR') return 'Base currency · PKR'
    if (status === 'loading') return 'Updating exchange rates…'
    if (status === 'unavailable') return 'Rates unavailable · showing PKR'
    const time = fetchedAt ? new Date(fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''
    return status === 'live' ? `Live rates${time ? ` · ${time}` : ''}` : `Cached rates${time ? ` · ${time}` : ''}`
  }

  return <div className="reg" ref={wrapRef}>
    <button type="button" className="reg-btn" aria-haspopup="listbox" aria-expanded={open} aria-label={`Select region, current: ${region.name} (${region.currency})`} onClick={() => setOpen(o => !o)}>
      <span className="reg-flag" aria-hidden="true">{region.flag}</span>
      <span className="reg-code">{region.currency}</span>
      <ChevronDown size={13} className={`reg-chev ${open ? 'open' : ''}`} aria-hidden="true" />
    </button>
    <AnimatePresence>{open && <motion.div className="reg-drop" role="listbox" aria-label="Select shopping region" data-lenis-prevent
      initial={{ opacity: 0, y: -8, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: .97 }} transition={{ duration: .18, ease: [.16,1,.3,1] }}>
      <div className="reg-head"><Globe size={13} aria-hidden="true" /> SELECT REGION</div>
      <div className="reg-list">
        {regions.map(r => {
          const active = r.code === region.code
          return <button type="button" role="option" aria-selected={active} key={r.code} className={`reg-opt ${active ? 'on' : ''}`}
            onClick={() => { setRegion(r.code); setOpen(false) }}>
            <span className="reg-flag" aria-hidden="true">{r.flag}</span>
            <span className="reg-name">{r.name}</span>
            <span className="reg-cur">{r.currency}</span>
            {active && <Check size={14} className="reg-chk" aria-hidden="true" />}
          </button>
        })}
      </div>
      <div className="reg-foot">{statusText()}</div>
    </motion.div>}</AnimatePresence>
  </div>
}

export function Nav() {
  const [solid, setSolid] = useState(false), [hide, setHide] = useState(false), [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const burgerRef = useRef(null), closeRef = useRef(null)
  useEffect(() => {
    let last = 0
    const on = () => { const y = scrollY; setSolid(y > 80); if (Math.abs(y - last) > 4) { setHide(y > 300 && y > last); last = y } }
    addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    open ? window.lenis?.stop() : window.lenis?.start()
    if (!open) return
    const onKey = e => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      window.lenis?.start()
      burgerRef.current?.focus()
    }
  }, [open])
  return <>
    <header className={`nav ${solid ? 'solid' : ''} ${hide && !open ? 'hide' : ''}`}>
      <Link to="/" className="logo">TREUE<i>.</i></Link>
      <nav aria-label="Primary navigation">{links.map(([to, l]) => <NavLink key={to} to={to}>{l}{pathname === to && <motion.span layoutId="line" />}</NavLink>)}</nav>
      <div className="nav-actions">
        <RegionSelector />
        <button ref={burgerRef} type="button" className="burger" aria-label="Open menu" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(true)}><Menu size={24} /></button>
      </div>
    </header>
    <AnimatePresence>{open && <motion.div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Site navigation" data-lenis-prevent className="menu"
      onClick={e => { if (e.target === e.currentTarget) setOpen(false) }}
      initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ ease: [.76,0,.24,1], duration: .5 }}>
      <button ref={closeRef} type="button" aria-label="Close menu" onClick={() => setOpen(false)}><X size={30} /></button>
      <nav aria-label="Mobile navigation">{links.map(([to, l], i) => <motion.div key={to} initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: .18 + i * .07 }}><NavLink className={({ isActive }) => `display ${isActive ? 'is-active' : ''}`} to={to} onClick={() => setOpen(false)}>{l}</NavLink></motion.div>)}</nav>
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
    <img className="loader-bg" src="/images/posters/intro.jpg" alt="" aria-hidden="true" />
    <video ref={vid} className="loader-vid" src="/videos/intro.mp4" poster="/images/posters/intro.jpg" autoPlay muted playsInline preload="auto" onEnded={() => setEnded(true)} onError={() => setEnded(true)} aria-hidden="true" />
    <div className="loader-shade" />
    <div className="loader-logo display">TREUE<i /></div>
    <button type="button" className="loader-skip" onClick={finish}>SKIP INTRO</button>
    <b style={{ width: `${n}%` }} />
  </motion.div>}</AnimatePresence>
}

export function Cursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100), sx = useSpring(x, { stiffness: 300, damping: 28 }), sy = useSpring(y, { stiffness: 300, damping: 28 })
  const [label, setLabel] = useState(''), [hide, setHide] = useState(false)
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const move = e => {
      x.set(e.clientX); y.set(e.clientY)
      const overCard = !!e.target.closest?.('.card, .ring-card, .c-tile, .p-rel a')
      setHide(overCard)
      setLabel(overCard ? '' : (e.target.closest?.('[data-cursor]')?.dataset.cursor || ''))
    }
    addEventListener('pointermove', move, { passive: true }); return () => removeEventListener('pointermove', move)
  }, [x, y])
  return <motion.div className={`cursor ${label ? 'big' : ''} ${hide ? 'off' : ''}`} style={{ x: sx, y: sy }}><span>{label}</span></motion.div>
}

export const Footer = () => <footer><motion.div className="display word" initial={{ y: 100, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }}>TREUE</motion.div>
  <div className="flinks">{links.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</div><small>Demo website. Names and prices are placeholders.</small></footer>
