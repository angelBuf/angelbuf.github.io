import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { flushSync } from 'react-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import SplitText from '../components/rb/SplitText'
import Magnet from '../components/rb/Magnet'
import ProjectWindow, { Chrome } from '../components/Window'
import { cats, projects } from '../data/projects'
import { reducedMotion } from '../lib/motion'
import { scrollToTarget } from '../lib/smooth'
import { useMeta } from '../lib/useMeta'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const EMAIL = 'buftyakangel@gmail.com'
const SKILLS = ['Brand identity', 'Logo design', 'Posters', 'Packaging', 'Typography', 'Social media', 'Presentations', 'Stop-motion']
const TOOLS = ['Illustrator', 'Photoshop', 'InDesign', 'Figma', 'Canva', 'CapCut', 'Procreate']

export default function Home() {
  useMeta(null)
  const loc = useLocation()
  const [cat, setCat] = useState('All')
  const shown = cat === 'All' ? projects : projects.filter((p) => p.cat === cat)

  useEffect(() => {
    if (loc.hash) requestAnimationFrame(() => scrollToTarget(loc.hash, -80))
  }, [loc.key, loc.hash])

  useGSAP(() => {
    if (reducedMotion()) return
    gsap.set('.grid .win', { opacity: 0, y: 60 })
    ScrollTrigger.batch('.grid .win', {
      start: 'top 94%',
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' }),
    })
    gsap.from('.about__win, .contact__inner', {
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
    gsap.set('.grid .win', { opacity: 1, y: 0 }) // windows not yet scrolled to must not stay hidden after filtering
    if (document.startViewTransition && !reducedMotion()) document.startViewTransition(() => flushSync(() => setCat(c)))
    else setCat(c)
  }

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__text">
          <p className="eyebrow">Portfolio · 2023 — 2026</p>
          <SplitText
            tag="h1"
            text="Anhelina Buftiak"
            className="hero__title"
            splitType="chars"
            delay={40}
            duration={1.1}
            effect="rise"
            trigger="load"
            textAlign="left"
            rootMargin="0px"
          />
          <p className="hero__lede">
            Graphic &amp; brand designer in Warsaw. I build identities, posters, packaging and social content, from the first sketch to the final file.
          </p>
          <div className="hero__cta">
            <Magnet padding={60} magnetStrength={4}>
              <a className="btn btn--primary" href="#work" onClick={(e) => (e.preventDefault(), scrollToTarget('#work', -80))}>
                See the work
              </a>
            </Magnet>
            <a className="btn btn--ghost" href={`mailto:${EMAIL}`}>
              Say hello
            </a>
          </div>
        </div>
        <Chrome file="hello.txt" className="hero__note glass" as="aside" aria-label="Quick facts">
          <ul className="facts">
            <li>
              <span>Studying</span>Graphic Design, Vistula University
            </li>
            <li>
              <span>Freelance</span>since 2023 · 30+ projects
            </li>
            <li>
              <span>Speaks</span>UA · RU · PL · EN
            </li>
            <li>
              <span>Status</span>
              <b className="dot-live">open to work</b>
            </li>
          </ul>
        </Chrome>
      </section>

      <div className="ribbon" aria-hidden="true">
        <div className="ribbon__track">
          {[0, 1].map((k) => (
            <span key={k}>
              {SKILLS.map((s) => (
                <em key={s}>{s} ✦ </em>
              ))}
            </span>
          ))}
        </div>
      </div>

      <section id="work" className="work" aria-labelledby="work-title">
        <div className="work__head">
          <h2 id="work-title" className="h2">
            Selected work <sup>{projects.length}</sup>
          </h2>
          <div className="chips" role="group" aria-label="Filter projects">
            {cats.map((c) => (
              <button key={c} type="button" className="chip" aria-pressed={c === cat} onClick={() => pick(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {shown.length} projects shown
        </p>
        <div className={`grid${cat === 'All' ? '' : ' grid--filtered'}`}>
          {shown.map((p) => (
            <ProjectWindow key={p.slug} p={p} />
          ))}
          {cat === 'All' && (
            <a className="win win--link" href="https://www.behance.net/angiebuftia" target="_blank" rel="noreferrer" style={{ '--span': 4 }}>
              <Chrome file="more_work.url" className="win__chrome">
                <div className="win__more">
                  <span className="win__more-orb" aria-hidden="true" />
                  <p>More on Behance</p>
                  <small>behance.net/angiebuftia ↗</small>
                </div>
              </Chrome>
            </a>
          )}
        </div>
      </section>

      <section id="about" className="about" aria-labelledby="about-title">
        <Chrome file="about_me.txt" className="about__win glass">
          <div className="about__body">
            <div>
              <h2 id="about-title" className="h2">
                Design that is clear, consistent and ready to use.
              </h2>
              <p>
                I'm Angie, a graphic and brand designer working since 2023. I design brand identities with logo, colour palette, typography and usage guidelines, social
                media content, presentation decks and website pages.
              </p>
              <p>
                I take a brief, agree the concept, produce the files and handle revisions myself, so the client works with one person from the first message to the final
                delivery. Right now I'm in my third year of Graphic Design at Vistula University in Warsaw.
              </p>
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
              <p className="small">Ukrainian &amp; Russian (native), Polish (C1), English (B2)</p>
            </div>
          </div>
        </Chrome>
      </section>

      <section id="contact" className="contact" aria-labelledby="contact-title">
        <div className="contact__inner">
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title" className="contact__title">
            Let's make something <span>together.</span>
          </h2>
          <Magnet padding={80} magnetStrength={3}>
            <a className="btn btn--primary btn--big" href={`mailto:${EMAIL}`}>
              {EMAIL}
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
