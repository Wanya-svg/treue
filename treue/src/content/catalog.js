// Catalogue built on top of the existing src/data.js (not modified).
// Everything marked PLACEHOLDER must be replaced with confirmed client details.
import { gloves } from '../data'

const HEX = {
  Pink: '#FF3D8B', Black: '#111111', Silver: '#C4C8CF', 'Sky blue': '#6EC6F5', White: '#FFFFFF',
  Green: '#52D726', Grey: '#8A8F9C', Navy: '#14233F', Yellow: '#FFD21F', Orange: '#FF7A1A', Purple: '#8B5CF6',
}
const ALL = [7, 8, 9, 10, 11]

// Extra photos per glove (besides the main backhand shot). Add a file here once it exists.
const EXTRA = {
  'pink-black':   ['palm'],
  'pink-silver':  ['side', 'palm'],
  'sky-white':    ['side', 'palm'],
  'green-white':  ['palm'],
  'navy-yellow':  ['side', 'palm'],
}
// Viewing angle of each photo, in degrees.
const viewsFor = g => {
  const has = EXTRA[g.file] || []
  const src = n => `/images/gloves/${g.file}-${n}.png`
  const v = [{ angle: 0, label: 'Back', src: g.img }]
  if (has.includes('side')) v.push({ angle: 90, label: 'Side', src: src('side') })
  if (has.includes('palm')) v.push({ angle: 180, label: 'Palm', src: src('palm') })
  if (has.includes('side')) v.push({ angle: 270, label: 'Side', src: src('side'), repeat: true })
  return v
}

// PLACEHOLDER spec per photo: cut, colours, sizes, new/featured flags.
const SPEC = {
  'pink-black':   { cut: 'Negative cut',   colors: ['Pink', 'Black', 'White'], sizes: ALL,        isNew: true },
  'pink-silver':  { cut: 'Negative cut',   colors: ['Pink', 'Silver', 'Black'], sizes: ALL,              isNew: true },
  'sky-white':    { cut: 'Roll finger',    colors: ['Sky blue', 'White'], sizes: ALL,             isNew: true },
  'green-white':  { cut: 'Roll finger',    colors: ['Green', 'White'],   sizes: ALL,              isNew: true },
  'grey-green':   { cut: 'Flat cut',       colors: ['Grey', 'Green', 'White'], sizes: [8, 9, 10, 11],   isNew: false },
  'navy-yellow':  { cut: 'Flat cut',       colors: ['Navy', 'Yellow', 'White'], sizes: [7, 8, 9, 10],    isNew: false },
  'orange-white': { cut: 'Hybrid cut',     colors: ['Orange', 'White'],  sizes: ALL,              isNew: true },
}

export const products = gloves.map((g, i) => {
  const s = SPEC[g.file]
  const colors = s.colors.map(name => ({ name, hex: HEX[name] }))
  return {
    id: i + 1,
    slug: g.name.toLowerCase(),
    name: g.name,
    file: g.file,
    category: 'goalkeeper',
    cut: s.cut,
    price: g.price,
    colors,
    // Real colour variants only. Each photo is its own product, so this stays empty
    // until the client confirms variants; the swatch UI appears automatically when length > 1.
    variants: [],
    accent: g.accent,
    sizes: s.sizes,
    image: g.img,
    views: viewsFor(g),
    description: `${g.name} is a placeholder entry: a ${s.cut.toLowerCase()} goalkeeper glove in ${colors.map(c => c.name.toLowerCase()).join(' and ')}, with a soft palm and a wide wrist strap. Replace this line with the confirmed product details.`,
    isNew: s.isNew,
    featured: i < 6,
  }
})

export const bySlug = Object.fromEntries(products.map(p => [p.slug, p]))
export const byFile = Object.fromEntries(products.map(p => [p.file, p]))

export const categoryLabel = c => ({ goalkeeper: 'Goalkeeper' }[c] || c)

// Tabs come from the data, and only categories that actually have products are listed.
export const cutTabs = [
  { id: 'all', label: 'All Gloves', count: products.length },
  ...[...new Set(products.map(p => p.cut))].map(cut => ({ id: cut, label: cut, count: products.filter(p => p.cut === cut).length })),
]
export const colorOptions = [...new Set(products.flatMap(p => p.colors.map(c => c.name)))].sort()
export const sizeOptions = [...new Set(products.flatMap(p => p.sizes))].sort((a, b) => a - b)
export const pkr = n => `PKR ${n.toLocaleString('en-US')}`
