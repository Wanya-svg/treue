import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import './pages.css'

export default function NotFound() {
  useEffect(() => { document.title = 'TREUE — Offside'; return () => { document.title = 'TREUE — Nothing Gets Past' } }, [])
  return <section className="nf">
    <span className="nf-word display" aria-hidden="true">404</span>
    <p className="label">PAGE NOT FOUND</p>
    <h1 className="display">OFFSIDE. THAT PAGE <em>ISN'T ON THE PITCH.</em></h1>
    <div className="row">
      <Link className="btn blaze" to="/">BACK HOME <ArrowRight size={16} /></Link>
      <Link className="btn line" to="/collection">SEE THE COLLECTION</Link>
    </div>
  </section>
}
