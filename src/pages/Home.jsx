import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useMatch } from 'react-router-dom'
import { flushSync } from 'react-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import SplitText from '../components/rb/SplitText'
import Magnet from '../components/rb/Magnet'
import Icon from '../components/Icon'
import { CategoryCard } from '../components/Cards'
import WorkRow from '../components/WorkRow'
import Project from '../components/Project'
import Folder from '../components/Folder'
import Tools from '../components/Tools'
import ContactCard from '../components/ContactCard'
import Services from '../components/Services'
import NotFound from './NotFound'
import { bySlug, catById, categories, projects } from '../data/projects'
import { LANGUAGES } from '../data/profile'
import { reducedMotion } from '../lib/motion'
import { scrollToTarget } from '../lib/smooth'
import { useMeta } from '../lib/useMeta'

gsap.registerPlugin(ScrollTrigger, useGSAP)


/** Keeps the last opened item on screen while its closing animation plays. `landed`: the visitor arrived straight on it. */
function useOverlay(opened) {
  const [view, setView] = useState(opened)
  if (opened && opened !== view) setView(opened)
  const landed = useRef(Boolean(opened))
  useEffect(() => {
    if (!opened) landed.current = false
  }, [opened])
  return { view, open: Boolean(opened), landed, done: () => setView(null) }
}

export default function Home() {
  const loc = useLocation()
  // /c/:id and /work/:slug are this same page with a category or a project opened over it.
  const slug = useMatch('/work/:slug')?.params.slug
  const id = useMatch('/c/:id')?.params.id ?? (slug && loc.state?.cat) // a project opened from a category keeps it underneath
  const openCat = id ? catById(id) : null
  const openWork = slug ? bySlug(slug) : null
  const folder = useOverlay(openCat)
  const project = useOverlay(openWork)
  useMeta(openWork?.title ?? openCat?.title ?? null, openWork?.summary ?? openCat?.about)
  const [cat, setCat] = useState('all')
  const shown = cat === 'all' ? projects : projects.filter((p) => p.cat === cat)

  useEffect(() => {
    if (loc.hash) requestAnimationFrame(() => scrollToTarget(loc.hash, -90))
  }, [loc.key, loc.hash])

  useGSAP(() => {
    if (reducedMotion()) return
    if (!folder.landed.current && !project.landed.current) gsap.from('.wave__slot', { opacity: 0, y: 60, duration: 1.1, stagger: 0.09, ease: 'power3.out', delay: 0.2, clearProps: 'opacity,transform' })
    gsap.from('.hero__fade', { opacity: 0, y: 20, duration: 0.9, stagger: 0.08, ease: 'power3.out', delay: 0.5, clearProps: 'opacity,transform' })
    gsap.set('.desk .row', { opacity: 0, y: 50 })
    ScrollTrigger.batch('.desk .row', {
      start: 'top 94%',
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out', clearProps: 'transform' }),
    })
    gsap.from('.about__panel, .contact__inner', {
      opacity: 0,
      y: 50,
      duration: 1,
      ease: 'power3.out',
      stagger: 0.15,
      scrollTrigger: { trigger: '.about', start: 'top 80%' },
      clearProps: 'transform',
    })
  })

  const pick = (c) => {
    if (c === cat) return
    gsap.set('.desk .row', { opacity: 1, y: 0 }) // cards not yet scrolled to must not stay hidden after filtering
    if (document.startViewTransition && !reducedMotion()) document.startViewTransition(() => flushSync(() => setCat(c)))
    else setCat(c)
  }

  if ((id && !openCat) || (slug && !openWork)) return <NotFound />

  return (
    <>
      {folder.view && <Folder cat={folder.view} open={folder.open} instant={folder.landed.current} active={!project.view} onClosed={folder.done} />}
      {project.view && <Project p={project.view} open={project.open} instant={project.landed.current} onClosed={project.done} />}
      <div className="desk">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__text">
          <p className="eyebrow hero__fade">Portfolio</p>
          <SplitText tag="h1" text="Anhelina Buftiak" className="hero__title" splitType="words" mask delay={90} duration={1.1} effect="rise" trigger="load" textAlign="left" rootMargin="0px" />
          <p className="hero__role hero__fade">Graphic &amp; Brand Designer</p>
          <p className="hero__lede hero__fade">I make brands, posters, social media and presentations. You talk to one person, from the first sketch to the final file.</p>
          <div className="hero__fade">
            <Magnet padding={60} magnetStrength={4}>
              <a className="pill pill--big pill--solid" href="#contact" onClick={(e) => (e.preventDefault(), scrollToTarget('#contact', -90))}>
                Contact me <Icon name="right" size={18} />
              </a>
            </Magnet>
          </div>
          <ul className="hero__status hero__fade">
            <li>
              <Icon name="pin" size={16} /> Warsaw, Poland
            </li>
            <li>
              <span className="live" aria-hidden="true" /> Available for projects
            </li>
          </ul>
        </div>
        <nav className="wave" aria-label="Work by category">
          {categories.map((c, i) => (
            <div key={c.id} className={`wave__slot wave__slot--${i}`} data-sheet={c.id}>
              <CategoryCard c={c} className={`wave__card wave__card--${i}`} />
            </div>
          ))}
        </nav>
      </section>

      <section id="about" className="about" aria-labelledby="about-title">
        <div className="about__panel glass" style={{ viewTransitionName: 'about-panel' }}>
          <div>
            <p className="eyebrow">About</p>
            <h2 id="about-title" className="h2">
              Design that is clear, consistent and ready to use.
            </h2>
            <p>
              I'm Angie, a graphic and brand designer working since 2023. I design brand identities with logo, colour palette, typography and usage guidelines, social media
              content, presentation decks and website pages.
            </p>
            <p>
              I take a brief, agree the concept, produce the files and handle revisions myself, so the client works with one person from the first message to the final delivery.
              Right now I'm in my third year of Graphic Design at Vistula University in Warsaw.
            </p>
            <Link to="/about" viewTransition className="pill about__more">
              Learn more about me <Icon name="right" size={16} />
            </Link>
          </div>
          <div className="about__side">
            <dl className="stats">
              <div>
                <dt>Projects</dt>
                <dd>30+</dd>
              </div>
              <div>
                <dt>Freelance clients</dt>
                <dd>5+</dd>
              </div>
              <div>
                <dt>Languages</dt>
                <dd>4</dd>
              </div>
            </dl>
            <h3>Languages</h3>
            <p className="small">{LANGUAGES}</p>
          </div>
          <div className="about__tools">
            <h3>What I work in</h3>
            <Tools />
          </div>
        </div>
      </section>

      <section id="work" className="work" aria-labelledby="work-title">
        <div className="work__head">
          <h2 id="work-title" className="h2">
            Selected work
          </h2>
          <div className="chips" role="group" aria-label="Filter projects by category">
            {[{ id: 'all', title: 'All' }, ...categories].map((c) => (
              <button key={c.id} type="button" className="chip" aria-pressed={c.id === cat} onClick={() => pick(c.id)}>
                {c.title}
              </button>
            ))}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {shown.length} projects shown
        </p>
        <ul className="rows">
          {shown.map((p) => (
            <li key={p.slug}>
              <WorkRow p={p} morph={!folder.view && !project.view} />
            </li>
          ))}
        </ul>
      </section>

      <Services />

      <section id="contact" className="contact" aria-labelledby="contact-title">
        <div className="contact__inner">
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title" className="contact__title">
            Let's make something <span>together.</span>
          </h2>
          <ContactCard />
        </div>
      </section>
      </div>
    </>
  )
}
