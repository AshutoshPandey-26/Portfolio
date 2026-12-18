import { useEffect, useState } from 'react'

export const clamp = (x) => Math.max(0, Math.min(x, 1))
export const range = (x, start, end) => clamp((x - start) / (end - start))
export function smooth(x, start = 0, end = 1) {
  const t = range(x, start, end)
  return t * t * (3 - 2 * t)
}

// All scroll scenes use native scroll, including touch, keyboard and anchors.
export function useScene(update, disabled) {
  useEffect(() => {
    if (disabled) return
    let frame
    function render() {
      frame = null
      update()
    }
    function invalidate() {
      if (!frame) frame = requestAnimationFrame(render)
    }
    render()
    window.addEventListener('scroll', invalidate, { passive: true })
    window.addEventListener('resize', invalidate)
    return () => {
      window.removeEventListener('scroll', invalidate)
      window.removeEventListener('resize', invalidate)
      cancelAnimationFrame(frame)
    }
  }, [update, disabled])
}

export function usePreference(key, initial) {
  const [value, change] = useState(() => {
    try {
      const s = localStorage.getItem(key)
      if (s != null) return s === 'true'
    } catch {
      /* Private browsing can disable storage. */
    }
    return initial
  })
  function toggle() {
    try {
      localStorage.setItem(key, String(!value))
    } catch {
      /* Session only */
    }
    change(!value)
  }
  return [value, toggle]
}
