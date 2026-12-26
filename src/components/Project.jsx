import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Icon from '../components/Icon'
import Lightbox from '../components/Lightbox'
import Overlay, { titleProps } from '../components/Overlay'
import Board, { Clip } from '../components/Board'
import WorkRow from '../components/WorkRow'
import { catById, projects } from '../data/projects'
import { reducedMotion } from '../lib/motion'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/** One project, opened over the page out of the strip it was clicked on. */
export default function Project({ p, open: isOpen, instant, onClosed }) {
  const navigate = useNavigate()
  const loc = useLocation()
  const path = `/work/${p.slug}`
  const body = useRef(null)
  const opener = useRef(null)
  const [open, setOpen] = useState(null)
  const close = () => (loc.state?.sheet ? navigate(-1) : navigate('/', { replace: true }))

  useGSAP(
    () => {
      if (reducedMotion()) return
      const scroller = body.current.closest('.overlay__scroll')
      gsap.utils.toArray('.shot').forEach((el) =>
        gsap.from(el, { opacity: 0, y: 70, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, scroller, start: 'top 96%' }, clearProps: 'transform' }),
      )
    },
    { scope: body, dependencies: [p.slug], revertOnUpdate: true },
  )

  const i = projects.indexOf(p)
  const next = projects[(i + 1) % projects.length]
  const gallery = p.reels || p.board ? [] : p.imgs
  const hero = p.coverImg

  return (
    <Overlay path={path} open={isOpen} instant={instant} onClose={close} onClosed={onClosed} className="project">
    <article className="proj" ref={body} style={{ '--tint': p.tint }}>
      <header className="overlay__head">
        <h1 className="overlay__title" {...titleProps(path)}>
          {p.title}
        </h1>
        <p className="proj__kind overlay__in">
          {p.kind}, {p.year}
        </p>
        <p className="proj__lede overlay__in">{p.summary}</p>
      </header>
      {p.reels ? (
        <div className="reels overlay__in">
          {p.imgs.map((im) => (
            <Clip key={im.src} im={im} controls />
          ))}
        </div>
      ) : (
        <div className={`proj__hero overlay__in glass${p.board ? ' proj__hero--full' : ''}`}>
          <div className="proj__heroview">
            {hero.video ? (
              <Clip im={hero} />
            ) : (
              <img src={hero.src} srcSet={hero.srcSet} sizes="(max-width: 900px) 94vw, 70vw" width={hero.width} height={hero.height} alt={hero.alt} fetchPriority="high" />
            )}
          </div>
        </div>
      )}

      <div className="proj__info overlay__in">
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
              {catById(p.cat).title}
            </dd>
          </div>
          {p.tools.length > 0 && (
            <div>
              <dt>Tools</dt>
              <dd>{p.tools.join(', ')}</dd>
            </div>
          )}
        </dl>
        <div className="proj__body">
          {p.nda && <p className="nda">Under NDA · text removed</p>}
          <h2>The idea</h2>
          <p>{p.task}</p>
          {p.body.map((t) => (
            <p key={t.slice(0, 24)}>{t}</p>
          ))}
          <h2>What I did</h2>
          <ul>
            {p.did.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {p.note && <p className="proj__note">{p.note}</p>}
          {p.behance && (
            <a className="pill pill--big proj__behance" href={p.behance} target="_blank" rel="noreferrer">
              See it on Behance <Icon name="arrow" size={16} />
            </a>
          )}
        </div>
      </div>

      {p.board && <Board p={p} />}
      {gallery.length > 1 && (
        <section className="shots overlay__in" aria-label={`${p.title} gallery`}>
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

      <section className="next overlay__in" aria-labelledby="next-title">
        <h2 id="next-title" className="eyebrow">
          Next project
        </h2>
        <WorkRow p={next} replace state={loc.state} />
      </section>
    </article>
    </Overlay>
  )
}
