import { Link } from 'react-router-dom'
import Icon from './Icon'

/** Frosted glass category card. On click it grows into the opened category (see Overlay). */
export function CategoryCard({ c, className = '' }) {
  return (
    <Link to={`/c/${c.id}`} state={{ sheet: true }} className={`gcard ${className}`}>
      <span className="gcard__icon">
        <Icon name={c.icon} size={26} />
      </span>
      <span className="gcard__text">
        <span className="gcard__title">{c.title}</span>
        <span className="gcard__sub">{c.sub}</span>
      </span>
      <span className="go">
        <Icon name="arrow" size={16} />
      </span>
    </Link>
  )
}
