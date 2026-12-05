import React, { useEffect, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { motion, MotionConfig } from 'motion/react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Home from './Home'
import { Nav, Footer, Preloader, Cursor } from './Layout'
import './styles.css'
gsap.registerPlugin(ScrollTrigger)

const Collection = lazy(() => import('./pages/Collection'))
const Blog = lazy(() => import('./pages/Blog'))
const Post = lazy(() => import('./pages/Post'))
const NotFound = lazy(() => import('./pages/NotFound'))

function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ anchors: true })
    window.lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick); lenis.destroy(); window.lenis = null }
  }, [])
  useEffect(() => { window.lenis ? window.lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0) }, [pathname])
  return <MotionConfig reducedMotion="user">
    <Preloader /><Cursor /><Nav />
    <main key={pathname}>
      <motion.div className="wipe" initial={{ x: '0%' }} animate={{ x: '130%' }} transition={{ duration: .8, ease: [.76,0,.24,1] }} />
      <Suspense fallback={null}><Routes>
        <Route path="/" element={<Home />} />
        <Route path="/collection" element={<Collection />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<Post />} />
        <Route path="*" element={<NotFound />} />
      </Routes></Suspense>
      <Footer />
    </main>
  </MotionConfig>
}
createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>)
