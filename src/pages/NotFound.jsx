import { Link } from 'react-router-dom'
import { useMeta } from '../lib/useMeta'

export default function NotFound() {
  useMeta('Not found')
  return (
    <section className="nf page">
      <div className="glass nf__body">
        <h1 className="h2">This page floated away.</h1>
        <Link className="pill" to="/">
          Back home
        </Link>
      </div>
    </section>
  )
}
