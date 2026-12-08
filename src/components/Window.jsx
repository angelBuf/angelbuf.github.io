import { Link } from 'react-router-dom'

/** The window chrome used everywhere: three dots + a file name in the title bar. */
export function Chrome({ file, as: Tag = 'div', children, className = '', ...rest }) {
  return (
    <Tag className={`chrome ${className}`} {...rest}>
      <div className="chrome__bar" aria-hidden="true">
        <span className="chrome__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="chrome__file">{file}</span>
      </div>
      {children}
    </Tag>
  )
}

// Tilt follows the pointer; CSS ignores it when motion is off.
const tilt = (e) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -6}deg`)
  e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`)
}
const untilt = (e) => {
  e.currentTarget.style.setProperty('--rx', '0deg')
  e.currentTarget.style.setProperty('--ry', '0deg')
}

/** A project as a clickable window. Its preview shares a view-transition-name with the project page hero. */
export default function ProjectWindow({ p, sizes = '(max-width: 720px) 92vw, 40vw', span = true }) {
  const img = p.coverImg
  return (
    <Link
      to={`/work/${p.slug}`}
      viewTransition
      className="win"
      style={{ '--span': span ? p.span : undefined, '--tint': p.tint }}
      onPointerMove={tilt}
      onPointerLeave={untilt}
    >
      <Chrome file={p.file} className="win__chrome">
        <div className="win__view" style={{ aspectRatio: p.ratio, viewTransitionName: `w-${p.slug}` }}>
          <img src={img.src} srcSet={img.srcSet} sizes={sizes} width={img.width} height={img.height} alt="" loading="lazy" decoding="async" />
          {p.video && <span className="win__badge">▶ video</span>}
          {p.nda && <span className="win__badge">NDA</span>}
        </div>
        <div className="win__meta">
          <h3>{p.title}</h3>
          <p>
            {p.kind} · {p.year}
          </p>
          <span className="win__open" aria-hidden="true">
            ↗
          </span>
        </div>
      </Chrome>
    </Link>
  )
}
