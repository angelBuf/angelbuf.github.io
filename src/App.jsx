import { Component, Suspense, lazy, useEffect, useLayoutEffect, useRef } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getLenis, startSmoothScroll, stopSmoothScroll } from './lib/smooth'
import { useReducedMotionState } from './lib/motion'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import About from './pages/About'

const Bubbles = lazy(() => import('./components/Bubbles'))
const StaticBubbles = () => <div className="bubbles bubbles--static" aria-hidden="true" />

const isDesk = (path) => path === '/' || path.startsWith('/c/') || path.startsWith('/work/')

// No WebGL (old device, disabled GPU): keep the static background instead of a blank page.
class WebGLGuard extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <StaticBubbles /> : this.props.children
  }
}

// 3D tilt (--rx/--ry) for the category card under the pointer.
function usePointerTilt() {
  useEffect(() => {
    let last = null
    const move = (e) => {
      const el = e.target.closest?.('.gcard')
      if (last && last !== el) {
        last.style.setProperty('--rx', '0deg')
        last.style.setProperty('--ry', '0deg')
      }
      last = el
      if (!el) return
      const r = el.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      el.style.setProperty('--rx', `${(y / r.height - 0.5) * -14}deg`)
      el.style.setProperty('--ry', `${(x / r.width - 0.5) * 16}deg`)
    }
    document.addEventListener('pointermove', move, { passive: true })
    return () => document.removeEventListener('pointermove', move)
  }, [])
}

function useScrollMemory() {
  const loc = useLocation()
  const nav = useNavigationType()
  const pos = useRef(new Map())
  const last = useRef(null)
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  }, [])
  useEffect(() => {
    const save = () => pos.current.set(loc.key, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    return () => window.removeEventListener('scroll', save)
  }, [loc.key])
  useLayoutEffect(() => {
    const from = last.current
    last.current = loc.pathname
    if (loc.hash) return
    if (from && isDesk(from) && isDesk(loc.pathname)) return // opening or closing a category must not move the page
    const y = nav === 'POP' ? (pos.current.get(loc.key) ?? 0) : 0
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
    else window.scrollTo(0, y)
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [loc.key, loc.hash, loc.pathname, nav])
}

export default function App() {
  const reduced = useReducedMotionState()
  useEffect(() => {
    if (reduced) stopSmoothScroll()
    else startSmoothScroll()
  }, [reduced])
  useScrollMemory()
  usePointerTilt()

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {reduced ? (
        <StaticBubbles />
      ) : (
        <WebGLGuard>
          <Suspense fallback={<StaticBubbles />}>
            <Bubbles />
          </Suspense>
        </WebGLGuard>
      )}
      <div className="grain" aria-hidden="true" />
      <Header />
      <main id="main">
        <Routes>
          {/* One layout for all three, so the home page stays mounted while a category or project opens over it. */}
          <Route element={<Home />}>
            <Route path="/" element={null} />
            <Route path="/c/:id" element={null} />
            <Route path="/work/:slug" element={null} />
          </Route>
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
