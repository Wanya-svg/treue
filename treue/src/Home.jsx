import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useScroll, useTransform, useVelocity, useSpring, useAnimationFrame, useMotionValue, useInView, useReducedMotion, animate } from 'motion/react'
import { gsap } from 'gsap'
import { ArrowRight, MessageCircle } from 'lucide-react'
import { gloves, posts, RING_BG, wa } from './data'
import { byFile } from './content/catalog'
import { useRegion } from './currency'
import QuickView from './pages/QuickView'
import CartDrawer from './pages/CartDrawer'
import HeroVideo from './HeroVideo'

const ease = [.16,1,.3,1]
const up = { initial: { y: 60, opacity: 0 }, whileInView: { y: 0, opacity: 1 }, viewport: { once: true }, transition: { duration: .8, ease } }
const DESKTOP = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'

function Glove({ g }) {
  const [bad, setBad] = useState(null)
  return bad === g.img ? <div className="missing" style={{ borderColor: g.accent }}>{g.file}.png</div>
    : <img src={g.img} alt={`${g.name} goalkeeper glove`} onError={() => setBad(g.img)} />
}
function Video({ src, className, fallback }) {
  const ref = useRef(), [bad, setBad] = useState(false), seen = useInView(ref, { amount: .1 })
  useEffect(() => { const v = ref.current; if (!v) return; seen ? v.play().catch(() => {}) : v.pause() }, [seen])
  return bad ? fallback : <video ref={ref} className={className} src={src} muted loop playsInline autoPlay preload="metadata" onError={() => setBad(true)} />
}
function Hero() {
  const ref = useRef(), [playing, setPlaying] = useState(true)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const scale = useTransform(p, [0, 1], [1, 1.2]), y = useTransform(p, [0, 1], [0, -160]), fade = useTransform(p, [0, .8], [1, 0])
  return <section className="hero" ref={ref} >
    <motion.div className="media" style={{ scale }}><HeroVideo src="/videos/hero-catch.mp4" poster="/images/posters/hero-catch.jpg" playing={playing} setPlaying={setPlaying} fallback={<div className="herofall">Add public/videos/hero-catch.mp4</div>} /></motion.div>
    <div className="shade" />
    <motion.div className="copy" style={{ y, opacity: fade }}>
      <motion.p className="label" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.6 }}>TREUE GOALKEEPER GLOVES</motion.p>
      <h1 className="display">{['NOTHING','GETS','PAST.'].map((w, i) => <span className="mask" key={w}><motion.span initial={{ y: '110%', skewY: 8 }} animate={{ y: '0%', skewY: 0 }} transition={{ delay: 1.6 + i * .12, duration: .9, ease }}>{w}</motion.span></span>)}</h1>
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.1 }}>
        <p className="sub">Goalkeeper gloves built for grip, reflex and control.</p>
        <div className="row"><Link className="btn blaze" to="/collection">SHOP THE COLLECTION <ArrowRight size={16} /></Link>
        <button className="btn line" onClick={() => window.lenis ? window.lenis.scrollTo('#range', { offset: -72 }) : document.getElementById('range')?.scrollIntoView({ behavior: 'smooth' })}>SEE THE RANGE</button></div>
      </motion.div>
    </motion.div>
    <div className="scrollhint">SCROLL<i /></div>
  </section>
}
function Strip({ dir, cls }) {
  const x = useMotionValue(-25), { scrollY } = useScroll(), v = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 }), still = useReducedMotion()
  useAnimationFrame((_, d) => { if (still) return; let n = x.get() - dir * Math.min(d, 50) / 1000 * (3 + Math.abs(v.get()) / 150); if (n <= -50) n += 50; if (n > 0) n -= 50; x.set(n) })
  const tx = useTransform(x, n => `${n}%`)
  return <div className={`strip ${cls}`}><motion.div style={{ x: tx }}>{[0,1].map(k => <span key={k}>{'GRIP • REFLEX • CONTROL • SAVE • '.repeat(3)}</span>)}</motion.div></div>
}
function RingFallback({ onSelect, paused }) {
  const step = 360 / gloves.length
  const CRUISE_SPEED = -(360 / 48) // slow, controlled ~7.5 deg/sec
  const stageRef = useRef(null)
  const angleRef = useRef(0)
  const velRef = useRef(CRUISE_SPEED)
  const targetRef = useRef(null)
  const activeRef = useRef(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  const lastPointerTypeRef = useRef('mouse')
  const touchTapRef = useRef({ id: null, x: 0, y: 0, moved: false })
  const touchLockedRef = useRef(false)
  const [active, setActive] = useState(null)
  const reducedMotion = useReducedMotion()

  const focusCard = (i) => {
    const desired = -i * step
    const delta = ((desired - angleRef.current) % 360 + 540) % 360 - 180
    targetRef.current = angleRef.current + delta
    activeRef.current = i
    velRef.current = 0
    setActive(i)
  }

  const releaseCard = () => {
    targetRef.current = null
    activeRef.current = null
    touchLockedRef.current = false
    velRef.current = 0 // ramp smoothly back to cruise speed from rest
    setActive(null)
  }

  useEffect(() => {
    let raf, last = performance.now()
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (!pausedRef.current) {
        if (targetRef.current !== null) {
          // Smoothly ease to the hovered card and hold completely stationary once settled
          const diff = targetRef.current - angleRef.current
          if (Math.abs(diff) < 0.08) {
            angleRef.current = targetRef.current
          } else {
            angleRef.current += diff * (1 - Math.exp(-3.8 * dt))
          }
        } else if (!reducedMotion) {
          // Smoothly accelerate from 0 back to slow cruise speed on resume
          velRef.current += (CRUISE_SPEED - velRef.current) * (1 - Math.exp(-2.4 * dt))
          angleRef.current += velRef.current * dt
        }
      }
      if (stageRef.current) {
        stageRef.current.style.transform = `rotateX(-16deg) rotateY(${angleRef.current}deg)`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reducedMotion])

  useEffect(() => {
    const onDocPointerDown = (e) => {
      if (!touchLockedRef.current) return
      if (!e.target.closest?.('.ring-card')) releaseCard()
    }
    document.addEventListener('pointerdown', onDocPointerDown)
    return () => document.removeEventListener('pointerdown', onDocPointerDown)
  }, [])

  return (
    <div
      className={`ring3d ${active !== null ? 'is-focused' : ''}`}
      onPointerLeave={(e) => { if (e.pointerType !== 'touch' && !touchLockedRef.current) releaseCard() }}
    >
      <div className="ring3d-stage" ref={stageRef}>
        {gloves.map((g, i) => {
          const isActive = active === i
          return (
            <button
              type="button"
              key={g.file}
              className={`ring-card ${isActive ? 'is-active' : ''}`}
              aria-label={`Quick view ${g.name}`}
              style={{
                '--angle': `${i * step}deg`,
                '--accent': g.accent,
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === 'touch') return
                touchLockedRef.current = false
                focusCard(i)
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'touch' || touchLockedRef.current) return
                if (!e.relatedTarget?.closest?.('.ring-card')) releaseCard()
              }}
              onPointerDown={(e) => {
                lastPointerTypeRef.current = e.pointerType
                if (e.pointerType === 'touch') {
                  touchTapRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }
                }
              }}
              onPointerMove={(e) => {
                if (e.pointerType !== 'touch' || touchTapRef.current.id !== e.pointerId) return
                if (Math.hypot(e.clientX - touchTapRef.current.x, e.clientY - touchTapRef.current.y) > 10) {
                  touchTapRef.current.moved = true
                }
              }}
              onClick={() => {
                if (lastPointerTypeRef.current === 'touch') {
                  if (touchTapRef.current.moved) return
                  if (activeRef.current !== i) {
                    touchLockedRef.current = true
                    focusCard(i)
                    return
                  }
                }
                onSelect(g)
              }}
              onFocus={() => focusCard(i)}
              onBlur={(e) => {
                if (!e.currentTarget.parentElement?.contains(e.relatedTarget) && !touchLockedRef.current) {
                  releaseCard()
                }
              }}
            >
              <Glove g={g} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
function Ring() {
  const ref = useRef(), { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const scale = useTransform(p, [0, .5], [.7, 1]), x = useTransform(p, [0, 1], ['10%', '-60%'])
  const [quick, setQuick] = useState(null)
  const openQuick = (g) => { const prod = byFile[g.file]; if (prod) setQuick(prod) }
  return <section id="range" className="ring" ref={ref} style={{ background: RING_BG }}>
    <motion.div {...up}><p className="label center">THE COLLECTION</p><h2 className="display center">PICK YOUR <em>WEAPON</em></h2></motion.div>
    <motion.div className="outline display" aria-hidden="true" style={{ x }}>COLLECTION COLLECTION</motion.div>
    <motion.div className="ringbox" style={{ scale }}><Video src="/videos/ring.mp4" className="ringvid" fallback={<RingFallback onSelect={openQuick} paused={!!quick} />} /></motion.div>
    <Link className="btn volt" to="/collection">EXPLORE ALL GLOVES <ArrowRight size={16} /></Link>
    <CartDrawer hidden />
    <AnimatePresence>{quick && <QuickView key={quick.slug} p={quick} onClose={() => setQuick(null)} />}</AnimatePresence>
  </section>
}
const parts = [['PALM GRIP','Soft latex palm for wet and dry catches.'],['FINGER ZONE','Backhand support for stable fingers.'],['PUNCH ZONE','Padding across knuckles for clearances.'],['WRIST STRAP','Wide strap for a locked-in fit.']]
function Anatomy() {
  const ref = useRef()
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(ref)
    mm.add(DESKTOP, () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top top', end: '+=1800', pin: true, scrub: 1 } })
      tl.from('.disc', { scale: .5, rotate: -30 })
      gsap.utils.toArray('.call', ref.current).forEach((el, i) => {
        tl.from(el, { opacity: 0, x: i === 1 || i === 2 ? 80 : -80 })
          .from(el.querySelector('.wire'), { scaleX: 0 }, '<')
          .to('.spin', { rotate: i % 2 ? 8 : -8 }, '<')
      })
    })
    return () => mm.revert()
  }, [])
  return <div><section className="anatomy" ref={ref}>
    <h2 className="display center">ANATOMY OF A <em>SAVE</em></h2>
    <div className="grid"><div className="disc"><div className="spin"><Glove g={gloves[3]} /></div></div>
      {parts.map(([t, d], i) => <div className={`call c${i}`} key={t}><i className="wire" /><b>0{i+1}</b><h3 className="display">{t}</h3><p>{d}</p><small>DEMO COPY</small></div>)}</div>
  </section></div>
}
function Featured() {
  const ref = useRef(), track = useRef()
  const [activeIdx, setActiveIdx] = useState(null)
  const [shiftX, setShiftX] = useState(0)
  const { formatPrice } = useRegion()
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(DESKTOP, () => {
      const dist = () => Math.max(0, track.current.scrollWidth - document.documentElement.clientWidth)
      const st = gsap.to(track.current, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true } }).scrollTrigger
      // The pinned scene is driven by page scroll, so every input just moves the page scroll position
      // (list distance == scroll distance, 1:1). Down/right/drag-left = forward, up/left/drag-right = back.
      const cur = () => window.lenis ? window.lenis.scroll : window.scrollY
      const goto = y => { y = Math.min(st.end, Math.max(st.start, y)); window.lenis ? window.lenis.scrollTo(y, { immediate: true, force: true }) : window.scrollTo(0, y) }
      const el = ref.current, tr = track.current, drag = { on: false, x: 0, y: 0, moved: false }
      const wheel = e => { // horizontal trackpad / shift+wheel
        const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0)
        if (!d) return
        e.preventDefault(); goto(cur() + d)
      }
      const down = e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; drag.on = true; drag.x = e.clientX; drag.y = cur(); drag.moved = false }
      const move = e => { if (!drag.on) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) { drag.moved = true; tr.classList.add('dragging') } if (drag.moved) goto(drag.y - dx) }
      const up = () => { drag.on = false; tr.classList.remove('dragging') }
      const click = e => { if (drag.moved) { e.preventDefault(); e.stopPropagation(); drag.moved = false } }
      const noDrag = e => e.preventDefault()
      el.addEventListener('wheel', wheel, { passive: false }); tr.addEventListener('pointerdown', down)
      addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
      tr.addEventListener('click', click, true); tr.addEventListener('dragstart', noDrag)
      return () => {
        el.removeEventListener('wheel', wheel); tr.removeEventListener('pointerdown', down)
        removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up)
        tr.removeEventListener('click', click, true); tr.removeEventListener('dragstart', noDrag); tr.classList.remove('dragging')
      }
    })
    return () => mm.revert()
  }, [])

  const onEnter = (i, e) => {
    if (e.pointerType === 'touch') return
    const r = e.currentTarget.getBoundingClientRect()
    const centerDelta = (window.innerWidth / 2) - (r.left + r.width / 2)
    setShiftX(Math.max(-22, Math.min(22, Math.round(centerDelta * 0.14))))
    setActiveIdx(i)
  }

  return <div><section className="featured" ref={ref} onPointerLeave={() => { setActiveIdx(null); setShiftX(0) }}><h2 className="display">FEATURED <em>GLOVES</em></h2>
    <div className={`track ${activeIdx !== null ? 'has-focus' : ''}`} ref={track}>{gloves.slice(0, 6).map((g, i) => <Link to={`/collection?glove=${g.name.toLowerCase()}`} key={g.file} className={`card ${activeIdx === i ? 'is-focused' : ''}`} style={{ '--a': g.accent, '--shift': activeIdx === i ? `${shiftX}px` : '0px' }} onPointerEnter={e => onEnter(i, e)} onFocus={e => onEnter(i, e)} onBlur={() => setActiveIdx(null)}>
      <div><Glove g={g} /></div><h3 className="display">{g.name}</h3><p>{formatPrice(g.price)}</p></Link>)}</div></section></div>
}
function Shades() {
  const [i, setI] = useState(0), g = gloves[i]
  return <section className="shades"><h2 className="display center">EVERY SHADE OF <em style={{ color: g.accent }}>SAVE</em></h2>
    <div className="stage"><AnimatePresence mode="wait"><motion.div key={g.name} className="outline display big" initial={{ opacity: 0, x: 120 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -120 }}>{g.name}</motion.div></AnimatePresence>
      <motion.div className="disc" animate={{ boxShadow: `0 0 90px ${g.accent}88` }}><AnimatePresence mode="wait"><motion.div className="spin" key={g.file} initial={{ rotate: -120, scale: .4, opacity: 0, filter: 'blur(14px)' }} animate={{ rotate: 0, scale: 1, opacity: 1, filter: 'blur(0px)' }} exit={{ rotate: 120, scale: .4, opacity: 0, filter: 'blur(14px)' }} transition={{ duration: .35 }}><Glove g={g} /></motion.div></AnimatePresence></motion.div></div>
    <div className="swatches">{gloves.map((s, k) => <button key={s.file} aria-label={s.name} aria-pressed={k === i} className={k === i ? 'on' : ''} style={{ background: s.accent }} onClick={() => setI(k)} />)}</div>
    <h3 className="display center">{g.name}</h3></section>
}
function Count({ to, label }) {
  const ref = useRef(), seen = useInView(ref, { once: true }), [n, setN] = useState(0)
  useEffect(() => { if (seen) { const c = animate(0, to, { duration: 1.5, onUpdate: v => setN(Math.round(v)) }); return () => c.stop() } }, [seen, to])
  return <div ref={ref}><strong className="display">{n}</strong><span>{label}</span></div>
}
const Marq = ({ d, k }) => <div className={`marq m${k}`}><motion.div className="display" animate={{ x: d > 0 ? ['0%','-50%'] : ['-50%','0%'] }} transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}>{'READY FOR THE NEXT SHOT? '.repeat(4)}</motion.div></div>
export default function Home() {
  return <>
    <Hero />
    <div className="strips"><Strip dir={1} cls="v" /><Strip dir={-1} cls="e" /></div>
    <Ring /><Anatomy /><Featured /><Shades />
    <section className="numbers"><Count to={gloves.length} label="DESIGNS" /><Count to={gloves.length} label="COLORWAYS" /><Count to={5} label="SIZES (DEMO)" /></section>
    <section className="teaser"><h2 className="display">THE LOCKER <em>ROOM</em></h2><div>{posts.map(([c, t], i) => <motion.article key={t} {...up} transition={{ delay: i * .15, duration: .8 }}><Link to="/blog"><b>{c}</b><h3 className="display">{t}</h3><ArrowRight /></Link></motion.article>)}</div></section>
    <section className="cta">{[1,-1,1].map((d, k) => <Marq key={k} d={d} k={k} />)}
      <motion.a {...up} className="btn dark" href={wa('Hi TREUE, I want to know about your gloves.')} target="_blank" rel="noreferrer"><MessageCircle size={18} /> ENQUIRE ON WHATSAPP</motion.a></section>
  </>
}
