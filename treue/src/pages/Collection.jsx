import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { ArrowLeft, ArrowRight, Check, MessageCircle, Search, ShoppingBag, X } from 'lucide-react'
import { products, bySlug, cutTabs, colorOptions, sizeOptions, pkr, categoryLabel } from '../content/catalog'
import { wa } from '../data'
import GloveImg from './GloveImg'
import Rotator from './Rotator'
import { addToCart, openCart } from './cart'
import CartDrawer from './CartDrawer'
import './pages.css'

const ease = [.16, 1, .3, 1]
const SORTS = [['featured', 'Sort: Featured'], ['low', 'Price: low to high'], ['high', 'Price: high to low'], ['name', 'Name: A to Z']]
const BLANK = { q: '', color: '', size: '', sort: 'featured', tab: 'all' }

function Swatches({ p }) {
  // Only real colour variants get swatches.
  if (!p.variants || p.variants.length < 2) return null
  return <div className="c-sw">{p.variants.map((v, i) => <i key={v.name} title={v.name} className={i === 0 ? 'on' : ''} style={{ background: v.hex }} />)}</div>
}

function QuickAdd({ p }) {
  const [pick, setPick] = useState(false), [done, setDone] = useState(null)
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(null), 1800); return () => clearTimeout(t) }, [done])
  const add = s => { addToCart(p.slug, s); setPick(false); setDone(s); openCart({ slug: p.slug, size: s }) }
  if (pick) return <div className="c-qa-sizes" role="group" aria-label={`Choose a size for ${p.name}`} onKeyDown={e => e.key === 'Escape' && setPick(false)}>
    {p.sizes.map((s, i) => <button key={s} autoFocus={i === 0} aria-label={`Add size ${s}`} onClick={() => add(s)}>{s}</button>)}
    <button aria-label="Cancel" onClick={() => setPick(false)}><X size={14} /></button>
  </div>
  return <button className={`c-qa ${done ? 'ok' : ''}`} onClick={() => setPick(true)} aria-live="polite">
    {done ? <><Check size={15} /> ADDED · SIZE {done}</> : <><ShoppingBag size={15} /> ADD TO CART</>}
  </button>
}

function Tile({ p, i = 0, onOpen, plain }) {
  const motionProps = plain ? {} : {
    layout: 'position',
    initial: { opacity: 0, y: 40 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '0px 0px -40px 0px' },
    exit: { opacity: 0, scale: .96, transition: { duration: .22, ease } },
    transition: { duration: .6, ease, delay: (i % 4) * .06, layout: { duration: .45, ease } },
  }
  return <motion.li className="c-item" {...motionProps}>
    <button className="c-tile" data-cursor="VIEW" aria-label={`Quick view ${p.name}`} onClick={() => onOpen(p.slug)}>
      <GloveImg p={p} />
    </button>
    <div className="c-info">
      <h3><button onClick={() => onOpen(p.slug)}>{p.name}</button></h3>
      <p className="c-meta">{p.cut} | {categoryLabel(p.category)}</p>
      <p className="c-price">{pkr(p.price)}</p>
      <Swatches p={p} />
      <QuickAdd p={p} />
    </div>
  </motion.li>
}

