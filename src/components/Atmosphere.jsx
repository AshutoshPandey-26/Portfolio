import { useEffect, useRef } from 'react'
import { clamp } from '../motion'

// A sparse depth field in the opening becomes ripples around the work reel.
export default function Atmosphere({ still, simple }) {
  const canvas = useRef(null)
  useEffect(() => {
    const ctx = canvas.current.getContext('2d')
    const work = document.getElementById('work')
    const particles = Array.from({ length: simple ? 72 : 206 }, () => ({
      x: Math.random(),
      y: Math.random(),
      depth: Math.random() ** 3,
      phase: Math.random() * 6.28,
    }))
    let w,
      h,
      mx = 0.5,
      my = 0.5,
      tx = 0.5,
      ty = 0.5,
      time = 0,
      frame,
      strength = 0,
      last = 0
    function draw(now) {
      frame = null
      if (document.hidden) return
      if (!simple) {
        frame = requestAnimationFrame(draw)
        if (now - last < 30) return
        last = now
      }
      time = still ? 0 : now * 0.00055
      mx += (tx - mx) * 0.12
      my += (ty - my) * 0.12
      ctx.clearRect(0, 0, w, h)
      if (strength > 0) {
        const light = ctx.createRadialGradient(mx * w, my * h, 0, mx * w, my * h, Math.max(w, h) * 0.58)
        light.addColorStop(0, 'rgba(133,152,207,.19)')
        light.addColorStop(1, 'rgba(52,54,87,0)')
        ctx.fillStyle = light
        ctx.globalAlpha = strength
        ctx.fillRect(0, 0, w, h)
        if (!simple) {
          ctx.lineWidth = 0.7
          ctx.strokeStyle = '#bccbff'
          for (let i = 0; i < 38; i++) {
            ctx.beginPath()
            ctx.globalAlpha = (0.065 + 0.046 * Math.cos(time + i * 0.17)) * strength
            for (let x = 0; x <= w + 12; x += 12) {
              const u = x / w
              const bend = Math.cos(u * 5.5 + i * 0.032 + time * 0.52) * 0.21
              const pull = (my - 0.48) * Math.exp(-10 * (u - mx) ** 2)
              ctx.lineTo(
                x,
                h * (0.14 + bend + i * 0.019 + pull + 0.065 * Math.sin(13 * u + time + i * 0.088)),
              )
            }
            ctx.stroke()
          }
        }
      }
      ctx.fillStyle = '#e8efff'
      for (const p of particles) {
        const size = 0.38 + 0.96 * p.depth
        const x = p.x * w + (mx - 0.5) * p.depth * 66 + Math.sin(time + p.phase) * 7
        const y = p.y * h + (my - 0.5) * p.depth * 52 + Math.sin(time * 0.75 + 6 * p.x) * 9
        ctx.globalAlpha = (0.18 + 0.47 * p.depth) * (0.71 + 0.28 * Math.sin(time + p.phase))
        ctx.beginPath()
        ctx.arc(x, y, size, 0, 2 * Math.PI)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function scroll() {
      const rect = work.getBoundingClientRect()
      strength = clamp(Math.min(h - rect.top, rect.bottom) / h)
      request()
    }
    function resize() {
      const density = simple ? 1 : Math.min(devicePixelRatio, 1.5)
      w = window.innerWidth
      h = window.innerHeight
      ctx.canvas.width = w * density
      ctx.canvas.height = h * density
      ctx.setTransform(density, 0, 0, density, 0, 0)
      scroll()
    }
    function move(e) {
      if (still) return
      tx = e.clientX / w
      ty = e.clientY / h
      if (simple) {
        mx = tx
        my = ty
        request()
      }
      if (window.scrollY < h) {
        document.body.style.setProperty('--mx', tx - 0.5)
        document.body.style.setProperty('--my', ty - 0.5)
      }
    }
    resize()
    window.addEventListener('pointermove', move)
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', scroll, { passive: true })
    document.addEventListener('visibilitychange', request)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', scroll)
      document.removeEventListener('visibilitychange', request)
    }
  }, [simple, still])
  return <canvas className="atmosphere" ref={canvas} aria-hidden="true" />
}
