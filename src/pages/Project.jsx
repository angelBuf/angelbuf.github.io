import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Icon from '../components/Icon'
import { ProjectCard } from '../components/Cards'
import Lightbox from '../components/Lightbox'
import NotFound from './NotFound'
import { bySlug, catById, projects } from '../data/projects'
import { reducedMotion, useReducedMotionState } from '../lib/motion'
import { useMeta } from '../lib/useMeta'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function Project() {
  const { slug } = useParams()
  const p = bySlug(slug)
  useMeta(p?.title, p?.summary)
  const h1 = useRef(null)
  const opener = useRef(null)
  const [open, setOpen] = useState(null)
  const reduced = useReducedMotionState()

  // Move focus to the new page's heading so keyboard and screen-reader users land in context.
  useEffect(() => {
    h1.current?.focus({ preventScroll: true })
  }, [slug])

  useGSAP(
    () => {
      if (reducedMotion()) return
      gsap.utils.toArray('.shot').forEach((el) =>
        gsap.from(el, { opacity: 0, y: 70, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' }, clearProps: 'transform' }),
      )
      gsap.from('.proj__intro > *', { opacity: 0, y: 24, duration: 0.8, stagger: 0.07, ease: 'power3.out', delay: 0.15, clearProps: 'transform' })
    },
    { dependencies: [slug], revertOnUpdate: true },
  )

  if (!p) return <NotFound />
  const i = projects.indexOf(p)
  const next = projects[(i + 1) % projects.length]
  const gallery = p.video ? [] : p.imgs
  const hero = p.coverImg

  return (
    <article className="proj page" style={{ '--tint': p.tint }}>
      <div className="proj__top">
        <Link to={`/c/${p.cat}`} viewTransition className="back">
          <Icon name="back" size={16} /> {catById(p.cat).title}
        </Link>
        <span className="proj__count" aria-hidden="true">
          {String(i + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
        </span>
      </div>

      <header className="proj__intro">
        <p className="eyebrow">
          {p.kind} · {p.year}
        </p>
        <h1 ref={h1} tabIndex={-1} className="proj__title">
          {p.title}
        </h1>
        <p className="proj__lede">{p.summary}</p>
      </header>

      <div className={`proj__hero glass${p.video ? ' proj__hero--video' : ''}`}>
        <div className="proj__heroview" style={{ viewTransitionName: `w-${p.slug}` }}>
          {p.video ? (
            <video
              src={p.videoSrc}
              poster={hero.src}
              width={hero.width}
              height={hero.height}
              autoPlay={!reduced}
              muted
              loop
              playsInline
              controls
              aria-label={`${p.title}: ${p.summary}`}
            />
          ) : (
            <img src={hero.src} srcSet={hero.srcSet} sizes="(max-width: 900px) 94vw, 70vw" width={hero.width} height={hero.height} alt={hero.alt} fetchPriority="high" />
          )}
        </div>
      </div>

      <div className="proj__info">
        <dl className="proj__meta">
          <div>
            <dt>Context</dt>
            <dd>{p.context}</dd>
          </div>
          <div>
            <dt>Year</dt>
            <dd>{p.year}</dd>
          </div>
          <div>
            <dt>Category</dt>
            <dd>
              <Link to={`/c/${p.cat}`}>{catById(p.cat).title}</Link>
            </dd>
          </div>
          <div>
            <dt>Tools</dt>
            <dd>{p.tools.join(', ')}</dd>
          </div>
        </dl>
        <div className="proj__body">
          {p.nda && <p className="nda">Under NDA · placeholder text</p>}
          {p.body.map((t) => (
            <p key={t.slice(0, 24)}>{t}</p>
          ))}
        </div>
      </div>

      {gallery.length > 1 && (
        <section className="shots" aria-label={`${p.title} gallery`}>
          {gallery.map((im, k) => (
            <button
              key={im.src}
              type="button"
              className="shot"
              onClick={(e) => {
                opener.current = e.currentTarget
                setOpen(k)
              }}
              aria-label={`Open image ${k + 1} of ${gallery.length}: ${im.alt}`}
            >
              <img src={im.src} srcSet={im.srcSet} sizes="(max-width: 720px) 94vw, 46vw" width={im.width} height={im.height} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </section>
      )}
      <Lightbox items={gallery} index={open} onIndex={setOpen} onClose={() => setOpen(null)} opener={opener} />

      <section className="next" aria-labelledby="next-title">
        <h2 id="next-title" className="eyebrow">
          Next project
        </h2>
        <div className="next__win">
          <ProjectCard p={next} sizes="(max-width: 720px) 92vw, 480px" />
        </div>
      </section>
    </article>
  )
}