function NewIn({ items, onOpen }) {
  const rail = useRef(), d = useRef({ down: false, x: 0, l: 0, moved: false })
  if (!items.length) return null
  const by = dir => rail.current.scrollBy({ left: dir * rail.current.clientWidth * .7, behavior: 'smooth' })
  return <section className="c-new" aria-label="New in">
    <div className="c-new-h"><h2>New In</h2>
      <div className="c-arrows"><button aria-label="Scroll new gloves left" onClick={() => by(-1)}><ArrowLeft size={18} /></button><button aria-label="Scroll new gloves right" onClick={() => by(1)}><ArrowRight size={18} /></button></div></div>
    <ul className="c-rail" ref={rail}
      onPointerDown={e => { if (e.pointerType === 'touch' || e.button !== 0 || e.target.closest('.c-qa, .c-qa-sizes')) return; d.current = { down: true, x: e.clientX, l: rail.current.scrollLeft, moved: false } }}
      onPointerMove={e => { const s = d.current; if (!s.down) return; const dx = e.clientX - s.x; if (Math.abs(dx) > 5) s.moved = true; if (s.moved) rail.current.scrollLeft = s.l - dx }}
      onPointerUp={() => { d.current.down = false }} onPointerLeave={() => { d.current.down = false }}
      onClickCapture={e => { if (d.current.moved) { e.preventDefault(); e.stopPropagation(); d.current.moved = false } }}>
      {items.map(p => <Tile key={p.slug} p={p} onOpen={onOpen} plain />)}
    </ul>
  </section>
}

function QuickView({ p, onClose }) {
  const dlg = useRef(), closeRef = useRef(onClose)
  closeRef.current = onClose
  const [size, setSize] = useState(null), [err, setErr] = useState(false), [added, setAdded] = useState(false)

  useEffect(() => {
    const prev = document.activeElement, root = dlg.current
    document.body.style.overflow = 'hidden'; window.lenis?.stop()
    const focusable = () => [...root.querySelectorAll('button:not([disabled]),a[href],input,[tabindex="0"]')]
    focusable()[0]?.focus()
    const key = e => {
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current() }
      if (e.key !== 'Tab') return
      const els = focusable(); if (!els.length) return
      const first = els[0], last = els[els.length - 1]
      if (!root.contains(document.activeElement)) { e.preventDefault(); first.focus() }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = ''; window.lenis?.start(); prev?.focus?.() }
  }, [])

  const link = wa(`Hi TREUE, I want to enquire about the ${p.name} gloves${size ? `, size ${size}` : ''}.`)

  return createPortal(
    <motion.div className="c-ov" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }} onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <motion.div className="c-modal" ref={dlg} role="dialog" aria-modal="true" aria-label={`${p.name} quick view`}
        initial={{ scale: .72, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .85, opacity: 0 }} transition={{ duration: .45, ease }}>
        <button className="c-x" aria-label="Close quick view" onClick={onClose}><X size={20} /></button>
        <Rotator p={p} />
        <div className="c-body">
          <p className="c-meta">{p.cut} | {categoryLabel(p.category)}</p>
          <h2 className="c-title">{p.name}</h2>
          <p className="c-price big">{pkr(p.price)}</p>
          <p className="c-desc">{p.description}</p>
          <div>
            <p className="c-lab" id="size-lab">SIZE <span>(placeholder sizes)</span></p>
            <div className="c-sizes" role="group" aria-labelledby="size-lab">
              {sizeOptions.map(s => { const ok = p.sizes.includes(s); return <button key={s} className="c-size" disabled={!ok} aria-pressed={size === s} onClick={() => { setSize(s); setErr(false); setAdded(false) }}>{s}</button> })}
            </div>
            {err && <p className="c-err" role="alert">Please choose a size first.</p>}
          </div>
          <button className="btn dark" aria-live="polite" onClick={() => { if (!size) return setErr(true); addToCart(p.slug, size); setAdded(true); onClose(); setTimeout(() => openCart({ slug: p.slug, size }), 500) }}>
            {added ? <><Check size={18} /> ADDED TO CART</> : <><ShoppingBag size={18} /> ADD TO CART</>}
          </button>
          {size
            ? <a className="btn blaze" href={link} target="_blank" rel="noreferrer"><MessageCircle size={18} /> ENQUIRE ON WHATSAPP</a>
            : <button className="btn blaze" onClick={() => setErr(true)}><MessageCircle size={18} /> ENQUIRE ON WHATSAPP</button>}
          <p className="c-note">Demo website. Prices and details are placeholders.</p>
        </div>
      </motion.div>
    </motion.div>, document.body)
}

