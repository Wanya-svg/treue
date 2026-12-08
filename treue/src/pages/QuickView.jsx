import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import { Check, MessageCircle, ShoppingBag, X } from 'lucide-react'
import { sizeOptions, categoryLabel } from '../content/catalog'
import { useRegion } from '../currency'
import { wa } from '../data'
import Rotator from './Rotator'
import { addToCart, openCart } from './cart'
import './pages.css'

const ease = [.16, 1, .3, 1]

export default function QuickView({ p, onClose }) {
  const dlg = useRef(), closeRef = useRef(onClose)
  closeRef.current = onClose
  const [size, setSize] = useState(null), [err, setErr] = useState(false), [added, setAdded] = useState(false)
  const { formatPrice } = useRegion()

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
      <motion.div className="c-modal" ref={dlg} role="dialog" aria-modal="true" aria-label={`${p.name} quick view`} data-lenis-prevent
        initial={{ scale: .72, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .85, opacity: 0 }} transition={{ duration: .45, ease }}>
        <button className="c-x" aria-label="Close quick view" onClick={onClose}><X size={20} /></button>
        <Rotator p={p} />
        <div className="c-body">
          <p className="c-meta">{p.cut} | {categoryLabel(p.category)}</p>
          <h2 className="c-title">{p.name}</h2>
          <p className="c-price big">{formatPrice(p.price)}</p>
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
