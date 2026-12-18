import { useRef, useState } from 'react'
import { profile } from '../profile'
import { Arrow, Socials } from './Interface'

function Contact() {
  const [state, setState] = useState('Copy email')
  const reset = useRef()
  const email = useRef(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setState('Copied!')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(email.current)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      setState('Email selected')
    }
    clearTimeout(reset.current)
    reset.current = setTimeout(() => setState('Copy email'), 2200)
  }
  return (
    <div className="email">
      <a ref={email} href={'mailto:' + profile.email}>
        {profile.email}
      </a>
      <button type="button" aria-label="Copy email" onClick={copy}>
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <rect x="8" y="8" width="13" height="13" rx="3" />
          <path d="M16 5V4c0-1.1-.9-2-2-2H5C3.9 2 3 2.9 3 4v10c0 1.1.9 2 2 2h1" />
        </svg>
        <span aria-live="polite" className={state === 'Copy email' ? '' : 'active'}>
          {state}
        </span>
      </button>
    </div>
  )
}

function Signature() {
  return (
    <div className="signature" aria-hidden="true">
      <svg viewBox="0 0 400 400">
        <defs>
          <path id="orbit" d="M 200,200 m -149,0 a149,149 0 1,1 298,0 a149,149 0 1,1 -298,0" />
          <linearGradient id="silver" x1="0%" x2="100%" y1="35%" y2="70%">
            <stop stopColor="#73798e" />
            <stop offset=".3" stopColor="white" />
            <stop offset=".52" stopColor="#8f95a7" />
            <stop offset=".54" stopColor="#e6ecff" />
            <stop offset=".73" stopColor="#686d86" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
        </defs>
        <text fill="url(#silver)" fontWeight="810" fontSize="48" letterSpacing="-2.6">
          <textPath href="#orbit" textLength="930">
            ASHUU • CREATIVE DEVELOPER • ASHUU •{' '}
          </textPath>
        </text>
      </svg>
    </div>
  )
}

export default function Footer({ simple }) {
  const root = useRef(null)
  function move(event) {
    if (simple) return
    const rect = root.current.getBoundingClientRect()
    root.current.style.setProperty('--x', ((event.clientX - rect.left) / rect.width) * 100 + '%')
    root.current.style.setProperty('--y', event.clientY - rect.top + 'px')
  }
  return (
    <footer id="contact" onPointerMove={move} ref={root}>
      <div className="talk">
        <a className="glass-cta" href={'mailto:' + profile.email}>
          <img src="/cta.webp" loading="lazy" alt="Let’s talk." width="2917" height="497" /> <Arrow />
        </a>
        <Contact />
      </div>
      <section className="faq" aria-label="Frequently asked questions">
        <h2>
          Questions,
          <br />
          answered.
        </h2>
        <div>
          <details>
            <summary>What are you exploring?</summary>
            <p>
              Creative development and AI. I’m especially interested in how small interactions can make
              a website feel more intuitive.
            </p>
          </details>
          <details>
            <summary>Where can I see your code?</summary>
            <p>
              Visit{' '}
              <a href={profile.github} target="_blank" rel="noreferrer">
                my GitHub profile
              </a>{' '}
              to explore my public repositories, including this portfolio.
            </p>
          </details>
          <details>
            <summary>How can we work together?</summary>
            <p>
              Send your idea to <a href={'mailto:' + profile.email}>{profile.email}</a> or connect with
              me on{' '}
              <a href={profile.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
              .
            </p>
          </details>
        </div>
      </section>
      <div className="outro">
        <div className="quotation">
          Turning curiosity
          <br />
          into <b>code.</b>
        </div>
        <Socials />
        <small>
          © {new Date().getFullYear()} {profile.name}
        </small>
        <a className="to-top" href="#home">
          Back to top <Arrow angle={-45} />
        </a>
        <Signature />
      </div>
    </footer>
  )
}
