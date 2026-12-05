import { useEffect, useRef, useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'
import { RotateCw, ZoomIn, ZoomOut } from 'lucide-react'

const wrap = a => ((a % 360) + 360) % 360
const diff = (a, b) => ((a - b + 540) % 360) - 180

// Photo-based 3D viewer: real photos placed at fixed angles, turned in CSS perspective.
export default function Rotator({ p }) {
  const views = p.views, canSpin = views.length > 1
  const reduce = useReducedMotion()
  const [angle, setAngle] = useState(0), [zoom, setZoom] = useState(1), [pan, setPan] = useState({ x: 0, y: 0 }), [drag, setDrag] = useState(false)
  const anim = useRef(), last = useRef(null)
  const stop = () => anim.current?.stop()
  const turn = (to, duration) => {
    stop()
    if (reduce) return setAngle(to)
    anim.current = animate(angle, to, { duration, ease: [.16, 1, .3, 1], onUpdate: setAngle })
  }

  // One full turn when the viewer opens.
  useEffect(() => {
    if (canSpin && !reduce) anim.current = animate(0, 360, { duration: 2.6, delay: .35, ease: 'easeInOut', onUpdate: setAngle })
    return stop
  }, [])

  const a = wrap(angle)
  // Show the photo closest to the current angle and tilt it by the difference.
  const view = views.reduce((best, v) => Math.abs(diff(a, v.angle)) < Math.abs(diff(a, best.angle)) ? v : best)
  const off = canSpin ? diff(a, view.angle) : Math.max(-30, Math.min(30, diff(a, 0)))
  const tilt = Math.max(-82, Math.min(82, off * (views.length > 2 ? 1.1 : .9)))

  const setZ = z => { setZoom(z); if (z === 1) setPan({ x: 0, y: 0 }) }
  const down = e => { stop(); e.currentTarget.setPointerCapture(e.pointerId); last.current = { x: e.clientX, y: e.clientY }; setDrag(true) }
  const move = e => {
    if (!last.current) return
    const dx = e.clientX - last.current.x, dy = e.clientY - last.current.y
    last.current = { x: e.clientX, y: e.clientY }
    if (zoom > 1) {
      const r = e.currentTarget.getBoundingClientRect(), mx = r.width * (zoom - 1) / 2, my = r.height * (zoom - 1) / 2
      setPan(q => ({ x: Math.max(-mx, Math.min(mx, q.x + dx)), y: Math.max(-my, Math.min(my, q.y + dy)) }))
    } else setAngle(v => canSpin ? v + dx * .8 : Math.max(-30, Math.min(30, v + dx * .4)))
  }
  const up = () => { last.current = null; setDrag(false); if (!canSpin && zoom === 1) setAngle(0) }
  const key = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault(); stop(); const d = e.key === 'ArrowLeft' ? -15 : 15
    setAngle(v => canSpin ? v + d : Math.max(-30, Math.min(30, v + d)))
  }

  return <div className="c-view" style={{ '--a': p.accent }}>
    <div className={`c-stage ${drag ? 'drag' : ''} ${zoom > 1 ? 'zoomed' : ''}`} tabIndex={0} aria-label={`${p.name} glove viewer. Use left and right arrow keys to rotate.`}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key} onDoubleClick={() => setZ(zoom > 1 ? 1 : 2)}>
      <div className="c-zoomer" style={{ transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom})` }}>
        {/* all views stay mounted so switching never flickers */}
        {views.filter(v => !v.repeat).map(v => <img key={v.src} src={v.src} draggable="false"
          alt={v.src === view.src ? `${p.name} glove, ${v.label.toLowerCase()} view` : ''}
          style={{ opacity: v.src === view.src ? 1 : 0, transform: `perspective(900px) rotateY(${tilt}deg)` }} />)}
      </div>
    </div>
    <div className="c-ctrl">
      {canSpin
        ? <input type="range" min="0" max="359" value={Math.round(a) % 360} aria-label="Rotate glove" onChange={e => { stop(); setZ(1); setAngle(Number(e.target.value)) }} />
        : <span className="c-hint">ONLY ONE PHOTO · MORE ANGLES COMING</span>}
      <div className="c-ctrl-row">
        {canSpin && views.filter(v => !v.repeat).map(v => <button key={v.label} aria-pressed={view.label === v.label} onClick={() => turn(angle + diff(v.angle, a), .7)}>{v.label}</button>)}
        {canSpin && <button aria-label="Spin 360 degrees" onClick={() => { setZ(1); turn(angle + 360, 2.4) }}><RotateCw size={16} /></button>}
        <button className="push" aria-label="Zoom out" disabled={zoom === 1} onClick={() => setZ(Math.max(1, zoom - .5))}><ZoomOut size={16} /></button>
        <button aria-label="Zoom in" disabled={zoom === 3} onClick={() => setZ(Math.min(3, zoom + .5))}><ZoomIn size={16} /></button>
      </div>
    </div>
  </div>
}
