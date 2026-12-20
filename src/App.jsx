import { useEffect, useMemo, useRef, useState } from 'react'
import { CONFIG, horaTexto, fechaFiesta } from './config.js'
import { useNow, useReveal, useCountUp, reducedMotion } from './hooks.js'
import { CapArt, LogoMark, Icon } from './Art.jsx'

const INVITADO = (() => { try { return (new URLSearchParams(location.search).get('para') || '').trim().slice(0, 40) } catch { return '' } })()
// Nombre del invitado que aparece letra por letra, con brillo
function AnimName({ name }) {
  return (
    <span className="guest-name" aria-label={name + ','}>
      {[...(name + ',')].map((ch, i) => (
        <span key={i} className="ch" aria-hidden="true" style={{ animationDelay: `${0.25 + i * 0.07}s` }}>{ch === ' ' ? '\u00a0' : ch}</span>
      ))}
    </span>
  )
}
const Marca = () => <span>Ing. de <b>Sistemas</b></span>

const SECCIONES = [
  ['inicio', 'Inicio', Icon.cap],
  ['cuenta', 'Cuenta regresiva', Icon.clock],
  ['detalles', 'Detalles', Icon.calendar],
  ['invitar', 'Crear invitación', Icon.user],
]
const SECC = INVITADO ? SECCIONES.filter((x) => x[0] !== 'invitar') : SECCIONES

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
const SLIDES = [
  { eyebrow: 'Ingeniería de Sistemas', a: 'Lo logré: ya soy ', b: 'ingeniero de sistemas', p: 'Me haría muy feliz que me acompañes a celebrar mi grado. Tu presencia es muy importante para mí y no me imagino esta noche sin ti. Ven a compartir conmigo este momento tan especial, a brindar juntos y a celebrar este logro como se merece. ¡Te espero!', cta: ['Ver detalles', '#detalles'] },
  { eyebrow: 'Estás invitado', a: 'Quiero celebrarlo ', b: 'contigo', p: 'Una noche para compartir en familia y entre amigos, con buena compañía y muchos recuerdos. Me encantaría que estés ahí.', cta: ['Ver la cuenta regresiva', '#cuenta'] },
  { eyebrow: 'Fecha del evento', a: 'Sábado ', b: '26 de diciembre', p: () => `${horaTexto()} · ${CONFIG.lugar}. Guarda la fecha en tu calendario para no olvidarla.`, cta: ['Agregar al calendario', 'cal'] },
  { eyebrow: 'Ubicación', a: 'Nos vemos en ', b: () => CONFIG.lugar, p: 'Toca el botón y abre la ubicación exacta en Google Maps para llegar sin perderte.', cta: ['Cómo llegar', 'mapa'] },
]
if (INVITADO) SLIDES.unshift({ eyebrow: 'Invitación especial', a: '', b: '', name: INVITADO, p: `Tú eres una de las personas con las que quiero celebrar que ya soy ${CONFIG.titulo.toLowerCase()}. Esta invitación es solo para ti.`, cta: ['Ver detalles', '#detalles'] })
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

