import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { reducedMotion } from '../lib/motion'
import { getLenis } from '../lib/smooth'
import { findSource } from '../lib/source'

/** Timeline from "card lying on the page" to "card fills the screen". Forwards opens, backwards closes. */
function buildExpand(root, path, closing) {
  const src = findSource(path, { closing })
  const fill = root.querySelector('.overlay__fill')
  const title = root.querySelector('.overlay__title')
  const full = { x: 0, y: 0, width: '100%', height: '100%', rotation: 0, borderRadius: 0, opacity: 1 }
  const tl = gsap.timeline({ paused: true, defaults: { duration: 0.85, ease: 'expo.inOut' } })

  if (!src) {
    const w = window.innerWidth
    const h = window.innerHeight
    return tl.fromTo(fill, { x: w * 0.2, y: h * 0.25, width: w * 0.6, height: h * 0.5, borderRadius: 26, opacity: 0 }, full, 0).fromTo(title, { opacity: 0 }, { opacity: 1 }, 0)
  }

  gsap.killTweensOf(src.group)
  gsap.set(src.group, { clearProps: 'opacity,transform,visibility' })
  const box = src.box.getBoundingClientRect()
  const m = new DOMMatrixReadOnly(getComputedStyle(src.box).transform)
  const rotation = (Math.atan2(m.b, m.a) * 180) / Math.PI
  const w = src.box.offsetWidth
  const h = src.box.offsetHeight
  const a = src.title.getBoundingClientRect()
  const b = title.getBoundingClientRect()
  const scale = parseFloat(getComputedStyle(src.title).fontSize) / parseFloat(getComputedStyle(title).fontSize)

  tl.set(src.mover, { autoAlpha: 0 }, 0)
    .fromTo(fill, { x: box.left + (box.width - w) / 2, y: box.top + (box.height - h) / 2, width: w, height: h, rotation, borderRadius: 26 }, full, 0)
    .fromTo(title, { x: a.left - b.left, y: a.top - b.top, scale, rotation, transformOrigin: '0 0' }, { x: 0, y: 0, scale: 1, rotation: 0 }, 0)
    .to(src.fade, { opacity: 0, duration: 0.4, ease: 'none' }, 0)
  src.away.forEach(({ el, dir, tilt }) => {
    tl.to(el, { y: dir * window.innerHeight, x: tilt ? dir * 120 : 0, rotation: tilt ? dir * 16 : 0, duration: 0.7, ease: 'power3.in' }, 0)
  })
  return tl
}

let locks = 0

/**
 * Full-screen panel that grows out of the card that opened it and shrinks back on close.
 * path: route it represents. active: false while another overlay lies on top (Esc then belongs to that one).
 */
export default function Overlay({ path, open, instant, active = true, onClose, onClosed, className = '', children }) {
  const root = useRef(null)
  const scroller = useRef(null)
  const tl = useRef(null)
  const shown = useRef(null)

  // Open, or swap content while open.
  useLayoutEffect(() => {
    const el = root.current
    const swapped = shown.current !== null && shown.current !== path
    shown.current = path
    scroller.current.scrollTop = 0
    const still = reducedMotion() || instant
    const ctx = gsap.context(() => {
      const expand = buildExpand(el, path)
      tl.current = expand
      if (still || swapped) expand.progress(1)
      else expand.play()
      if (still) return
      gsap.from(el.querySelectorAll('.overlay__in'), {
        opacity: 0,
        y: 70,
        duration: 0.8,
        stagger: 0.06,
        delay: swapped ? 0.05 : 0.55,
        ease: 'expo.out',
        clearProps: 'opacity,transform',
      })
    })
    el.querySelector('.overlay__title').focus({ preventScroll: true })
    return () => ctx.revert()
  }, [path, instant])

  // Close: clear the content, then play the panel back into its card.
  useEffect(() => {
    if (open) return undefined
    const el = root.current
    const finish = () => {
      onClosed()
      requestAnimationFrame(() => {
        const m = findSource(path)?.mover
        ;(m?.matches('a') ? m : m?.querySelector('a'))?.focus({ preventScroll: true })
      })
    }
    if (reducedMotion()) {
      finish()
      return undefined
    }
    let back
    const out = gsap.to(el.querySelectorAll('.overlay__in'), {
      opacity: 0,
      duration: 0.22,
      overwrite: true,
      onComplete: () => {
        scroller.current.scrollTop = 0
        tl.current?.revert() // measure again: the window may have been resized while open
        back = buildExpand(el, path, true)
        back.eventCallback('onReverseComplete', () => {
          back.revert()
          back = null
          finish()
        })
        back.progress(1).reverse()
      },
    })
    return () => {
      out.kill()
      back?.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Freeze whatever lies underneath.
  useEffect(() => {
    const under = [...document.querySelectorAll('.hdr, .ftr, .desk, .overlay')].filter((n) => n !== root.current && !n.inert)
    under.forEach((n) => (n.inert = true))
    locks += 1
    getLenis()?.stop()
    document.documentElement.classList.add('folder-open')
    return () => {
      under.forEach((n) => (n.inert = false))
      locks -= 1
      if (locks) return
      document.documentElement.classList.remove('folder-open')
      getLenis()?.start()
    }
  }, [])

  useEffect(() => {
    const key = (e) => e.key === 'Escape' && open && active && !document.querySelector('dialog[open]') && onClose()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  return (
    <section className={`overlay ${className}`} ref={root} role="dialog" aria-modal="true" aria-labelledby={`t${path.replaceAll('/', '-')}`}>
      <div className="overlay__fill" aria-hidden="true" />
      <div className="overlay__scroll" ref={scroller} data-lenis-prevent>
        {children}
      </div>
      <button type="button" className="pill overlay__close overlay__in" onClick={onClose}>
        Close
      </button>
    </section>
  )
}

export const titleProps = (path) => ({ id: `t${path.replaceAll('/', '-')}`, tabIndex: -1 })
