import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { profile } from '../profile'
import { smooth, useScene } from '../motion'
import { Arrow } from './Interface'
import './Identity.css'

const Lanyard = lazy(() => import('./Lanyard'))

function RingWave({ simple }) {
  const canvas = useRef(null)
  const draw = useCallback(() => {
    const el = canvas.current
    const h = el.clientHeight,
      w = el.clientWidth
    const rect = el.getBoundingClientRect()
    const viewport = window.innerHeight
    if (rect.bottom < 0 || rect.top > viewport) return
    const dpr = Math.min(devicePixelRatio, 1.5)
    if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
      el.width = Math.round(w * dpr)
      el.height = Math.round(h * dpr)
    }
    const ctx = el.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    const cols = Math.min(21, Math.round(w / 73))
    const cell = w / cols
    const progress = smooth(rect.top / viewport, 1, 0.05)
    const metal = ctx.createLinearGradient(0, 0, w, h)
    for (let i = 0; i <= 24; i++)
      metal.addColorStop(i / 24, ['#515669', '#f9fbff', '#878d9d', '#17171e'][i % 4])
    for (let i = 0; i < cols; i++) {
      const x = (i + 0.5) * cell
      const start = (0.3 - 0.22 * Math.cos((x / w - 0.25) * Math.PI * 2)) * h
      for (let y = h; y > start; y -= cell) {
        const r = cell * 0.5 * smooth(y, start - cell * 0.35, start + cell * 1.2)
        const t = progress * 1.8 - (1 - y / h) * 0.6 - 0.2 * Math.cos((x / w) * 6.28)
        const size = r * smooth(t, 0.02, 0.56)
        ctx.beginPath()
        ctx.arc(x, y, size * 1.44, 0, Math.PI * 2)
        ctx.fillStyle = '#101116'
        ctx.fill()
        for (let n = 0; n < 3; n++) {
          const ring = size * (1 - ((t + n / 3 + 1) % 1))
          ctx.beginPath()
          ctx.arc(x, y, ring * 0.94, 0, Math.PI * 2)
          ctx.lineWidth = Math.max(1, size * 0.115)
          ctx.globalAlpha = smooth(ring, 0, 5) * smooth(h - y, 0, h * 0.65)
          ctx.strokeStyle = metal
          ctx.stroke()
        }
        ctx.globalAlpha = 1
      }
    }
  }, [])
  useScene(draw, simple)
  return simple ? (
    <div className="wave-lite" />
  ) : (
    <canvas aria-hidden="true" className="wave" ref={canvas} />
  )
}

function FlatCard({ flipped, onFlip }) {
  return (
    <button type="button" className="flat-card" onClick={onFlip} aria-label="Flip ID card">
      <img
        loading="lazy"
        width="1024"
        height="1440"
        alt={flipped ? 'GitHub QR code and email' : 'Ashutosh Pandey, Creative Developer'}
        src={flipped ? '/card-back.png' : '/card-front.png'}
      />
    </button>
  )
}

class CardBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFailure()
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function Pass({ simple }) {
  const holder = useRef(null)
  const [ready, load] = useState(false)
  const [flat, setFlat] = useState(false)
  const [slow, setSlow] = useState(false)
  const [back, showBack] = useState(false)

  useEffect(() => {
    if (simple || ready) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const gl = document.createElement('canvas').getContext('webgl2')
          if (!gl) setFlat(true)
          else {
            // The physics intro starts outside the canvas. On slow renderers,
            // start with the pass hanging in view and keep drag and flip active.
            const info = gl.getExtension('WEBGL_debug_renderer_info')
            if (info)
              setSlow(
                /swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)),
              )
            gl.getExtension('WEBGL_lose_context')?.loseContext()
          }
          load(true)
          observer.disconnect()
        }
      },
      { rootMargin: '340px' },
    )
    observer.observe(holder.current)
    return () => observer.disconnect()
  }, [simple, ready])

  const fallback = <FlatCard flipped={back} onFlip={() => showBack(!back)} />
  return (
    <div ref={holder} className="badge">
      <div className="strap-slot" aria-hidden="true" />
      <div style={{ width: '100%', height: '600px' }}>
        {simple || flat
          ? fallback
          : ready && (
              <CardBoundary fallback={fallback} onFailure={() => setFlat(true)}>
                <Suspense fallback={<div className="loading-pass" />}>
                  <Lanyard
                    frontImage="/card-front.png"
                    backImage="/card-back.png"
                    strapImage="/band.png"
                    intro={!slow}
                  />
                </Suspense>
              </CardBoundary>
            )}
      </div>
      <p className="drag-hint">{simple || flat ? 'Tap to flip' : 'Drag to swing · Click to flip'}</p>
    </div>
  )
}

export default function Identity({ simple }) {
  return (
    <>
      <RingWave simple={simple} />
      <section className="identity" id="about" aria-labelledby="identity-title">
        <div className="id-layout">
          <Pass simple={simple} />
          <div className="bio">
            <span className="eyebrow">About me</span>
            <h2 id="identity-title">
              Learning.
              <br />
              Building.
              <br />
              <em>Evolving.</em>
            </h2>
            <p>
              I’m Ashutosh Pandey, a B.Tech Computer Science student. I love exploring AI, writing code,
              and finding ways to solve everyday problems.
            </p>
            <a href={profile.github} target="_blank" rel="noreferrer">
              Find me on GitHub <Arrow />
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
