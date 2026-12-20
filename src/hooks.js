import { useEffect, useRef, useState } from 'react'

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}

// Revela elementos con la clase .reveal cuando entran en pantalla
export function useReveal(dep) {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    if (reducedMotion() || !('IntersectionObserver' in window)) {
      els.forEach((e) => e.classList.add('shown'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && (en.target.classList.add('shown'), io.unobserve(en.target))),
      { threshold: 0.12 }
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [dep])
}

// Sección activa para resaltar el menú
export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + window.innerHeight * 0.35
      let cur = ids[0]
      ids.forEach((id) => {
        const el = document.getElementById(id)
        if (el && el.offsetTop <= y) cur = id
      })
      setActive(cur)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [ids])
  return active
}

// Cuenta animada de 0 al valor cuando se ve
export function useCountUp(target, dur = 1200) {
  const ref = useRef(null)
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (reducedMotion()) return setVal(target)
    let raf, started = false
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting || started) return
      started = true
      const t0 = performance.now()
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur)
        setVal(Math.round(target * (1 - Math.pow(1 - p, 3))))
        if (p < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    })
    if (ref.current) io.observe(ref.current)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [target, dur])
  return [ref, val]
}
