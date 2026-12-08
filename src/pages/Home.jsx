import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { flushSync } from 'react-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import SplitText from '../components/rb/SplitText'
import Magnet from '../components/rb/Magnet'
import Icon from '../components/Icon'
import { CategoryCard, ProjectCard } from '../components/Cards'
import { categories, projects } from '../data/projects'
import { EMAIL, LANGUAGES, TOOLS } from '../data/profile'
import { reducedMotion } from '../lib/motion'
import { scrollToTarget } from '../lib/smooth'
import { useMeta } from '../lib/useMeta'

gsap.registerPlugin(ScrollTrigger, useGSAP)


export default function Home() {
  useMeta(null)
  const loc = useLocation()
  const [cat, setCat] = useState('all')
  const shown = cat === 'all' ? projects : projects.filter((p) => p.cat === cat)

  useEffect(() => {
    if (loc.hash) requestAnimationFrame(() => scrollToTarget(loc.hash, -90))
  }, [loc.key, loc.hash])

  useGSAP(() => {
    if (reducedMotion()) return
    gsap.from('.wave .gcard', { opacity: 0, y: 60, rotate: 0, duration: 1.1, stagger: 0.09, ease: 'power3.out', delay: 0.2, clearProps: 'opacity,transform' })
    gsap.from('.hero__fade', { opacity: 0, y: 20, duration: 0.9, stagger: 0.08, ease: 'power3.out', delay: 0.5, clearProps: 'opacity,transform' })
    gsap.set('.pgrid .pcard', { opacity: 0, y: 50 })
    ScrollTrigger.batch('.pgrid .pcard', {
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
    gsap.set('.pgrid .pcard', { opacity: 1, y: 0 }) // cards not yet scrolled to must not stay hidden after filtering
    if (document.startViewTransition && !reducedMotion()) document.startViewTransition(() => flushSync(() => setCat(c)))
    else setCat(c)
  }

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__text">
          <p className="eyebrow hero__fade">Portfolio 2026</p>
          <SplitText tag="h1" text="Anhelina Buftiak" className="hero__title" splitType="words" mask delay={90} duration={1.1} effect="rise" trigger="load" textAlign="left" rootMargin="0px" />
          <p className="hero__role hero__fade">Graphic &amp; Brand Designer</p>
          <p className="hero__lede hero__fade">Brand identities, posters, social media and presentations, from the first sketch to the final file.</p>
          <div className="hero__fade">
            <Magnet padding={60} magnetStrength={4}>
              <a className="pill pill--big" href="#work" onClick={(e) => (e.preventDefault(), scrollToTarget('#work', -90))}>
                Explore work <Icon name="right" size={18} />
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
            <CategoryCard key={c.id} c={c} className={`wave__card wave__card--${i}`} />
          ))}
        </nav>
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
        <div className="pgrid">
          {shown.map((p) => (
            <ProjectCard key={p.slug} p={p} />
          ))}
        </div>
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
            <h3>Tools</h3>
            <ul className="tags">
              {TOOLS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <h3>Languages</h3>
            <p className="small">{LANGUAGES}</p>
          </div>
        </div>
      </section>

      <section id="contact" className="contact" aria-labelledby="contact-title">
        <div className="contact__inner">
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title" className="contact__title">
            Let's make something <span>together.</span>
          </h2>
          <Magnet padding={80} magnetStrength={3}>
            <a className="pill pill--big pill--solid" href={`mailto:${EMAIL}`}>
              {EMAIL} <Icon name="arrow" size={16} />
            </a>
          </Magnet>
          <ul className="socials">
            <li>
              <a href="https://www.behance.net/angiebuftia" target="_blank" rel="noreferrer">
                Behance ↗
              </a>
            </li>
            <li>
              <a href="https://www.linkedin.com/in/anhelina-buftiak" target="_blank" rel="noreferrer">
                LinkedIn ↗
              </a>
            </li>
          </ul>
        </div>
      </section>
    </>
  )
}