export default function Collection() {
  const [sp, setSp] = useSearchParams()
  const [f, setF] = useState(BLANK)
  const set = (k, v) => setF(s => ({ ...s, [k]: v }))
  useEffect(() => { document.title = 'TREUE — Collection'; return () => { document.title = 'TREUE — Nothing Gets Past' } }, [])

  const list = useMemo(() => {
    const q = f.q.trim().toLowerCase()
    const r = products.filter(p =>
      (f.tab === 'all' || p.cut === f.tab) &&
      (!q || `${p.name} ${p.cut} ${p.colors.map(c => c.name).join(' ')}`.toLowerCase().includes(q)) &&
      (!f.color || p.colors.some(c => c.name === f.color)) &&
      (!f.size || p.sizes.includes(Number(f.size))))
    if (f.sort === 'low') r.sort((a, b) => a.price - b.price)
    if (f.sort === 'high') r.sort((a, b) => b.price - a.price)
    if (f.sort === 'name') r.sort((a, b) => a.name.localeCompare(b.name))
    return r
  }, [f])
  const dirty = f.q || f.color || f.size || f.sort !== 'featured' || f.tab !== 'all'

  const current = bySlug[sp.get('glove')]
  const open = useCallback(slug => setSp(prev => { const n = new URLSearchParams(prev); n.set('glove', slug); return n }), [setSp])
  const close = useCallback(() => setSp(prev => { const n = new URLSearchParams(prev); n.delete('glove'); return n }, { replace: true }), [setSp])

  return <>
    <header className="p-head">
      <p className="label">TREUE GOALKEEPER GLOVES</p>
      <h1 className="display">THE COLLECTION</h1>
    </header>
    <div className="c-page">
      <div className="c-wrap">
        <nav className="c-tabs" aria-label="Glove categories">
          {cutTabs.map(t => <button key={t.id} className="c-tab" aria-pressed={f.tab === t.id} onClick={() => set('tab', t.id)}>{t.label}<sup>{t.count}</sup></button>)}
        </nav>
        <div className="c-main">
          {/* New In only on the unfiltered view, so a chosen category/filter shows its results straight away */}
          {!dirty && <NewIn items={products.filter(p => p.isNew)} onOpen={open} />}
          <div className="c-bar" role="search">
            <label className="c-search"><Search size={16} /><span className="sr">Search gloves</span><input type="search" placeholder="Search gloves" value={f.q} onChange={e => set('q', e.target.value)} /></label>
            <select className="c-sel" aria-label="Filter by colour" value={f.color} onChange={e => set('color', e.target.value)}><option value="">All colours</option>{colorOptions.map(c => <option key={c}>{c}</option>)}</select>
            <select className="c-sel" aria-label="Filter by size" value={f.size} onChange={e => set('size', e.target.value)}><option value="">All sizes</option>{sizeOptions.map(s => <option key={s} value={s}>Size {s}</option>)}</select>
            <select className="c-sel" aria-label="Sort" value={f.sort} onChange={e => set('sort', e.target.value)}>{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            <button className="c-clear" disabled={!dirty} onClick={() => setF(BLANK)}>CLEAR ALL</button>
            <p className="c-count" aria-live="polite">{list.length} {list.length === 1 ? 'glove' : 'gloves'}</p>
          </div>
          {list.length
            ? <ul className="c-grid"><AnimatePresence mode="popLayout">{list.map((p, i) => <Tile key={p.slug} p={p} i={i} onOpen={open} />)}</AnimatePresence></ul>
            : <div className="c-empty"><h2>NO GLOVES MATCH.</h2><p>Try a different search or remove a filter.</p><button className="btn dark" onClick={() => setF(BLANK)}>RESET FILTERS</button></div>}
        </div>
      </div>
    </div>
    <CartDrawer hidden={!!current} />
    <AnimatePresence>{current && <QuickView key={current.slug} p={current} onClose={close} />}</AnimatePresence>
  </>
}
