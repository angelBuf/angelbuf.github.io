import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Icon from '../components/Icon'
import Tools from '../components/Tools'
import Magnet from '../components/rb/Magnet'
import { CV, EDUCATION, EMAIL, EXPERIENCE, LANGUAGES, LINKS, PORTRAIT, PROCESS } from '../data/profile'
import { reducedMotion } from '../lib/motion'
import { useMeta } from '../lib/useMeta'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const Timeline = ({ items }) => (
  <ol className="ab__timeline">
    {items.map((t) => (
      <li key={t.what}>
        <span className="ab__when">{t.when}</span>
        <div>
          <h3>{t.what}</h3>
          <p className="ab__where">{t.where}</p>
          <ul>
            {t.points.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </li>
    ))}
  </ol>
)

export default function About() {
  useMeta('About', 'Anhelina Buftiak, graphic and brand designer in Warsaw: story, experience, process and links.')
  const h1 = useRef(null)
  const root = useRef(null)

  useEffect(() => {
    h1.current?.focus({ preventScroll: true })
  }, [])

  useGSAP(
    () => {
      if (reducedMotion()) return
      const tl = gsap.timeline({ delay: 0.15 })
      tl.from('.ab__portrait', { opacity: 0, scale: 0.6, rotate: -12, duration: 1.2, ease: 'expo.out' })
        .to('.ab__hero .cat__shine', { translate: '110% 0', duration: 1.1, ease: 'power2.inOut' }, 0.1)
        .from('.ab__hero-text > *', { opacity: 0, y: 30, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, 0.2)
        .from('.ab__links a', { opacity: 0, y: 20, duration: 0.7, stagger: 0.06, ease: 'power3.out' }, 0.5)
      gsap.set('.ab__reveal', { opacity: 0, y: 60 })
      ScrollTrigger.batch('.ab__reveal', {
        start: 'top 88%',
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: 'expo.out' }),
      })
    },
    { scope: root },
  )

  return (
    <article className="ab page" ref={root}>
      <Link to="/" viewTransition className="back">
        <Icon name="back" size={16} /> Back
      </Link>

      <header className="ab__hero cat__head glass" style={{ viewTransitionName: 'about-panel' }}>
        <span className="cat__shine" aria-hidden="true" />
        <a className="pill pill--solid ab__cv" href={CV} download>
          Download my CV
        </a>
        <div className="ab__portrait">{PORTRAIT ? <img src={PORTRAIT} alt="Anhelina Buftiak" /> : <span aria-hidden="true">AB</span>}</div>
        <div className="ab__hero-text">
          <p className="eyebrow">About</p>
          <h1 ref={h1} tabIndex={-1} className="cat__title">
            Hi, I'm Angie.
          </h1>
          <p className="ab__lede">
            Anhelina Buftiak, a graphic and brand designer in Warsaw. I build brand identities, posters, social media and presentations, from the first sketch to the final
            file.
          </p>
          <ul className="ab__links">
            {LINKS.map((l) => (
              <li key={l.label}>
                <a className="gcard ab__link" href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                  <span className="gcard__text">
                    <span className="gcard__sub">{l.label}</span>
                    <span className="ab__link-value">{l.value}</span>
                  </span>
                  <span className="go">
                    <Icon name="arrow" size={16} />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <section className="ab__story ab__reveal glass" aria-labelledby="story-title">
        <p className="eyebrow">My story</p>
        <h2 id="story-title" className="h2">
          Design that is clear, consistent and ready to use.
        </h2>
        <div className="ab__cols">
          <p>
            I started taking freelance design work in 2023. Since then I've finished more than 30 projects for over five clients: brand identities with logo, colour palette,
            typography and usage guidelines, packaging, posters, social media content and presentation decks.
          </p>
          <p>
            In September 2024 I began a bachelor's in Graphic Design at Vistula University in Warsaw, where I'm now in my third year. The course pushes me into typography,
            editorial layout, campaigns and motion, and a lot of the work on this site started there.
          </p>
          <p>
            Alongside my studies I've worked on real brands: social media for Arche Hotel, and graphics, web pages and posts for IdeaSculpt Studio. That taught me to work to a
            brief, keep one visual system consistent across dozens of posts, and hand over files that are ready to publish.
          </p>
          <p>
            I take a brief, agree the concept, produce the files and handle revisions myself, so a client works with one person from the first message to the final delivery.
          </p>
        </div>
      </section>

      <div className="ab__grid">
        <section className="ab__reveal glass ab__box" aria-labelledby="exp-title">
          <h2 id="exp-title" className="h2">
            Experience
          </h2>
          <Timeline items={EXPERIENCE} />
          <h2 className="h2 ab__edu">Education</h2>
          <Timeline items={EDUCATION} />
        </section>
        <section className="ab__reveal glass ab__box" aria-labelledby="kit-title">
          <h2 id="kit-title" className="eyebrow">
            Toolkit
          </h2>
          <Tools />
          <h2 className="eyebrow ab__sub">Languages</h2>
          <p className="small">{LANGUAGES}</p>
          <h2 className="eyebrow ab__sub">Based in</h2>
          <p className="small">
            Warsaw, Poland. Open to projects.
          </p>
          <p className="ab__legal">Legally authorised to work in Poland, no work permit needed</p>
        </section>
      </div>

      <section className="ab__process" aria-labelledby="process-title">
        <h2 id="process-title" className="eyebrow">
          How I work
        </h2>
        <ol className="ab__steps">
          {PROCESS.map((s) => (
            <li key={s.n} className="ab__reveal glass">
              <span className="ab__n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="contact" aria-labelledby="ab-contact">
        <h2 id="ab-contact" className="contact__title">
          Let's make something <span>together.</span>
        </h2>
        <Magnet padding={80} magnetStrength={3}>
          <a className="pill pill--big pill--solid" href={`mailto:${EMAIL}`}>
            {EMAIL} <Icon name="arrow" size={16} />
          </a>
        </Magnet>
      </section>
    </article>
  )
}
