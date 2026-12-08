import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'motion/react'
import { Check, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { bySlug, pkr } from '../content/catalog'
import { useRegion } from '../currency'
import { wa } from '../data'
import { useCart, useDrawer, openCart, closeCart, changeQty, removeItem } from './cart'

const ease = [.16, 1, .3, 1]

function Panel({ lines, total, added, onClose, region, formatPrice }) {
  const ref = useRef()
  useEffect(() => {
    const prev = document.activeElement
    document.body.style.overflow = 'hidden'; window.lenis?.stop()
    ref.current.querySelector('button')?.focus()
    const key = e => {
      if (e.key === 'Escape') onClose()
      if (e.key !== 'Tab') return
      const els = [...ref.current.querySelectorAll('button,a[href]')], first = els[0], last = els[els.length - 1]
      if (!ref.current.contains(document.activeElement)) { e.preventDefault(); first.focus() }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = ''; window.lenis?.start(); prev?.focus?.() }
  }, [])
  const displayTotal = formatPrice(total)
  const totalSummary = region.currency === 'PKR' ? displayTotal : `${displayTotal} (${pkr(total)})`
  const msg = `Hi TREUE, I want to order:\n${lines.map(l => `- ${l.p.name}, size ${l.size} x${l.qty}`).join('\n')}\nTotal: ${totalSummary}`
  return <motion.div className="c-ov side" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
    <motion.div className="c-cart" ref={ref} role="dialog" aria-modal="true" aria-label="Your cart" data-lenis-prevent
      initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: .45, ease }}>
      <div className="c-cart-h"><h2>Your Cart</h2><button aria-label="Close cart" onClick={onClose}><X size={20} /></button></div>
      {added && lines.some(l => l.slug === added.slug && l.size === added.size) &&
        <p className="c-added" role="status"><Check size={16} /> {bySlug[added.slug].name}, size {added.size} added to cart</p>}
      <ul>
        {!lines.length && <p className="c-note">Cart is empty. Pick your weapon.</p>}
        {lines.map(l => <li key={`${l.slug}-${l.size}`}>
          <div className="pic"><img src={l.p.image} alt="" /></div>
          <div>
            <b>{l.p.name}</b>
            <p className="c-meta">Size {l.size}</p>
            <p className="c-price">{formatPrice(l.p.price * l.qty)}</p>
            <div className="c-qty">
              <button aria-label={`Decrease ${l.p.name} quantity`} onClick={() => changeQty(l.slug, l.size, -1)}><Minus size={14} /></button>
              {l.qty}
              <button aria-label={`Increase ${l.p.name} quantity`} onClick={() => changeQty(l.slug, l.size, 1)}><Plus size={14} /></button>
            </div>
          </div>
          <button className="c-del" aria-label={`Remove ${l.p.name}`} onClick={() => removeItem(l.slug, l.size)}><Trash2 size={14} /></button>
        </li>)}
      </ul>
      {lines.length > 0 && <>
        <div className="c-total"><span>Total</span><span>{displayTotal}</span></div>
        <a className="btn blaze" href={wa(msg)} target="_blank" rel="noreferrer"><MessageCircle size={18} /> ORDER ON WHATSAPP</a>
        <p className="c-note">{region.currency === 'PKR' ? 'No online payment. Demo prices.' : `Display estimate in ${region.currency} · Base price ${pkr(total)}.`}</p>
      </>}
      <button className="c-more" onClick={onClose}>CONTINUE SHOPPING</button>
    </motion.div>
  </motion.div>
}

export default function CartDrawer({ hidden }) {
  const { open, added } = useDrawer()
  const { region, formatPrice } = useRegion()
  useEffect(() => closeCart, [])
  const lines = useCart().filter(i => bySlug[i.slug]).map(i => ({ ...i, p: bySlug[i.slug] }))
  const count = lines.reduce((n, l) => n + l.qty, 0), total = lines.reduce((n, l) => n + l.qty * l.p.price, 0)
  return createPortal(<>
    {!hidden && <button className="c-cart-btn" aria-label={`Open cart, ${count} items`} onClick={() => openCart()}><ShoppingBag size={18} /> CART <b>{count}</b></button>}
    <AnimatePresence>{open && <Panel lines={lines} total={total} added={added} onClose={closeCart} region={region} formatPrice={formatPrice} />}</AnimatePresence>
  </>, document.body)
}
