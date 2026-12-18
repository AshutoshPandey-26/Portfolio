import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { projects } from '../projects'
import { clamp, smooth, useScene } from '../motion'
import { Arrow } from './Interface'
import './Work.css'

const number = (n) => String(n).padStart(2, '0')

function ProjectDialog({ selection, onClose, onNext, still }) {
  const dialog = useRef(null)
  const { index, origin } = selection
  const project = projects[index]
  const next = (index + 1) % projects.length
  const [revealed, setRevealed] = useState(still)
  useLayoutEffect(() => {
    const el = dialog.current
    el.showModal()
    el.scrollTop = 0
    return () => el.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="case"
      aria-labelledby="case-title"
      onCancel={onClose}
      style={{ '--tint': project.palette[1] }}
    >
      <article className="case-body">
        <div className="case-bar">
          <button onClick={onClose}>
            <Arrow angle={-135} /> Back to work
          </button>
          <span>
            {project.type} &nbsp; {number(index + 1)} / {number(projects.length)}
          </span>
        </div>
        <div className="case-grid">
          <img src={project.image} alt={project.name + ' cover'} width="1600" height="1000" />
          <div className="case-info">
            <span>{project.category}</span>
            <h2 id="case-title">{project.name}</h2>
            <p>{project.description}</p>
            <h3>How it works</h3>
            <p>{project.interaction}</p>
            <div className="palette" aria-hidden="true">
              {project.palette.map((color) => (
                <i key={color} style={{ background: color }} />
              ))}
            </div>
            {project.url && (
              <a href={project.url} rel="noreferrer" target="_blank">
                Visit project <Arrow />
              </a>
            )}
          </div>
        </div>
        <button className="next" onClick={(e) => onNext(next, e.currentTarget)}>
          Next project{' '}
          <span>
            {projects[next].name} <Arrow angle={45} />
          </span>
        </button>
      </article>
      {!still && !revealed && (
        <div
          className="case-curtain"
          aria-hidden="true"
          onAnimationEnd={(e) => {
            if (e.animationName === 'lift-curtain') setRevealed(true)
          }}
        >
          <div className="turning-card" style={origin}>
            {[-1, 1].map((dir) => (
              <img key={dir} src={project.image} alt="" style={{ '--dir': dir }} />
            ))}
          </div>
        </div>
      )}
    </dialog>
  )
}

function Project({ project, index, open }) {
  const cover = useRef(null)
  const label = useRef(null)
  function move(event) {
    const box = cover.current.getBoundingClientRect()
    const left = clamp((event.clientX - box.x) / box.width)
    const top = clamp((event.clientY - box.y) / box.height)
    label.current.style.left = 'clamp(79px, ' + left * 100 + '%, 100% - 79px)'
    label.current.style.top = 'clamp(29px, ' + top * 100 + '%, 100% - 29px)'
    cover.current.style.setProperty('--pivot', left * 100 + '% ' + top * 100 + '%')
  }
  return (
    <li className="project" id={'project-' + index}>
      <button
        className="project-open"
        onClick={() => open(index, cover.current)}
        onPointerMove={move}
        aria-label={'View ' + project.name + ' project'}
      >
        <span className="cover" ref={cover}>
          <img width="1600" height="1000" loading="lazy" src={project.image} alt="" />
          <span className="view-tag" ref={label}>
            View project <Arrow angle={45} />
          </span>
        </span>
        <span className="project-text">
          <span className="project-meta">
            {project.category} · {project.type}
          </span>
          <span className="project-title">
            {project.name} <Arrow />
          </span>
          <span className="project-tagline">{project.tagline}</span>
        </span>
      </button>
    </li>
  )
}

export default function Work({ still }) {
  const reel = useRef(null)
  const [selection, select] = useState(null)
  const [active, setActive] = useState(0)
  const [visible, showTrack] = useState(false)

  const update = useCallback(() => {
    const h = window.innerHeight
    const list = reel.current
    const box = list.getBoundingClientRect()
    showTrack(box.top < h * 0.5 && box.bottom > h * 0.5)
    if (box.top > h * 1.2 || box.bottom < -h * 0.2) return
    let min = Infinity
    let current = 0
    Array.from(list.children).forEach((row, i) => {
      const rect = row.getBoundingClientRect()
      const delta = (rect.top + rect.height / 2) / h - 0.5
      if (Math.abs(delta) < min) {
        min = Math.abs(delta)
        current = i
      }
      const tilt = Math.sign(delta) * smooth(Math.abs(delta), 0.065, 0.88)
      row.style.setProperty('--tilt', still ? 0 : tilt)
    })
    setActive(current)
  }, [still])
  useScene(update, false)
  function open(index, element) {
    const rect = element.getBoundingClientRect()
    const fromCard = element.classList.contains('cover')
    select({
      index,
      origin: {
        '--dx': fromCard ? rect.left + rect.width / 2 - innerWidth / 2 + 'px' : '0px',
        '--dy': fromCard ? rect.top + rect.height / 2 - innerHeight / 2 + 'px' : '0px',
        '--start': fromCard ? rect.width / Math.min(innerWidth * 0.72, innerHeight * 1.04) : 0.6,
      },
    })
  }
  return (
    <section id="work" className="work" aria-labelledby="work-title">
      <h2 id="work-title">
        Selected work<sup>({number(projects.length)})</sup>
      </h2>
      <nav
        className={'tracker' + (visible ? ' visible' : '')}
        aria-label="Project navigation"
        inert={!visible}
      >
        <span>{number(active + 1)}</span>
        {projects.map(({ name }, i) => (
          <button
            key={name}
            aria-label={'Scroll to ' + name}
            aria-current={active === i ? 'true' : undefined}
            onClick={() => reel.current.children[i].scrollIntoView({ block: 'center' })}
          />
        ))}
        <span>{number(projects.length)}</span>
      </nav>
      <ol className="reel" ref={reel}>
        {projects.map((project, i) => (
          <Project key={project.name} index={i} project={project} open={open} />
        ))}
      </ol>
      {selection && (
        <ProjectDialog
          key={selection.index}
          selection={selection}
          onNext={open}
          onClose={() => select(null)}
          still={still}
        />
      )}
    </section>
  )
}
