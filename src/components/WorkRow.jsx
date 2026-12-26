import { Link } from 'react-router-dom'
import Icon from './Icon'
import { markSource } from '../lib/source'

/** One project as a horizontal strip: what it is on the left, its own cover on the right (made in covers/). */
export default function WorkRow({ p, cat, morph = false, replace = false, state }) {
  const path = `/work/${p.slug}`
  return (
    <Link
      to={path}
      replace={replace}
      state={state ?? { sheet: true, cat }}
      className="row"
      data-work={p.slug}
      style={{ viewTransitionName: morph ? `w-${p.slug}` : undefined }}
      onClick={(e) => !replace && markSource(path, e.currentTarget)}
    >
      <span className="row__info">
        <span className="row__title">{p.title}</span>
        <span className="row__kind">
          {p.kind}, {p.year}
          {p.nda && ' (under NDA)'}
        </span>
        <span className="row__sum">{p.summary}</span>
        <span className="row__foot">
          {p.context.split(' · ')[0]}
          <span className="go">
            <Icon name="arrow" size={16} />
          </span>
        </span>
      </span>
      <span className="row__cover">
        <img src={p.thumb} style={{ objectPosition: p.thumbAt }} width="1720" height="640" alt="" loading="lazy" decoding="async" />
      </span>
    </Link>
  )
}