function Hero() {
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
          {INVITADO && <p className="greet-chip">Hola, {INVITADO}</p>}
          <p className="eyebrow">{s.eyebrow}</p>
          {s.name
            ? <h1 className="guest-title"><AnimName name={s.name} /> te invito a <span className="hl">mi grado</span></h1>
            : <h1>{s.a}<span className="hl">{typeof s.b === 'function' ? s.b() : s.b}</span></h1>}
          <p className="lead">{typeof s.p === 'function' ? s.p() : s.p}</p>
          {s.cta[1] === 'cal' || s.cta[1] === 'mapa'
            ? <a className="link-arrow" href={s.cta[1] === 'cal' ? calendarUrl() : CONFIG.mapa} target="_blank" rel="noopener">{s.cta[0]} <span>→</span></a>
            : <a className="link-arrow" href={s.cta[1]}>{s.cta[0]} <span>→</span></a>}
          <ul className="bullets">
            <li>{CONFIG.fechaTexto}</li>
            <li>{horaTexto()}</li>
            <li>{CONFIG.lugar}</li>
          </ul>
        </div>
        <div className="hero-art"><CapArt className="cap-art" /></div>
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
const TEMAS = ['Algoritmos', 'Bases de datos', 'Redes', 'Ingeniería de software', 'Sistemas operativos', 'Estructuras de datos', 'Programación', 'Arquitectura de computadores', 'Seguridad informática', 'Inteligencia artificial', 'Cálculo', 'Proyecto de grado']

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
      <p className="marquee-title">Lo que se compiló en estos años</p>
      <div className="marquee" aria-hidden="true">
        <div className="track">{[...TEMAS, ...TEMAS].map((t, n) => <span key={n}>{t}</span>)}</div>
      </div>
    </section>
  )
}

/* ---------- Detalles en pestañas ---------- */
function Details() {
  const tabs = [
    { id: 'fecha', icon: Icon.calendar, label: 'Fecha y hora', title: CONFIG.fechaTexto, text: `${CONFIG.hora ? "Empieza a las " + CONFIG.hora.replace(/\.$/, "") : horaTexto()}. Te recomiendo agregarlo a tu calendario para recibir un recordatorio.`, items: ['Sábado', '26 de diciembre', horaTexto(), `Duración aprox. ${CONFIG.duracionHoras} horas`], action: ['Agregar al calendario', calendarUrl()] },
    { id: 'lugar', icon: Icon.pin, label: 'Ubicación', title: CONFIG.lugar, text: CONFIG.mapa ? 'Abre la ubicación en Google Maps y llega sin perderte.' : 'Pronto compartiré el enlace exacto de la ubicación aquí mismo.', items: ['Casa Nathy', 'Celebración en casa', 'Ambiente familiar', 'Ubicación en Google Maps'], action: CONFIG.mapa ? ['Cómo llegar', CONFIG.mapa] : null },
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

/* ---------- Crear invitación personalizada ---------- */
const enlacePara = (nombre) => CONFIG.urlSitio + '?para=' + encodeURIComponent(nombre.trim())
const mensajePara = (nombre) =>
  `¡Hola ${nombre.trim()}! Te invito a celebrar mi grado como ${CONFIG.titulo} el ${CONFIG.fechaTexto.toLowerCase()} a las ${(CONFIG.hora || 'hora por confirmar').replace(/\.$/, '')}. Aquí está tu invitación: ${enlacePara(nombre)}`

function leerLista() { try { return JSON.parse(localStorage.getItem('invitados') || '[]') } catch { return [] } }
function guardarLista(l) { try { localStorage.setItem('invitados', JSON.stringify(l)) } catch { /* */ } }

function CopyBtn({ text, label = 'Copiar enlace', className = 'btn ghost' }) {
  const [ok, setOk] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1800) } catch { /* sin portapapeles */ }
  }
  return <button type="button" className={className} onClick={copy}>{ok ? <Icon.check /> : <Icon.copy />} {ok ? 'Copiado' : label}</button>
}

