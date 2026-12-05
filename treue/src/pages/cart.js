import { useSyncExternalStore } from 'react'

// Tiny cart store, saved in this browser only. No payments: orders go out on WhatsApp.
const KEY = 'treue-cart'
const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : [] } catch { return [] } }
let items = load()
const subs = new Set()
const save = next => { items = next; try { localStorage.setItem(KEY, JSON.stringify(items)) } catch {} subs.forEach(f => f()) }
const same = (i, slug, size) => i.slug === slug && i.size === size

export const addToCart = (slug, size) => save(items.some(i => same(i, slug, size))
  ? items.map(i => same(i, slug, size) ? { ...i, qty: i.qty + 1 } : i)
  : [...items, { slug, size, qty: 1 }])
export const changeQty = (slug, size, d) => save(items.map(i => same(i, slug, size) ? { ...i, qty: Math.max(1, i.qty + d) } : i))
export const removeItem = (slug, size) => save(items.filter(i => !same(i, slug, size)))
export const useCart = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, () => items)
