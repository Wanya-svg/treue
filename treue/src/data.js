// Placeholder names, prices and number: replace with real client details.
export const WHATSAPP = '920000000000'
export const RING_BG = '#111015' // match this to your ring video background
const g = (file, name, accent, price) => ({ file, name, accent, price, img: `/images/gloves/${file}.png` })
export const gloves = [
  g('pink-black','VIPER','#FF3D8B',4990), g('pink-silver','BLAZE','#F4A6C0',4990),
  g('sky-white','AERO','#6EC6F5',5490), g('green-white','VENOM','#52D726',5490),
  g('grey-green','TITAN','#1FA971',4490), g('navy-yellow','STRIKE','#FFD21F',4990),
  g('orange-white','FLARE','#FF7A1A',5490), g('purple-grey','PHANTOM','#8B5CF6',4490),
]
export const posts = [
  ['CARE','How to wash your gloves without killing the grip'],
  ['GEAR','Choosing the right finger cut'],
  ['TRAINING','Three reflex drills for sharper saves'],
]
export const wa = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`