function Invitar() {
  const [nombre, setNombre] = useState('')
  const [lista, setLista] = useState(leerLista)
  const n = nombre.trim()
  const agregar = () => {
    if (!n) return
    const nueva = [{ nombre: n, fecha: new Date().toLocaleDateString('es') }, ...lista.filter((x) => x.nombre.toLowerCase() !== n.toLowerCase())]
    setLista(nueva); guardarLista(nueva)
  }
  const quitar = (nom) => { const nueva = lista.filter((x) => x.nombre !== nom); setLista(nueva); guardarLista(nueva) }
  return (
    <section id="invitar" className="section">
      <div className="wrap">
        <div className="split reveal">
          <div>
            <p className="eyebrow">Crear invitación</p>
            <h2>Una invitación <span className="hl">para cada persona.</span></h2>
          </div>
          <p className="lead">Escribe el nombre de quien vas a invitar. La página lo saludará por su nombre y te doy el enlace listo para enviar.</p>
        </div>
        <div className="rsvp reveal">
          <form className="rsvp-form" onSubmit={(e) => { e.preventDefault(); agregar() }}>
            <label htmlFor="inv-nombre">Nombre del invitado</label>
            <input id="inv-nombre" type="text" autoComplete="off" placeholder="Ej. María" value={nombre} onChange={(e) => setNombre(e.target.value)} />
            <p className="hint">Así lo verá tu invitado al abrir el enlace:</p>
            <div className="greet-prev">
              <span className="greet-chip">Invitación especial</span>
              <p><AnimName name={n || 'María'} key={n} /> te invito a <span className="hl">mi grado</span></p>
            </div>
          </form>
          <div className="rsvp-preview">
            <p className="eyebrow">Enlace personalizado</p>
            <div className="linkbox">{n ? enlacePara(n) : 'Escribe un nombre para generar el enlace'}</div>
            <div className="bubble">{n ? mensajePara(n) : 'Aquí verás el mensaje listo para enviar.'}</div>
            <div className="actions">
              <a className={`btn wa ${n ? '' : 'disabled'}`} aria-disabled={!n} href={n ? `https://wa.me/?text=${encodeURIComponent(mensajePara(n))}` : undefined} target="_blank" rel="noopener" onClick={agregar}><Icon.whatsapp /> Enviar por WhatsApp</a>
              {n && <CopyBtn text={enlacePara(n)} />}
              {n && <CopyBtn text={mensajePara(n)} label="Copiar mensaje" />}
            </div>
          </div>
        </div>
        {lista.length > 0 && (
          <div className="inv-list reveal shown">
            <p className="eyebrow">Invitaciones creadas en este dispositivo · {lista.length}</p>
            <ul>
              {lista.map((x) => (
                <li key={x.nombre}>
                  <span className="who"><b>{x.nombre}</b><small>{x.fecha}</small></span>
                  <a className="mini" href={`https://wa.me/?text=${encodeURIComponent(mensajePara(x.nombre))}`} target="_blank" rel="noopener" aria-label={`Enviar a ${x.nombre} por WhatsApp`}><Icon.whatsapp /></a>
                  <CopyBtn text={enlacePara(x.nombre)} label="Enlace" className="mini" />
                  <button className="mini" onClick={() => quitar(x.nombre)} aria-label={`Quitar a ${x.nombre}`}><Icon.close /></button>
                </li>
              ))}
            </ul>
          </div>
        )}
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

export default function App() {
  const [intro, setIntro] = useState(() => {
    try { return sessionStorage.getItem('intro-vista') !== '1' && !location.hash } catch { return true }
  })
  const done = useMemo(() => () => { setIntro(false); try { sessionStorage.setItem('intro-vista', '1') } catch { /* */ } }, [])
  const [view, setViewState] = useState(vistaDeHash)
  const setView = (v) => {
    if (location.hash.slice(1) !== v) history.pushState(null, '', '#' + v)
    setViewState(v)
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }
  useEffect(() => {
    const f = () => { setViewState(vistaDeHash()); window.scrollTo({ top: 0 }) }
    addEventListener('hashchange', f); addEventListener('popstate', f)
    return () => { removeEventListener('hashchange', f); removeEventListener('popstate', f) }
  }, [])
  useReveal(view)
  return (
    <>
      <Stars />
      <div className="glow" aria-hidden="true" />
      {intro && <Intro onDone={done} />}
      <Nav view={view} setView={setView} />
      <main className="view" key={view}>
        {view === 'inicio' && <Hero />}
        {view === 'cuenta' && <Countdown />}
        {view === 'detalles' && <Details />}
        {view === 'invitar' && <Invitar />}
      </main>
      <NextBar view={view} setView={setView} />
      <Footer />
    </>
  )
}
