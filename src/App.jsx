import { useEffect, useMemo, useRef, useState } from 'react'
import { CONFIG, horaTexto, fechaFiesta } from './config.js'
import { useNow, useReveal, useCountUp, reducedMotion } from './hooks.js'
import { CapArt, LogoMark, Icon } from './Art.jsx'
import Admin from './Admin.jsx'
import Tarjeta, { CardOnly } from './Tarjeta.jsx'

const PERSONAS = (() => { try { return Math.min(30, Math.max(1, parseInt(new URLSearchParams(location.search).get('n'), 10) || 1)) } catch { return 1 } })()
const GRUPO = (() => { try { return new URLSearchParams(location.search).get('g') || '' } catch { return '' } })()
const INVITADO = (() => { try { return (new URLSearchParams(location.search).get('para') || '').trim().slice(0, 40) } catch { return '' } })()
// Nombre del invitado que aparece letra por letra, con brillo
export function AnimName({ name }) {
  let i = 0
  const palabras = (name + ',').split(' ')
  return (
    <span className="guest-name" aria-label={name + ','}>
      {palabras.map((w, wi) => (
        <span key={wi} className="word" aria-hidden="true">
          {[...w].map((ch) => <span key={i} className="ch" style={{ animationDelay: `${0.25 + i++ * 0.07}s` }}>{ch}</span>)}
          {wi < palabras.length - 1 ? ' ' : null}
        </span>
      ))}
    </span>
  )
}
export const Marca = () => <span>Ing. de <b>Sistemas</b></span>

const SECCIONES = [
  ['inicio', 'Inicio', Icon.cap],
  ['cuenta', 'Cuenta regresiva', Icon.clock],
  ['detalles', 'Detalles', Icon.calendar],
  ['llegar', 'Cómo llegar', Icon.pin],
  ['tarjeta', 'Tarjeta', Icon.cap],
]
const SECC = SECCIONES

/* ---------- Intro: línea que vuela y revela el nombre ---------- */
function Intro({ onDone }) {
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    if (reducedMotion()) return onDone()
    const t1 = setTimeout(() => setPhase(1), 1500)
    const t2 = setTimeout(() => setPhase(2), 3100)
    const t3 = setTimeout(onDone, 3700)
    return () => [t1, t2, t3].forEach(clearTimeout)
  }, [onDone])
  return (
    <div className={`intro ${phase >= 1 ? 'lit' : ''} ${phase === 2 ? 'out' : ''}`} onClick={onDone} role="presentation">
      <svg className="intro-line" viewBox="0 0 1280 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="ig" x1="0" x2="1">
            <stop offset="0" stopColor="#f6a637" stopOpacity=".3" />
            <stop offset=".35" stopColor="#ffc24b" />
            <stop offset="1" stopColor="#2dd4bf" />
          </linearGradient>
        </defs>
        <path d="M-20 600 C 120 420, 200 300, 260 305 S 450 420, 530 468 S 620 420, 640 414" />
      </svg>
      <div className={`intro-brand ${phase >= 1 ? 'on' : ''}`}>
        <div className="intro-cap"><LogoMark size={64} /></div>
        <p className="intro-name">Ing. de <span>Sistemas</span></p>
        <p className="intro-tag">Build exitoso · Celebración de grado</p>
      </div>
      <button className="intro-skip" onClick={onDone}>Saltar intro</button>
    </div>
  )
}

/* ---------- Fondo de estrellas ---------- */
function Stars() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, ctx = c.getContext('2d')
    let w, h, stars, raf
    const still = reducedMotion()
    const size = () => {
      w = c.width = innerWidth * devicePixelRatio
      h = c.height = innerHeight * devicePixelRatio
      stars = Array.from({ length: Math.round((innerWidth * innerHeight) / 9000) }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.2 + 0.3) * devicePixelRatio,
        a: Math.random(), s: Math.random() * 0.015 + 0.004,
      }))
    }
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const s of stars) {
        s.a += s.s
        ctx.globalAlpha = 0.35 + Math.abs(Math.sin(s.a)) * 0.6
        ctx.fillStyle = '#dbeafe'
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill()
      }
      if (!still) raf = requestAnimationFrame(draw)
    }
    size(); draw()
    const onR = () => { size(); if (still) draw() }
    addEventListener('resize', onR)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', onR) }
  }, [])
  return <canvas className="stars" ref={ref} aria-hidden="true" />
}

