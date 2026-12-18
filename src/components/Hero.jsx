import { useCallback, useRef } from 'react'
import { profile } from '../profile'
import { range, smooth, useScene } from '../motion'
import { Glass } from './Glass'
import { Socials } from './Interface'

const drops = [
  [16, 31, 26, -24],
  [9, 52, 8, 42],
  [23, 62, 49, 18],
  [20.3, 65, 12, 24],
  [72, 17, 13, 45],
  [83, 38, 58, -32],
  [87, 32, 16, 18],
  [77, 62, 23, 133],
]

// A wave of graphite tiles travels out from the seam of the split A.
function shutter(canvas, progress) {
  if (progress <= 0 || progress >= 1) {
    canvas.hidden = true
    return
  }
  canvas.hidden = false
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  const size = Math.max(28, Math.ceil(w / 31))
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, w, h)
  for (let x = -size; x < w + size; x += size) {
    for (let y = -size; y < h + size; y += size) {
      const radius = Math.hypot((x - w * 0.5) / w, (y - h * 0.5) / h)
      const clock = progress * 2.35 - radius * 1.6 - Math.sin(x * 7 + y * 4) * 0.078
      const amount = smooth(clock, 0, 0.46) * (1 - smooth(clock, 0.51, 1.02))
      if (amount < 0.001) continue
      const light = clock < 0.45 ? 1 - smooth(clock, 0.16, 0.46) : smooth(clock, 0.7, 1)
      const shade = 12 + light * 138 + Math.sin(x * 32 + y) * 9
      const side = (size + 2) * Math.sqrt(amount)
      ctx.save()
      ctx.translate(x + size / 2, y + size / 2)
      ctx.rotate((1 - amount) * 1.4)
      ctx.fillStyle = 'rgb(' + shade + ',' + shade * 1.05 + ',' + shade * 1.2 + ')'
      ctx.fillRect(-side / 2, -side / 2, side, side)
      ctx.fillStyle = 'rgba(227,239,255,' + (light * 0.9 + 0.09) + ')'
      ctx.fillRect(-side / 2, -side / 2, side, 1)
      ctx.restore()
    }
  }
}

function Monogram({ simple }) {
  return (
    <div className="monogram" aria-hidden="true">
      {[-1, 1].map((side) => (
        <div className="half" key={side} style={{ '--side': side }}>
          <div className="metal">
            {!simple &&
              Array.from({ length: 10 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    transform: 'translateZ(' + (-2.8 * i - 2) + 'px)',
                    filter: 'brightness(' + (i === 9 ? 1 : i % 7 === 4 ? 0.98 : 0.29 + i * 0.045) + ')',
                  }}
                />
              ))}
            <img src="/mark.webp" alt="" width="1472" height="993" fetchPriority="high" />
          </div>
        </div>
      ))}
      <i className="spark" />
    </div>
  )
}

export default function Hero({ still, simple }) {
  const scene = useRef(null)
  const tiles = useRef(null)
  const update = useCallback(() => {
    const stage = scene.current
    const { top, height } = stage.getBoundingClientRect()
    const p = range(-top, 0, height - stage.firstElementChild.clientHeight) * 2.55
    const spin = smooth(p, 0, 1.07)
    const split = smooth(p, 0.93, 1.58)
    const intro = smooth(p, 1.26, 1.83)
    const set = (name, v) => stage.firstElementChild.style.setProperty('--' + name, v)
    set('leave', smooth(p, 0, 0.64))
    set('fade', 1 - smooth(p, 0.03, 0.39))
    set('spin', spin)
    set('turn', spin * 360 + 'deg')
    set('split', split)
    set('show-a', 1 - smooth(p, 1.35, 1.58))
    set('edge', p > 0.01 && p < 1.51 ? 'block' : 'none')
    stage.classList.toggle('separated', p > 0.93)
    set('intro', intro)
    set('out', smooth(p, 2.16, 2.55))
    set('reveal', range(p, 1.35, 2.07))
    if (tiles.current) shutter(tiles.current, range(p, 0.89, 1.86))
  }, [simple])
  useScene(update, still)

  return (
    <section className="opening" key={String(still)} id="home" ref={scene} aria-label="Introduction">
      <div className="stage">
        <div className="intro">
          <p>
            I’m{' '}
            <strong>
              Ashutosh
              <span className="handle" />
              <span className="handle" />
              <svg className="select-cursor" viewBox="0 0 36 38" aria-hidden="true">
                <path
                  d="M3 5Q2 1 6 3L32 22Q35 25 30 25L19 25 13 34Q10 37 9 32Z"
                  fill="#020204"
                  stroke="white"
                  strokeWidth="2.6"
                />
              </svg>
            </strong>{' '}
            Pandey,
            <br />a creative developer
            <br />
            turning <em>curiosity</em>
            <br className="narrow" /> into code<span className="period">.</span>
          </p>
        </div>
        {!simple && <canvas className="shutter" aria-hidden="true" ref={tiles} hidden />}
        <div className="hero">
          <div className="droplets" aria-hidden="true">
            {drops.map(([x, y, size, angle], i) => (
              <span
                key={i}
                style={{
                  left: x + '%',
                  top: y + '%',
                  '--size': size,
                  '--angle': angle + 'deg',
                  '--delay': -i * 1.64 + 's',
                }}
              >
                <i />
              </span>
            ))}
          </div>
          <div className="lockup">
            <div className="water" aria-hidden="true" />
            <Glass simple={simple} />
            <Monogram simple={simple} />
          </div>
          <div className="hero-bottom">
            <span className="role">{profile.role}</span>
            <a className="scroll-hint" href="#work">
              Scroll to explore
              <span />
            </a>
            <Socials />
          </div>
        </div>
      </div>
    </section>
  )
}
