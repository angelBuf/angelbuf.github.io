import { useState } from 'react'
import Icon from './Icon'
import { EMAIL, LINKS } from '../data/profile'

/** Write an email, copy the address, or open a profile. */
export default function ContactCard() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy my email', EMAIL) // clipboard blocked by the browser
    }
  }
  return (
    <div className="ccard glass">
      <p className="ccard__lead">Tell me what you need and when. An email is the easiest way to reach me.</p>
      <p className="ccard__mail">{EMAIL}</p>
      <div className="ccard__acts">
        <a className="pill pill--big pill--solid" href={`mailto:${EMAIL}?subject=${encodeURIComponent('Hello from your website')}`}>
          Write me an email <Icon name="arrow" size={16} />
        </a>
        <button type="button" className="pill pill--big" data-on={copied} onClick={copy}>
          <span aria-live="polite">{copied ? 'Copied' : 'Copy address'}</span>
        </button>
      </div>
      <ul className="ccard__links">
        {LINKS.filter((l) => l.href.startsWith('http')).map((l) => (
          <li key={l.label}>
            <a href={l.href} target="_blank" rel="noreferrer">
              {l.label} <Icon name="arrow" size={14} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
