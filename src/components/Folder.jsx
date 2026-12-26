import { Link, useLocation, useNavigate } from 'react-router-dom'
import Overlay, { titleProps } from './Overlay'
import WorkRow from './WorkRow'
import { categories } from '../data/projects'

export default function Folder({ cat, open, instant, active, onClosed }) {
  const navigate = useNavigate()
  const loc = useLocation()
  const path = `/c/${cat.id}`
  const close = () => (loc.state?.sheet ? navigate(-1) : navigate('/', { replace: true }))

  return (
    <Overlay path={path} open={open} instant={instant} active={active} onClose={close} onClosed={onClosed} className="folder">
      <header className="overlay__head">
        <h1 className="overlay__title" {...titleProps(path)}>
          {cat.title}
        </h1>
      </header>
      <div className="folder__about overlay__in">
        <p className="folder__lead">{cat.about}</p>
        <div>
          <h2>What you will see here</h2>
          <p>{cat.inside}</p>
        </div>
      </div>
      <ul className="rows">
        {cat.projects.map((p) => (
          <li key={p.slug} className="overlay__in">
            <WorkRow p={p} cat={cat.id} />
          </li>
        ))}
      </ul>
      <nav className="folder__more overlay__in" aria-label="Other categories">
        {categories
          .filter((c) => c.id !== cat.id)
          .map((c) => (
            <Link key={c.id} to={`/c/${c.id}`} replace state={loc.state} className="pill">
              {c.title}
            </Link>
          ))}
      </nav>
    </Overlay>
  )
}