/* ---------- Menú con botones ---------- */
function Nav({ view, setView }) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const f = () => setScrolled(scrollY > 20)
    f(); addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  const btns = useRef([])
  const key = (e, n) => {
    const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!k) return
    e.preventDefault()
    const nx = (n + k + SECC.length) % SECC.length
    setView(SECC[nx][0]); btns.current[nx]?.focus()
  }
  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <button className="brand" onClick={() => setView('inicio')} aria-label="Ir al inicio">
        <LogoMark size={40} />
        <Marca />
      </button>
      <div className="nav-btns" role="tablist" aria-label="Secciones">
        {SECC.map(([id, label, Ico], n) => (
          <button key={id} ref={(el) => (btns.current[n] = el)} role="tab" aria-selected={view === id} tabIndex={view === id ? 0 : -1}
            className={view === id ? 'active' : ''} onClick={() => setView(id)} onKeyDown={(e) => key(e, n)}>
            <Ico /> <span>{label}</span>
          </button>
        ))}
      </div>
    </header>
  )
}

/* ---------- Hero en carrusel ---------- */
const BASE_SLIDES = [
  { eyebrow: 'Ingeniería de Sistemas', a: 'Lo logré: ya soy ', b: 'ingeniero de sistemas', p: 'Me haría muy feliz que me acompañes a celebrar mi grado. Tu presencia es muy importante para mí y no me imagino esta noche sin ti. Ven a compartir conmigo este momento tan especial, a brindar juntos y a celebrar este logro como se merece. ¡Te espero!', cta: ['Ver detalles', '#detalles'] },
  { eyebrow: 'Estás invitado', a: 'Quiero celebrarlo ', b: 'contigo', p: 'Una noche para compartir en familia y entre amigos, con buena compañía y muchos recuerdos. Me encantaría que estés ahí.', cta: ['Ver la cuenta regresiva', '#cuenta'] },
  { eyebrow: 'Fecha del evento', a: 'Sábado ', b: '26 de diciembre', p: () => `${horaTexto()} · ${CONFIG.lugar}. Guarda la fecha en tu calendario para no olvidarla.`, cta: ['Agregar al calendario', 'cal'] },
  { eyebrow: 'Ubicación', a: 'Nos vemos en ', b: () => CONFIG.lugar.replace(/^Mi /, 'mi '), p: 'Toca el botón y abre la ubicación exacta en Google Maps para llegar sin perderte.', cta: ['Cómo llegar', 'mapa'] },
]
// Texto de la portada según el grupo del invitado: [singular, plural]
const TEXTO_GRUPO = {
  Familia: ['Este título lleva el nombre de toda mi familia. Gracias por creer en mí; me encantaría que me acompañes a celebrarlo.', 'Este título lleva el nombre de toda mi familia. Gracias por creer en mí; me encantaría que me acompañen a celebrarlo.'],
  Amigos: ['Estuviste en las buenas, en las malas y en las noches de estudio. Ahora toca celebrar, ¡y no puede ser sin ti!', 'Estuvieron en las buenas, en las malas y en las noches de estudio. Ahora toca celebrar, ¡y no puede ser sin ustedes!'],
  Universidad: ['Fuiste parte de esta etapa y quiero que también seas parte de la celebración. ¡Por fin lo logramos!', 'Fueron parte de esta etapa y quiero que también sean parte de la celebración. ¡Por fin lo logramos!'],
  Trabajo: ['Gracias por tu apoyo durante esta etapa. Me haría mucha ilusión que me acompañes a celebrar este logro.', 'Gracias por su apoyo durante esta etapa. Me haría mucha ilusión que me acompañen a celebrar este logro.'],
}
const textoPara = (grupo, pers) => {
  const t = TEXTO_GRUPO[grupo]
  if (t) return pers > 1 ? t[1] : t[0]
  return pers > 1
    ? `Ustedes son parte de las personas con las que quiero celebrar que ya soy ${CONFIG.titulo.toLowerCase()}. Esta invitación es para ustedes y me encantaría verlos a todos.`
    : `Tú eres una de las personas con las que quiero celebrar que ya soy ${CONFIG.titulo.toLowerCase()}. Esta invitación es solo para ti.`
}
const slidesPara = (guest, pers = 1, grupo = '') => guest ? [{ eyebrow: 'Invitación especial', a: '', b: '', name: guest, p: textoPara(grupo, pers), cta: ['Ver detalles', '#detalles'] }, ...BASE_SLIDES] : BASE_SLIDES
const DUR = 6500

