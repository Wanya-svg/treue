import { useSyncExternalStore } from 'react'

export const BASE_CURRENCY = 'PKR'

export const REGIONS = [
  { code: 'PK', name: 'Pakistan', currency: 'PKR', flag: '🇵🇰', locale: 'en-PK', decimals: 0 },
  { code: 'US', name: 'United States', currency: 'USD', flag: '🇺🇸', locale: 'en-US', decimals: 2 },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP', flag: '🇬🇧', locale: 'en-GB', decimals: 2 },
  { code: 'EU', name: 'European Union', currency: 'EUR', flag: '🇪🇺', locale: 'en-IE', decimals: 2 },
  { code: 'AE', name: 'United Arab Emirates', currency: 'AED', flag: '🇦🇪', locale: 'en-AE', decimals: 2 },
  { code: 'SA', name: 'Saudi Arabia', currency: 'SAR', flag: '🇸🇦', locale: 'en-SA', decimals: 2 },
  { code: 'CA', name: 'Canada', currency: 'CAD', flag: '🇨🇦', locale: 'en-CA', decimals: 2 },
  { code: 'AU', name: 'Australia', currency: 'AUD', flag: '🇦🇺', locale: 'en-AU', decimals: 2 },
  { code: 'IN', name: 'India', currency: 'INR', flag: '🇮🇳', locale: 'en-IN', decimals: 0 },
]

export const REGION_BY_CODE = Object.fromEntries(REGIONS.map(r => [r.code, r]))

const REGION_KEY = 'treue-region'
const FX_CACHE_KEY = 'treue-fx-cache'
const CACHE_TTL_MS = 6 * 60 * 60 * 1000 // 6 hours

function loadRegionCode() {
  try {
    const saved = localStorage.getItem(REGION_KEY)
    if (saved && REGION_BY_CODE[saved]) return saved
  } catch {}
  return 'PK'
}

function loadCachedRates() {
  try {
    const raw = JSON.parse(localStorage.getItem(FX_CACHE_KEY))
    if (raw && raw.rates && typeof raw.rates === 'object' && typeof raw.fetchedAt === 'number') {
      return raw
    }
  } catch {}
  return null
}

function saveCachedRates(rates, fetchedAt, updatedUtc) {
  try {
    localStorage.setItem(FX_CACHE_KEY, JSON.stringify({ rates, fetchedAt, updatedUtc }))
  } catch {}
}

const initialCache = loadCachedRates()
let state = {
  regionCode: loadRegionCode(),
  rates: initialCache ? { PKR: 1, ...initialCache.rates } : { PKR: 1 },
  fetchedAt: initialCache?.fetchedAt || null,
  updatedUtc: initialCache?.updatedUtc || null,
  // 'base' | 'live' | 'cached' | 'loading' | 'unavailable'
  status: initialCache ? 'cached' : 'base',
}

const subs = new Set()
const emit = () => subs.forEach(fn => fn())
const setState = patch => { state = { ...state, ...patch }; emit() }

let inflight = null

async function fetchPrimary() {
  const res = await fetch('https://open.er-api.com/v6/latest/PKR')
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  if (data?.result !== 'success' || !data?.rates) throw new Error('Invalid FX payload')
  return { rates: data.rates, updatedUtc: data.time_last_update_utc || null }
}

async function fetchSecondary() {
  const res = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/pkr.json')
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  if (!data?.pkr || typeof data.pkr !== 'object') throw new Error('Invalid fallback FX payload')
  const rates = {}
  for (const r of REGIONS) {
    const val = data.pkr[r.currency.toLowerCase()]
    if (typeof val === 'number' && Number.isFinite(val)) rates[r.currency] = val
  }
  return { rates, updatedUtc: data.date || null }
}

export async function ensureExchangeRates(force = false) {
  const now = Date.now()
  const fresh = state.fetchedAt && (now - state.fetchedAt) < CACHE_TTL_MS && Object.keys(state.rates).length > 1
  if (!force && fresh) {
    if (state.status !== 'live') setState({ status: 'cached' })
    return state.rates
  }
  if (inflight) return inflight

  setState({ status: 'loading' })
  inflight = (async () => {
    try {
      let result
      try {
        result = await fetchPrimary()
      } catch {
        result = await fetchSecondary()
      }
      const merged = { PKR: 1, ...result.rates }
      const fetchedAt = Date.now()
      saveCachedRates(merged, fetchedAt, result.updatedUtc)
      setState({ rates: merged, fetchedAt, updatedUtc: result.updatedUtc, status: 'live' })
      return merged
    } catch {
      const hasStale = Object.keys(state.rates).length > 1
      setState({ status: hasStale ? 'cached' : 'unavailable' })
      return state.rates
    } finally {
      inflight = null
    }
  })()

  return inflight
}

export function setRegion(code) {
  if (!REGION_BY_CODE[code]) return
  try { localStorage.setItem(REGION_KEY, code) } catch {}
  setState({ regionCode: code })
  if (code !== 'PK') ensureExchangeRates()
}

// Automatically warm rates if user previously selected a non-PKR region
if (typeof window !== 'undefined' && state.regionCode !== 'PK') {
  ensureExchangeRates()
}

export function convertFromPKR(amountPKR, region = REGION_BY_CODE[state.regionCode], rates = state.rates) {
  const base = Number(amountPKR) || 0
  if (!region || region.currency === BASE_CURRENCY) {
    return { amount: base, currency: BASE_CURRENCY, converted: true }
  }
  const rate = rates?.[region.currency]
  if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
    // Graceful fallback: never fabricate a fake rate; fall back to base PKR
    return { amount: base, currency: BASE_CURRENCY, converted: false }
  }
  const factor = 10 ** region.decimals
  const rounded = Math.round(base * rate * factor) / factor
  return { amount: rounded, currency: region.currency, converted: true }
}

export function formatPrice(amountPKR, region = REGION_BY_CODE[state.regionCode], rates = state.rates) {
  const { amount, currency, converted } = convertFromPKR(amountPKR, region, rates)
  if (currency === BASE_CURRENCY || !converted) {
    return `PKR ${Math.round(amount).toLocaleString('en-US')}`
  }
  try {
    const formatted = new Intl.NumberFormat(region.locale, {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: region.decimals,
      maximumFractionDigits: region.decimals,
    }).format(amount)
    // Include currency code if Intl formatted with a symbol that doesn't already contain the code
    return formatted.includes(currency) ? formatted : `${formatted} ${currency}`
  } catch {
    return `${currency} ${amount.toFixed(region.decimals)}`
  }
}

const subscribe = fn => { subs.add(fn); return () => subs.delete(fn) }

export function useRegion() {
  const snap = useSyncExternalStore(subscribe, () => state)
  const region = REGION_BY_CODE[snap.regionCode] || REGIONS[0]
  return {
    region,
    regions: REGIONS,
    rates: snap.rates,
    status: snap.status,
    fetchedAt: snap.fetchedAt,
    setRegion,
    refreshRates: () => ensureExchangeRates(true),
    formatPrice: amountPKR => formatPrice(amountPKR, region, snap.rates),
    convertFromPKR: amountPKR => convertFromPKR(amountPKR, region, snap.rates),
  }
}
