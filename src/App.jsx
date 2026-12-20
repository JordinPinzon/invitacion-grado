import { useEffect, useMemo, useRef, useState } from 'react'
import { CONFIG, horaTexto, fechaFiesta } from './config.js'
import { useNow, useReveal, useCountUp, reducedMotion } from './hooks.js'
import { CapArt, LogoMark, Icon } from './Art.jsx'

const SECCIONES = [
  ['inicio', 'Inicio', Icon.cap],
  ['cuenta', 'Cuenta regresiva', Icon.clock],
  ['detalles', 'Detalles', Icon.calendar],
  ['confirmar', 'Confirmar', Icon.check],
]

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
        <p className="intro-name">{CONFIG.nombre}<span>.ing</span></p>
        <p className="intro-tag">Build exitoso · {CONFIG.titulo}</p>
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
    const nx = (n + k + SECCIONES.length) % SECCIONES.length
    setView(SECCIONES[nx][0]); btns.current[nx]?.focus()
  }
  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <button className="brand" onClick={() => setView('inicio')} aria-label="Ir al inicio">
        <LogoMark size={40} />
        <span>{CONFIG.nombre}<b>.ing</b></span>
      </button>
      <div className="nav-btns" role="tablist" aria-label="Secciones">
        {SECCIONES.map(([id, label, Ico], n) => (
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
  { eyebrow: 'Ingeniería de Sistemas', a: 'Lo logré: ya soy ', b: 'ingeniero de sistemas', p: 'Después de años de algoritmos, bases de datos y noches de depuración, el proyecto más importante por fin pasó a producción.', cta: ['Ver detalles', '#detalles'] },
  { eyebrow: 'Estás invitado', a: 'Quiero celebrarlo ', b: 'contigo', p: 'Este logro también es de quienes me acompañaron en el camino. Me encantaría que estés ahí.', cta: ['Confirmar asistencia', '#confirmar'] },
  { eyebrow: 'Fecha del evento', a: 'Sábado ', b: '26 de diciembre', p: () => `${horaTexto()} · ${CONFIG.lugar}. Guarda la fecha en tu calendario para no olvidarla.`, cta: ['Agregar al calendario', 'cal'] },
  { eyebrow: 'Confirma tu asistencia', a: 'Un clic y ', b: 'listo', p: 'Cuéntame si vienes y con cuántas personas. Te llevo directo a WhatsApp con el mensaje armado.', cta: ['Confirmar ahora', '#confirmar'] },
]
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
          <p className="eyebrow">{s.eyebrow}</p>
          <h1>{s.a}<span className="hl">{s.b}</span></h1>
          <p className="lead">{typeof s.p === 'function' ? s.p() : s.p}</p>
          {s.cta[1] === 'cal'
            ? <a className="link-arrow" href={calendarUrl()} target="_blank" rel="noopener">{s.cta[0]} <span>→</span></a>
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
    { id: 'fecha', icon: Icon.calendar, label: 'Fecha y hora', title: CONFIG.fechaTexto, text: `${CONFIG.hora ? "Empieza a las " + CONFIG.hora.replace(/\.$/, "") + ", hora de Colombia" : horaTexto()}. Te recomiendo agregarlo a tu calendario para recibir un recordatorio.`, items: ['Sábado', '26 de diciembre', horaTexto(), `Duración aprox. ${CONFIG.duracionHoras} horas`], action: ['Agregar al calendario', calendarUrl()] },
    { id: 'lugar', icon: Icon.pin, label: 'Ubicación', title: CONFIG.lugar, text: CONFIG.mapa ? 'Abre la ubicación en Google Maps y llega sin perderte.' : 'Pronto compartiré el enlace exacto de la ubicación aquí mismo.', items: ['Celebración en casa', 'Ambiente familiar', 'Enlace de Google Maps', 'Fácil de llegar'], action: CONFIG.mapa ? ['Cómo llegar', CONFIG.mapa] : null },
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

/* ---------- Confirmación por WhatsApp ---------- */
function RSVP() {
  const [nombre, setNombre] = useState('')
  const [asiste, setAsiste] = useState(true)
  const [acomp, setAcomp] = useState(0)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState(false)
  const [sent, setSent] = useState(false)
  const [copied, setCopied] = useState(false)
  const texto = useMemo(() => {
    const n = nombre.trim() || '(tu nombre)'
    let t = asiste
      ? `¡Hola ${CONFIG.nombre}! Soy ${n} y confirmo que asistiré a tu celebración de grado el ${CONFIG.fechaTexto.toLowerCase()}.` + (acomp ? ` Iré con ${acomp} acompañante${acomp > 1 ? 's' : ''}.` : '')
      : `¡Hola ${CONFIG.nombre}! Soy ${n}. No podré asistir a tu celebración de grado, pero te felicito de corazón.`
    if (msg.trim()) t += `\n\n${msg.trim()}`
    return t
  }, [nombre, asiste, acomp, msg])
  const waUrl = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`
  const submit = (e) => {
    if (!nombre.trim()) { e.preventDefault(); setErr(true); document.getElementById('rsvp-nombre')?.focus(); return }
    setSent(true)
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(texto); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* sin portapapeles */ }
  }
  return (
    <section id="confirmar" className="section">
      <div className="wrap">
        <div className="split reveal">
          <div>
            <p className="eyebrow">Confirmar asistencia</p>
            <h2>¿Me acompañas <span className="hl">ese día?</span></h2>
          </div>
          <p className="lead">Completa tus datos y envíame la confirmación por WhatsApp. Solo toma unos segundos.</p>
        </div>
        <div className="rsvp reveal">
          <div className="rsvp-form">
            <label htmlFor="rsvp-nombre">Tu nombre</label>
            <input id="rsvp-nombre" type="text" autoComplete="name" placeholder="Escribe tu nombre" value={nombre}
              aria-invalid={err} onChange={(e) => { setNombre(e.target.value); setErr(false) }} />
            {err && <p className="error">Escribe tu nombre para continuar.</p>}

            <span className="label" id="lbl-asis">¿Vas a asistir?</span>
            <div className="chips" role="radiogroup" aria-labelledby="lbl-asis">
              <button type="button" role="radio" aria-checked={asiste} className={asiste ? 'on' : ''} onClick={() => setAsiste(true)}>Sí, ahí estaré</button>
              <button type="button" role="radio" aria-checked={!asiste} className={!asiste ? 'on' : ''} onClick={() => setAsiste(false)}>No podré ir</button>
            </div>

            {asiste && (<>
              <span className="label" id="lbl-ac">Acompañantes</span>
              <div className="stepper" role="group" aria-labelledby="lbl-ac">
                <button type="button" onClick={() => setAcomp(Math.max(0, acomp - 1))} aria-label="Quitar acompañante"><Icon.minus /></button>
                <output aria-live="polite">{acomp}</output>
                <button type="button" onClick={() => setAcomp(Math.min(10, acomp + 1))} aria-label="Agregar acompañante"><Icon.plus /></button>
              </div>
            </>)}

            <label htmlFor="rsvp-msg">Mensaje para el ingeniero <small>(opcional)</small></label>
            <textarea id="rsvp-msg" placeholder="¡Felicitaciones!" value={msg} onChange={(e) => setMsg(e.target.value)} />
          </div>
          <div className="rsvp-preview">
            <p className="eyebrow">Vista previa del mensaje</p>
            <div className="bubble">{texto}</div>
            <a className="btn wa" href={waUrl} target="_blank" rel="noopener" onClick={submit}><Icon.whatsapp /> Enviar por WhatsApp</a>
            <button className="btn ghost" type="button" onClick={copy}><Icon.copy /> {copied ? 'Copiado' : 'Copiar mensaje'}</button>
            {sent && <p className="ok"><Icon.check /> Se abrió WhatsApp con tu mensaje. Solo falta que lo envíes.</p>}
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <a href="#inicio" className="brand"><LogoMark size={36} /><span>{CONFIG.nombre}<b>.ing</b></span></a>
        <p>{CONFIG.titulo} · {CONFIG.fechaTexto}</p>
      </div>
    </footer>
  )
}

function NextBar({ view, setView }) {
  const i = VISTAS.indexOf(view)
  const prev = SECCIONES[i - 1], next = SECCIONES[i + 1]
  return (
    <div className="wrap nextbar">
      {prev ? <button className="btn ghost" onClick={() => setView(prev[0])}><Icon.left /> {prev[1]}</button> : <span />}
      {next && <button className="btn primary" onClick={() => setView(next[0])}>{next[1]} <Icon.right /></button>}
    </div>
  )
}

const VISTAS = SECCIONES.map((x) => x[0])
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
        {view === 'confirmar' && <RSVP />}
      </main>
      <NextBar view={view} setView={setView} />
      <Footer />
    </>
  )
}
