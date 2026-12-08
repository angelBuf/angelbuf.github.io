import { Link, useLocation } from 'react-router-dom'

const links = [
  ['work', 'Work'],
  ['about', 'About'],
  ['contact', 'Contact'],
]

export default function Header() {
  const { pathname } = useLocation()
  return (
    <header className="hdr">
      <Link to="/" className="hdr__logo" aria-label="Anhelina Buftiak, home" viewTransition={pathname !== '/'}>
        <span className="hdr__orb" aria-hidden="true" />
        angie<span className="hdr__dot">.</span>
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
    </header>
  )
}
