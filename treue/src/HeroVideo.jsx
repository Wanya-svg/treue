import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useMotionValue, useSpring, useReducedMotion } from 'motion/react'
import { Pause, Play } from 'lucide-react'
import './hero.css'

// Hero background video: autoplays muted and loops, with a subtle mouse-parallax.
// Reduced-motion users get the poster and a play button instead.
// Parallax is on its own wrapper, so it never touches the element the scroll-scale animates.
export default function HeroVideo({ src, poster, playing, setPlaying, fallback }) {
  const reduce = useReducedMotion()
  const box = useRef(), vid = useRef()
  const [bad, setBad] = useState(false)
  const seen = useInView(box, { amount: .1 })
  const mx = useMotionValue(0), my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 20 }), sy = useSpring(my, { stiffness: 60, damping: 20 })

  // reduced motion: poster only, user starts it with the play button
  useEffect(() => { if (reduce) setPlaying(false) }, [reduce, setPlaying])

  // play / pause follows state; pauses when the hero is off screen
  useEffect(() => {
    const v = vid.current; if (!v) return
    if (playing && seen) v.play().catch(() => setPlaying(false)); else v.pause()
  }, [playing, seen, setPlaying])

  // mouse parallax (desktop pointers only)
  useEffect(() => {
    if (reduce || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const sec = box.current?.closest('section') || window
    const move = e => { mx.set((e.clientX / innerWidth - .5) * -26); my.set((e.clientY / innerHeight - .5) * -16) }
    const leave = () => { mx.set(0); my.set(0) }
    sec.addEventListener('pointermove', move); sec.addEventListener('pointerleave', leave)
    return () => { sec.removeEventListener('pointermove', move); sec.removeEventListener('pointerleave', leave) }
  }, [reduce, mx, my])

  return <>
    <div ref={box} className="hv">
      {bad ? fallback : <motion.div className="hv-pan" style={{ x: sx, y: sy }}>
        <video ref={vid} className="cover" src={src} poster={poster} muted loop playsInline autoPlay={!reduce} preload="auto" onError={() => setBad(true)} aria-hidden="true" />
      </motion.div>}
    </div>
    {!bad && reduce && <div className="hv-ctrl" data-cursor="">
      <button className="hv-btn" onClick={() => setPlaying(p => !p)} aria-label={playing ? 'Pause background video' : 'Play background video'} aria-pressed={!playing}>
        {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
      </button>
    </div>}
  </>
}
