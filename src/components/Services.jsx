import { Link } from 'react-router-dom'
import { bySlug } from '../data/projects'
import { SERVICES } from '../data/services'
import { markSource } from '../lib/source'

export default function Services() {
  return (
    <section id="services" className="serv" aria-labelledby="services-title">
      <div className="serv__head">
        <h2 id="services-title" className="h2">
          What I can do for you
        </h2>
        <p>Take one thing or the whole set. Either way you talk to me, and I bring it to the final files.</p>
      </div>
      <ul className="serv__list glass">
        {SERVICES.map((s) => (
          <li key={s.title}>
            <Link to={s.to} state={{ sheet: true }} className="serv__row" onClick={(e) => markSource(s.to, e.currentTarget)}>
              <h3 className="serv__title">{s.title}</h3>
              <span>
                <span className="serv__text">{s.text}</span>
                <span className="serv__get">{s.get}</span>
              </span>
              <span className="serv__fan" aria-hidden="true">
                {s.work.map(([slug, n], i) => (
                  <img key={slug + n} src={bySlug(slug).imgs[n - 1].src.replace('.webp', '-sm.webp')} alt="" loading="lazy" decoding="async" style={{ '--i': i - (s.work.length - 1) / 2 }} />
                ))}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