function calendarUrl() {
  const f = fechaFiesta(), fin = new Date(f.getTime() + CONFIG.duracionHoras * 3600e3)
  const p = (n) => String(n).padStart(2, '0')
  const s = (d) => `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + '&text=' + encodeURIComponent(`Celebración de grado de ${CONFIG.nombre}`)
    + '&dates=' + s(f) + '/' + s(fin) + '&ctz=' + CONFIG.zonaHoraria
    + '&details=' + encodeURIComponent(`Celebración de grado: ${CONFIG.titulo}.` + (CONFIG.mapa ? `\nUbicación: ${CONFIG.mapa}` : ''))
    + '&location=' + encodeURIComponent(CONFIG.mapa || CONFIG.lugar)
}

function Hero({ guest, personas = 1, grupo = '', go: goView }) {
  const SLIDES = slidesPara(guest, personas, grupo)
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (paused || reducedMotion()) return
    const id = setTimeout(() => setI((x) => (x + 1) % SLIDES.length), DUR)
    return () => clearTimeout(id)
  }, [i, paused, tick])
  const go = (n) => { setI((n + SLIDES.length) % SLIDES.length); setTick((t) => t + 1) }
  const s = SLIDES[i]
  return (
    <section id="inicio" className="hero" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1) }}>
      <div className="hero-grid">
        <div className="hero-copy" key={i} aria-live="polite">
          {guest && <p className="greet-chip">Hola, {guest}</p>}
          <p className="eyebrow">{s.eyebrow}</p>
          {s.name
            ? <h1 className="guest-title"><AnimName name={s.name} /> te invito a <span className="hl">mi grado</span></h1>
            : <h1>{s.a}<span className="hl">{typeof s.b === 'function' ? s.b() : s.b}</span></h1>}
          <p className="lead">{typeof s.p === 'function' ? s.p() : s.p}</p>
          {s.cta[1] === 'cal' || s.cta[1] === 'mapa'
            ? <a className="link-arrow" href={s.cta[1] === 'cal' ? calendarUrl() : CONFIG.mapa} target="_blank" rel="noopener">{s.cta[0]} <span>→</span></a>
            : <a className="link-arrow" href={s.cta[1]} onClick={(e) => { if (goView) { e.preventDefault(); goView(s.cta[1].slice(1)) } }}>{s.cta[0]} <span>→</span></a>}
          <ul className="bullets">
            <li>{CONFIG.fechaTexto}</li>
            <li>{horaTexto()}</li>
            <li>{CONFIG.lugar}</li>
          </ul>
        </div>
        <div className="hero-art combo"><CardOnly guest={guest} className="hero-card" /><CapArt className="cap-art over" /></div>
      </div>
      <div className="hero-ctrl">
        <div className="bars">
          {SLIDES.map((_, n) => (
            <button key={n} className={`bar ${n === i ? 'on' : ''} ${n < i ? 'past' : ''}`} onClick={() => go(n)} aria-label={`Ir a la diapositiva ${n + 1}`}>
              <i key={n === i ? `${i}-${tick}` : n} style={{ animationDuration: `${DUR}ms`, animationPlayState: paused ? 'paused' : 'running' }} />
            </button>
          ))}
        </div>
        <span className="counter">{String(i + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}</span>
        <button className="round" onClick={() => go(i - 1)} aria-label="Anterior"><Icon.left /></button>
        <button className="round" onClick={() => go(i + 1)} aria-label="Siguiente"><Icon.right /></button>
      </div>
    </section>
  )
}

/* ---------- Cuenta regresiva ---------- */
function Stat({ value, label }) {
  const [ref, v] = useCountUp(value)
  const [seen, setSeen] = useState(false)
  useEffect(() => { if (v === value) setSeen(true) }, [v, value])
  return (
    <div className="stat reveal" ref={ref}>
      <b>{seen ? value : v}</b>
      <span>{label}</span>
    </div>
  )
}
const TEMAS = () => ['Sábado 26 de diciembre', CONFIG.hora || 'Hora por confirmar', CONFIG.lugar, '¡Te espero!']

function Marquee() {
  const items = TEMAS()
  return (
    <section className="marquee-band" aria-label="Guarda la fecha">
      <p className="marquee-title">Guarda la fecha</p>
      <div className="marquee">
        <div className="track">{[...items, ...items, ...items, ...items].map((t, n) => <span key={n} aria-hidden={n >= items.length}>{t}</span>)}</div>
      </div>
    </section>
  )
}

function Countdown() {
  const now = useNow()
  const f = fechaFiesta()
  let r = Math.max(0, f - now) / 1000
  const d = Math.floor(r / 86400); r %= 86400
  const h = Math.floor(r / 3600); r %= 3600
  const m = Math.floor(r / 60), s = Math.floor(r % 60)
  const done = f <= now
  return (
    <section id="cuenta" className="section">
      <div className="wrap">
        <div className="split reveal">
          <div>
            <p className="eyebrow">Cuenta regresiva</p>
            <h2>{done ? <>La fiesta <span className="hl">ya empezó</span></> : <>Compilando la <span className="hl">celebración.</span></>}</h2>
          </div>
          <p className="lead">{done ? '¡Gracias por acompañarme!' : `Falta muy poco para el ${CONFIG.fechaTexto.toLowerCase()}. ${CONFIG.hora ? '' : 'La hora exacta la confirmo pronto.'}`}</p>
        </div>
        <div className="stats">
          <Stat value={d} label="Días" />
          <div className="stat reveal"><b>{h}</b><span>Horas</span></div>
          <div className="stat reveal"><b>{m}</b><span>Minutos</span></div>
          <div className="stat reveal"><b className="sec">{String(s).padStart(2, '0')}</b><span>Segundos</span></div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Detalles en pestañas ---------- */
function Details() {
  const tabs = [
    { id: 'fecha', icon: Icon.calendar, label: 'Fecha y hora', title: CONFIG.fechaTexto, text: `${CONFIG.hora ? "Empieza a las " + CONFIG.hora.replace(/\.$/, "") : horaTexto()}. Te recomiendo agregarlo a tu calendario para recibir un recordatorio.`, items: ['Sábado', '26 de diciembre', horaTexto(), `Duración aprox. ${CONFIG.duracionHoras} horas`], action: ['Agregar al calendario', calendarUrl()] },
    { id: 'lugar', icon: Icon.pin, label: 'Ubicación', title: CONFIG.lugar, text: CONFIG.mapa ? 'Abre la ubicación en Google Maps y llega sin perderte.' : 'Pronto compartiré el enlace exacto de la ubicación aquí mismo.', items: ['Mi casa', 'Celebración en casa', 'Ambiente familiar', 'Ubicación en Google Maps'], action: CONFIG.mapa ? ['Cómo llegar', CONFIG.mapa] : null },
    { id: 'vestimenta', icon: Icon.shirt, label: 'Vestimenta', title: 'Vestimenta libre', text: 'No hay código de vestimenta. Ven con lo que te sientas a gusto.', items: ['Sin código de vestimenta', 'Ropa cómoda', 'Ven como eres', 'Lo importante es que vengas'] },
    { id: 'motivo', icon: Icon.cap, label: 'El motivo', title: CONFIG.titulo, text: 'Celebramos el cierre de una etapa y el comienzo de otra: un nuevo ingeniero de sistemas está listo para producción.', items: ['Grado universitario', 'Ingeniería de Sistemas', 'Cierre de una etapa', 'Celebración con amigos y familia'] },
  ]
  const [cur, setCur] = useState(0)
  const btns = useRef([])
  const key = (e, n) => {
    const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!k) return
    e.preventDefault()
    const nx = (n + k + tabs.length) % tabs.length
    setCur(nx); btns.current[nx]?.focus()
  }
  const t = tabs[cur]
  return (
    <section id="detalles" className="section">
      <div className="wrap">
        <div className="split reveal">
          <div>
            <p className="eyebrow">Detalles del evento</p>
            <h2>Todo lo que <span className="hl">necesitas saber.</span></h2>
          </div>
          <p className="lead">Fecha, lugar y lo que debes tener en cuenta, en un solo lugar.</p>
        </div>
        <div className="tabs reveal" role="tablist" aria-label="Detalles">
          {tabs.map((x, n) => (
            <button key={x.id} ref={(el) => (btns.current[n] = el)} role="tab" id={`tab-${x.id}`} aria-controls={`panel-${x.id}`}
              aria-selected={n === cur} tabIndex={n === cur ? 0 : -1} className={n === cur ? 'on' : ''} onClick={() => setCur(n)} onKeyDown={(e) => key(e, n)}>
              <x.icon /> {x.label}
            </button>
          ))}
        </div>
        <div className="panel" role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} key={t.id}>
          <div>
            <span className="panel-icon"><t.icon /></span>
            <h3>{t.title}</h3>
            <p className="lead">{t.text}</p>
            {t.action && <a className="btn primary" href={t.action[1]} target="_blank" rel="noopener">{t.action[0]}</a>}
          </div>
          <ul className="grid-list">{t.items.map((it) => <li key={it}>{it}</li>)}</ul>
        </div>
      </div>
    </section>
  )
}

/* ---------- Cómo llegar ---------- */
function ComoLlegar() {
  const [lat, lng] = CONFIG.coordenadas || []
  const waze = lat ? `https://waze.com/ul?ll=${lat},${lng}&navigate=yes` : null
  const pasos = [
    ['Abre el mapa', 'Toca "Abrir en Google Maps" o "Abrir en Waze".'],
    ['Sigue la ruta', 'La aplicación te guía paso a paso hasta la puerta.'],
    ['¡Llegaste!', `Te espero el ${CONFIG.fechaTexto.toLowerCase().replace(/ de \d{4}$/, '')} a las ${(CONFIG.hora || '').replace(/\.$/, '')}.`],
  ]
  return (
    <section id="llegar" className="section">
      <div className="wrap">
        <div className="split reveal">
          <div>
            <p className="eyebrow">Cómo llegar</p>
            <h2>Te espero <span className="hl">aquí.</span></h2>
          </div>
          <p className="lead">Toda la información para llegar sin perderte. Un toque y abres la ruta en tu celular.</p>
        </div>

        <div className="place reveal">
          <div className="place-art" aria-hidden="true">
            <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
              <defs>
                <radialGradient id="pg" cx="50%" cy="55%" r="60%"><stop offset="0" stopColor="#15407e" /><stop offset="1" stopColor="#0b1d36" /></radialGradient>
                <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#5aaefc" strokeOpacity=".12" /></pattern>
                <linearGradient id="pin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffc24b" /><stop offset="1" stopColor="#f6a637" /></linearGradient>
              </defs>
              <rect width="400" height="300" fill="url(#pg)" />
              <rect width="400" height="300" fill="url(#grid)" />
              <path className="route" d="M30 270 C 90 240, 70 190, 140 180 S 230 200, 260 150 S 220 110, 200 120" fill="none" stroke="#2dd4bf" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 12" />
              <circle cx="30" cy="270" r="7" fill="#2dd4bf" />
              <g className="pulse"><circle cx="200" cy="140" r="30" fill="none" stroke="#ffc24b" strokeWidth="2" /></g>
              <g className="pulse p2"><circle cx="200" cy="140" r="30" fill="none" stroke="#ffc24b" strokeWidth="2" /></g>
              <ellipse cx="200" cy="142" rx="16" ry="5" fill="#020a17" opacity=".6" />
              <g className="pin-drop">
                <path d="M200 140c-4-14-26-30-26-52a26 26 0 0 1 52 0c0 22-22 38-26 52Z" fill="url(#pin)" />
                <circle cx="200" cy="88" r="13" fill="#0b1d36" />
                <path d="M200 80 211 85 200 90 189 85Z" fill="#5aaefc" /><path d="M193 87v4c4 3 10 3 14 0v-4" fill="none" stroke="#5aaefc" strokeWidth="2" />
              </g>
            </svg>
          </div>
          <div className="place-info">
            <span className="place-label"><Icon.pin /> Lugar de la celebración</span>
            <p className="place-name">{CONFIG.lugar}</p>
            {CONFIG.direccion
              ? <p className="place-addr">{CONFIG.direccion}</p>
              : <p className="place-addr muted">Dirección exacta en el mapa</p>}
            {CONFIG.referencia && <p className="place-ref"><b>Referencia:</b> {CONFIG.referencia}</p>}
            <div className="place-when">
              <span><Icon.calendar /> Sábado 26 de diciembre</span>
              <span><Icon.clock /> {horaTexto()}</span>
            </div>
            <div className="place-btns">
              <a className="btn primary big" href={CONFIG.mapa} target="_blank" rel="noopener"><Icon.pin /> Abrir en Google Maps</a>
              {waze && <a className="btn ghost big" href={waze} target="_blank" rel="noopener"><Icon.right /> Abrir en Waze</a>}
            </div>
          </div>
        </div>

        <ol className="steps reveal">
          {pasos.map(([t, d], i) => (
            <li key={t}><span className="step-n">{i + 1}</span><div><b>{t}</b><p>{d}</p></div></li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <a href="#inicio" className="brand"><LogoMark size={36} /><Marca /></a>
        <p>{CONFIG.titulo} · {CONFIG.fechaTexto}</p>
      </div>
    </footer>
  )
}

function NextBar({ view, setView }) {
  const i = VISTAS.indexOf(view)
  const prev = SECC[i - 1], next = SECC[i + 1]
  return (
    <div className="wrap nextbar">
      {prev ? <button className="btn ghost" onClick={() => setView(prev[0])}><Icon.left /> {prev[1]}</button> : <span />}
      {next && <button className="btn primary" onClick={() => setView(next[0])}>{next[1]} <Icon.right /></button>}
    </div>
  )
}

const VISTAS = SECC.map((x) => x[0])
const vistaDeHash = () => (VISTAS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'inicio')

// La invitación que recibe cada persona. "embedded" = vista previa dentro del administrador
export function Invitation({ guest, personas = 1, grupo = '', embedded = false }) {
  const [intro, setIntro] = useState(() => {
    if (embedded) return false
    try { return sessionStorage.getItem('intro-vista') !== '1' && !location.hash } catch { return true }
  })
  const done = useMemo(() => () => { setIntro(false); try { sessionStorage.setItem('intro-vista', '1') } catch { /* */ } }, [])
  const [view, setViewState] = useState(() => (embedded ? 'inicio' : vistaDeHash()))
  const setView = (v) => {
    if (!embedded && location.hash.slice(1) !== v) history.pushState(null, '', location.search + '#' + v)
    setViewState(v)
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }
  useEffect(() => {
    if (embedded) return
    const f = () => { setViewState(vistaDeHash()); window.scrollTo({ top: 0 }) }
    addEventListener('hashchange', f); addEventListener('popstate', f)
    return () => { removeEventListener('hashchange', f); removeEventListener('popstate', f) }
  }, [embedded])
  useReveal(view + guest)
  return (
    <div className={embedded ? 'inv embedded' : 'inv'}>
      {intro && <Intro onDone={done} />}
      <Nav view={view} setView={setView} />
      <main className="view" key={view + guest}>
        {view === 'inicio' && <Hero guest={guest} personas={personas} grupo={grupo} go={setView} />}
        {view === 'cuenta' && <Countdown />}
        {view === 'detalles' && <Details />}
        {view === 'llegar' && <ComoLlegar />}
        {view === 'tarjeta' && <Tarjeta guest={guest} />}
      </main>
      <Marquee />
      <NextBar view={view} setView={setView} />
      <Footer />
    </div>
  )
}

const ES_ADMIN = (() => { try { return new URLSearchParams(location.search).has('admin') || location.hash === '#admin' } catch { return false } })()

export default function App() {
  return (
    <>
      <Stars />
      <div className="glow" aria-hidden="true" />
      {ES_ADMIN ? <Admin /> : <Invitation guest={INVITADO} personas={INVITADO ? PERSONAS : 1} grupo={GRUPO} />}
    </>
  )
}
