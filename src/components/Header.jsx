import { Link } from 'react-router-dom'
import Icon from './Icon'

const links = [
  ['work', 'Work'],
  ['about', 'About'],
  ['contact', 'Contact'],
]

export default function Header() {
  return (
    <header className="hdr">
      <Link to="/" className="hdr__logo" aria-label="Anhelina Buftiak, home">
        AB<span>.</span>
      </Link>
      <nav aria-label="Main">
        <ul>
          {links.map(([id, label]) => (
            <li key={id}>
              <Link to={`/#${id}`}>{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <a className="pill hdr__cta" href="mailto:buftyakangel@gmail.com">
        Let's talk <Icon name="arrow" size={14} />
      </a>
    </header>
  )
}
