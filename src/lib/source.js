// Which element on the page an overlay grows out of, and shrinks back into.
let clicked = null
/** Remember the element a visitor actually clicked for this path (a list strip, a service row...). */
export const markSource = (path, el) => (clicked = { path, el })

/** Returns { box, mover, title, away, fade } or null when there is nothing on screen to grow from. */
export function findSource(path, { closing = false } = {}) {
  const [, kind, id] = path.split('/')
  const host = document.querySelector('.folder .overlay__scroll')
  const inFolder = kind === 'work' && host
  const root = inFolder ? host : document.querySelector('.desk')
  let mover = clicked?.path === path && clicked.el.isConnected ? clicked.el : null
  if (!mover) {
    mover = kind === 'c' ? root.querySelector(`[data-sheet="${id}"]`) : root.querySelector(`.row[data-work="${id}"]`)
    if (mover && closing && kind === 'work') mover.scrollIntoView({ block: 'center', behavior: 'instant' })
  }
  if (!mover) return null

  const isCategory = mover.matches('[data-sheet]')
  const isStrip = mover.matches('.row')
  const group = isCategory ? [...root.querySelectorAll('[data-sheet]')] : isStrip ? [...mover.closest('.rows').querySelectorAll('.row')] : [mover]
  const at = group.indexOf(mover)
  const stays = isCategory ? '.hero' : isStrip ? '#work' : ''
  const fade = inFolder
    ? [...host.children].filter((n) => !n.contains(mover))
    : [
        ...document.querySelectorAll('.hdr'),
        ...[...root.children].filter((n) => !stays || !n.matches(stays)),
        ...(isCategory ? root.querySelectorAll('.hero__text') : isStrip ? root.querySelectorAll('.work__head') : []),
      ]
  return {
    mover,
    box: isCategory ? mover.querySelector('.gcard') : mover,
    title: mover.querySelector('.gcard__title, .row__title, .serv__title'),
    group,
    away: group.map((el, i) => ({ el, dir: Math.sign(i - at), tilt: isCategory })).filter((a) => a.dir),
    fade,
  }
}
