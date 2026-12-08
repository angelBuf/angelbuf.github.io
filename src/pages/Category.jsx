import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import Icon from '../components/Icon'
import { CategoryCard, ProjectCard } from '../components/Cards'
import NotFound from './NotFound'
import { categories, catById } from '../data/projects'
import { reducedMotion } from '../lib/motion'
import { useMeta } from '../lib/useMeta'

gsap.registerPlugin(useGSAP)

export default function Category() {
  const { id } = useParams()
  const c = catById(id)
  useMeta(c?.title, c && `${c.title}: ${c.sub}. Projects by Anhelina Buftiak.`)
  const h1 = useRef(null)

  useEffect(() => {
    h1.current?.focus({ preventScroll: true })
  }, [id])

  useGSAP(
    () => {
      if (reducedMotion()) return
      gsap.from('.cat .pcard', { opacity: 0, y: 50, duration: 0.9, stagger: 0.07, ease: 'power3.out', delay: 0.25, clearProps: 'opacity,transform' })
    },
    { dependencies: [id], revertOnUpdate: true },
  )

  if (!c) return <NotFound />
  const others = categories.filter((o) => o.id !== c.id)

  return (
    <article className="cat page">
      <Link to="/" viewTransition className="back">
        <Icon name="back" size={16} /> Back
      </Link>
      <header className="cat__head glass" style={{ viewTransitionName: `cat-${c.id}` }}>
        <span className="gcard__icon gcard__icon--big">
          <Icon name={c.icon} size={34} />
        </span>
        <div>
          <h1 ref={h1} tabIndex={-1} className="cat__title">
            {c.title}
          </h1>
          <p className="cat__sub">
            {c.sub} · {c.projects.length} {c.projects.length === 1 ? 'project' : 'projects'}
          </p>
        </div>
      </header>
      <div className="pgrid">
        {c.projects.map((p) => (
          <ProjectCard key={p.slug} p={p} />
        ))}
      </div>
      <section className="cat__more" aria-labelledby="more-title">
        <h2 id="more-title" className="eyebrow">
          Other categories
        </h2>
        <nav className="cat__others" aria-label="Other categories">
          {others.map((o) => (
            <CategoryCard key={o.id} c={o} />
          ))}
        </nav>
      </section>
    </article>
  )
}
