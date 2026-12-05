import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { articles, blogCategories, readMinutes } from '../content/posts'
import { byFile } from '../content/catalog'
import GloveImg from './GloveImg'
import './pages.css'

const ease = [.16, 1, .3, 1]

export function PostArt({ a }) {
  const g = byFile[a.glove]
  return <motion.div className="b-reveal" initial={{ clipPath: 'inset(0 0 100% 0)' }} whileInView={{ clipPath: 'inset(0 0 0% 0)' }} viewport={{ once: true, margin: '0px 0px -40px 0px' }} transition={{ duration: .8, ease }}>
    <div className="b-art" style={{ '--a': g.accent }}><span className="b-word display" aria-hidden="true">{a.category}</span><GloveImg p={g} /></div>
  </motion.div>
}

export default function Blog() {
  const [cat, setCat] = useState('All')
  useEffect(() => { document.title = 'TREUE — The Locker Room'; return () => { document.title = 'TREUE — Nothing Gets Past' } }, [])
  const cats = ['All', ...blogCategories.filter(c => articles.some(a => a.category === c))]
  const featured = articles[0]
  const rest = cat === 'All' ? articles.slice(1) : articles.filter(a => a.category === cat)

  return <>
    <header className="p-head">
      <p className="label">BLOG</p>
      <h1 className="display">THE LOCKER <em>ROOM</em></h1>
      <p className="p-lead">Care, gear, training and match-day notes for goalkeepers. Demo posts.</p>
    </header>
    <div className="b-page">
      {cat === 'All' && <Link to={`/blog/${featured.slug}`} className="b-feat" data-cursor="READ">
        <PostArt a={featured} />
        <div className="b-feat-copy">
          <p className="label">FEATURED · {featured.category.toUpperCase()}</p>
          <h2 className="display">{featured.title}</h2>
          <p>{featured.excerpt}</p>
          <span className="btn volt">READ POST <ArrowRight size={16} /></span>
          <small>{readMinutes(featured)} MIN READ</small>
        </div>
      </Link>}
      <div className="b-filters" role="group" aria-label="Filter posts by category">
        {cats.map(c => <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)}>{c.toUpperCase()}</button>)}
      </div>
      <ul className="b-grid"><AnimatePresence mode="popLayout">
        {rest.map((a, i) => <motion.li key={a.slug} layout="position" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .96, transition: { duration: .22, ease } }} transition={{ duration: .6, ease, delay: i * .06, layout: { duration: .45, ease } }}>
          <Link to={`/blog/${a.slug}`} className="b-card" data-cursor="READ">
            <PostArt a={a} />
            <b>{a.category.toUpperCase()}</b>
            <h3 className="display">{a.title}</h3>
            <p>{a.excerpt}</p>
            <small>{readMinutes(a)} MIN READ <ArrowRight size={14} /></small>
          </Link>
        </motion.li>)}
      </AnimatePresence></ul>
    </div>
  </>
}
