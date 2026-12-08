import { setMotion, useReducedMotionState } from '../lib/motion'

export default function Footer() {
  const reduced = useReducedMotionState()
  return (
    <footer className="ftr">
      <p>© 2026 Anhelina Buftiak · Graphic & brand designer, Warsaw</p>
      <button type="button" className="ftr__motion" aria-pressed={!reduced} onClick={() => setMotion(reduced)}>
        Motion: {reduced ? 'off' : 'on'}
      </button>
    </footer>
  )
}
