import { Fragment, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, useScroll, useSpring } from 'motion/react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { articles, articleBySlug, readMinutes } from '../content/posts'
import { byFile, bySlug, categoryLabel } from '../content/catalog'
import { useRegion } from '../currency'
import GloveImg from './GloveImg'
import NotFound from './NotFound'
import './pages.css'

const ease = [.16, 1, .3, 1]

function Progress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: .001 })
  return <motion.div className="p-progress" style={{ scaleX }} role="progressbar" aria-label="Reading progress" />
}

export default function Post() {
  const { slug } = useParams()
  const { formatPrice } = useRegion()
  const a = articleBySlug[slug]
  useEffect(() => {
    if (!a) return
    document.title = `TREUE — ${a.title}`
    return () => { document.title = 'TREUE — Nothing Gets Past' }
  }, [a])
  if (!a) return <NotFound />

  const g = byFile[a.glove]
  const next = articles[(articles.indexOf(a) + 1) % articles.length]
  const related = a.related.map(s => bySlug[s]).filter(Boolean)
  const pullAt = 3 // after the intro and the first section

  return <>
    <Progress />
    <header className="p-head p-post-head">
      <Link to="/blog" className="p-back"><ArrowLeft size={14} /> ALL POSTS</Link>
      <p className="label">{a.category.toUpperCase()} · {readMinutes(a)} MIN READ</p>
      <h1 className="display">{a.title}</h1>
    </header>
    <div className="p-hero" style={{ '--a': g.accent }}>
      <span className="b-word display" aria-hidden="true">{a.category}</span>
      <GloveImg p={g} eager />
    </div>
    <article className="p-article">
      {a.body.map((t, i) => <Fragment key={i}>
        {t.startsWith('## ') ? <h2>{t.slice(3)}</h2> : <p>{t}</p>}
        {i === pullAt && <motion.blockquote className="p-pull" initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: .8, ease }}>{a.pull}<small>FROM THE LOCKER ROOM</small></motion.blockquote>}
      </Fragment>)}
    </article>

    {!!related.length && <section className="p-rel">
      <p className="label">RELATED GLOVES</p>
      <ul>{related.map(p => <li key={p.slug}>
        <Link to={`/collection?glove=${p.slug}`}>
          <span className="p-rel-tile"><GloveImg p={p} /></span>
          <h3 className="display">{p.name}</h3>
          <p>{p.cut} | {categoryLabel(p.category)}</p>
          <b>{formatPrice(p.price)}</b>
        </Link>
      </li>)}</ul>
    </section>}

    <Link to={`/blog/${next.slug}`} className="p-next" data-cursor="READ">
      <small>NEXT POST · {next.category.toUpperCase()}</small>
      <span className="display">{next.title}</span>
      <ArrowRight size={40} />
    </Link>
  </>
}
