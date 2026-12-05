import { useState } from 'react'

// Glove photo with a labelled placeholder when the file is missing.
export default function GloveImg({ p, eager, style }) {
  const [bad, setBad] = useState(false)
  if (bad) return <div className="c-missing" style={{ borderColor: p.accent }}>{p.file}.png</div>
  return <img src={p.image} alt={`${p.name} goalkeeper glove`} width="600" height="600" style={style}
    loading={eager ? 'eager' : 'lazy'} decoding="async" draggable="false" onError={() => setBad(true)} />
}
