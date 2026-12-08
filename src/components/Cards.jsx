import { Link } from 'react-router-dom'
import Icon from './Icon'

/** Frosted glass category card (the "window" from the reference). Shares a view-transition-name with the category page header. */
export function CategoryCard({ c, className = '', style }) {
  return (
    <Link to={`/c/${c.id}`} viewTransition className={`gcard ${className}`} style={{ ...style, viewTransitionName: `cat-${c.id}` }}>
      <span className="gcard__icon">
        <Icon name={c.icon} size={26} />
      </span>
      <span className="gcard__text">
        <span className="gcard__title">{c.title}</span>
        <span className="gcard__sub">{c.sub}</span>
      </span>
      <svg className="gcard__spark" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" />
      </svg>
      <span className="gcard__arrow">
        <Icon name="arrow" size={16} />
      </span>
    </Link>
  )
}

/** A project as a Mac-style window: title bar with dots + file name over the cover. Its picture morphs into the project page hero. */
export function ProjectCard({ p, sizes = '(max-width: 640px) 92vw, (max-width: 1000px) 46vw, 31vw' }) {
  const img = p.coverImg
  return (
    <Link to={`/work/${p.slug}`} viewTransition className="pcard" style={{ '--tint': p.tint }}>
      <span className="pcard__bar" aria-hidden="true">
        <span className="pcard__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="pcard__file">{p.file}</span>
      </span>
      <span className="pcard__img" style={{ viewTransitionName: `w-${p.slug}` }}>
        <img src={img.src} srcSet={img.srcSet} sizes={sizes} width={img.width} height={img.height} alt="" loading="lazy" decoding="async" />
      </span>
      {(p.video || p.nda) && <span className="pcard__badge">{p.video ? 'Video' : 'NDA'}</span>}
      <span className="pcard__meta">
        <span>
          <span className="pcard__title">{p.title}</span>
          <span className="pcard__kind">{p.kind}</span>
        </span>
        <span className="pcard__arrow">
          <Icon name="arrow" size={14} />
        </span>
      </span>
    </Link>
  )
}
