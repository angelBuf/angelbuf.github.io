import { useEffect, useRef } from 'react'
import { useReducedMotionState } from '../lib/motion'

/** A video that starts silent. Loads and plays only while it is on screen; with motion off it waits for a click. */
export function Clip({ im, controls = false }) {
  const ref = useRef(null)
  const reduced = useReducedMotionState()
  useEffect(() => {
    const v = ref.current
    if (reduced) {
      v.pause()
      return
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.2 })
    io.observe(v)
    return () => io.disconnect()
  }, [reduced])
  return <video ref={ref} src={im.video} poster={im.src} width={im.width} height={im.height} preload="none" muted loop playsInline controls={controls || reduced} aria-label={im.alt} />
}

/** The whole case study as one long sheet, the way it was designed. The first piece is already the big picture on top of the page. */
export default function Board({ p }) {
  return (
    <section className="board" style={{ background: p.board }} aria-label={`${p.title}, full project`}>
      {p.imgs.slice(1).map((im) =>
        im.video ? (
          <Clip key={im.src} im={im} />
        ) : (
          <img key={im.src} src={im.src} srcSet={im.srcSet} sizes="(max-width: 1200px) 96vw, 1200px" width={im.width} height={im.height} alt={im.alt} loading="lazy" decoding="async" />
        ),
      )}
    </section>
  )
}
