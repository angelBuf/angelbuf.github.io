import { Link } from 'react-router-dom'
import { Chrome } from '../components/Window'
import { useMeta } from '../lib/useMeta'

export default function NotFound() {
  useMeta('Not found')
  return (
    <section className="nf">
      <Chrome file="error_404.txt" className="glass nf__win">
        <div className="nf__body">
          <h1 className="h2">This window doesn't exist.</h1>
          <Link className="btn btn--primary" to="/">
            Back to the desktop
          </Link>
        </div>
      </Chrome>
    </section>
  )
}
