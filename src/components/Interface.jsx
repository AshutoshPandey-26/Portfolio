import { useEffect, useRef, useState } from 'react'
import { profile } from '../profile'

export function Arrow({ angle = 0 }) {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      style={{ transform: 'rotate(' + angle + 'deg)' }}
      aria-hidden="true"
    >
      <path d="M5 19 19 5M5 5h14v14" />
    </svg>
  )
}

export function Socials() {
  return (
    <div className="socials">
      <a href={profile.github} target="_blank" rel="noreferrer">
        GitHub <Arrow />
      </a>
      <a href={profile.linkedin} target="_blank" rel="noreferrer">
        LinkedIn <Arrow />
      </a>
    </div>
  )
}

const links = [
  ['home', 'Home'],
  ['work', 'Selected work'],
  ['about', 'About me'],
  ['contact', 'Contact'],
]

export function Header({ still, lite, toggleStill, toggleLite }) {
  const [open, setOpen] = useState(false)
  const menu = useRef(null)
  const header = useRef(null)
  useEffect(() => {
    let previous = window.scrollY
    function resizeBar() {
      const y = window.scrollY
      const nearTop = y < window.innerHeight * 0.68
      if (
        !nearTop &&
        Math.abs(y - previous) < 6 &&
        y + innerHeight < document.documentElement.scrollHeight - 5
      )
        return
      header.current.classList.toggle('compact', !nearTop && y >= previous)
      header.current.classList.toggle('scrolled', !nearTop)
      previous = y
    }
    resizeBar()
    window.addEventListener('scroll', resizeBar, { passive: true })
    return () => window.removeEventListener('scroll', resizeBar)
  }, [])
  const [notice, notify] = useState('')
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => notify(''), 2100)
    return () => clearTimeout(timer)
  }, [notice])

  function toggle() {
    if (open) menu.current.close()
    else {
      menu.current.showModal()
      setOpen(true)
    }
  }
  return (
    <>
      <header className="masthead" ref={header}>
        <a className="brand" href="#home" aria-label="Ashutosh Pandey, home">
          <img width="36" height="29" src="/a.svg" alt="" />
          <span>{profile.name}</span>
        </a>
        <div className="tools">
          <button
            type="button"
            className="mode"
            aria-pressed={still}
            aria-label="Accessibility mode"
            data-tip="Accessibility mode"
            onClick={() => {
              toggleStill()
              notify(still ? 'Motion enabled' : 'Accessibility mode on · Motion off')
            }}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.55"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10.25" />
              <circle cx="12" cy="6.5" r="1.45" stroke="none" fill="currentColor" />
              <path d="M6.4 9.1Q12 10.6 17.6 9.1M12 10V13.3L9.35 18M12 13.3 14.65 18" />
            </svg>
          </button>
          <button
            type="button"
            className="mode"
            aria-pressed={lite}
            aria-label="Reduce lag"
            data-tip="Reduce lag"
            onClick={() => {
              toggleLite()
              notify(lite ? 'Full graphics on' : 'Reduced graphics on')
            }}
          >
            <svg width="27" height="16" viewBox="0 0 29 16" fill="none" aria-hidden="true">
              <rect
                x=".75"
                y="1.75"
                width="24"
                height="12.5"
                rx="3.3"
                stroke="currentColor"
                strokeOpacity=".58"
                strokeWidth="1.25"
              />
              <rect x="3" y="4" width={lite ? 8 : 19.5} height="8" rx="1.4" fill="currentColor" />
              <path d="M26.75 5.5a2.64 2.64 0 0 1 0 5" fill="currentColor" />
            </svg>
          </button>
          <button className="menu-toggle" aria-controls="menu" aria-expanded={open} onClick={toggle}>
            Menu <span className="hamburger" />
          </button>
        </div>
      </header>
      <span role="status" className={notice ? 'notice shown' : 'notice'}>
        {notice}
      </span>
      <dialog
        id="menu"
        ref={menu}
        aria-label="Site menu"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === menu.current) toggle()
        }}
      >
        <div className="menu-panel">
          <button className="close" onClick={toggle}>
            Close <span>×</span>
          </button>
          <nav>
            {links.map(([hash, label], i) => (
              <a key={hash} href={'#' + hash} onClick={toggle}>
                <small>0{i + 1}</small>
                {label}
                <Arrow />
              </a>
            ))}
          </nav>
          <Socials />
        </div>
      </dialog>
    </>
  )
}
