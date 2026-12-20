import { useEffect, useRef, useState } from 'react'
import { CONFIG, fechaFiesta } from './config.js'
import { reducedMotion } from './hooks.js'
import { Gear } from './Tarjeta.jsx'

/* ---------- Confeti ---------- */
const COLORES = ['#ffd27a', '#e0a93a', '#5aaefc', '#9fd4ff', '#ffffff', '#1b56a6']
export function lanzarConfeti(origen) {
  if (reducedMotion()) return
  const c = document.createElement('canvas')
  c.className = 'confeti'
  c.setAttribute('aria-hidden', 'true')
  document.body.appendChild(c)
  const dpr = devicePixelRatio, ctx = c.getContext('2d')
  c.width = innerWidth * dpr; c.height = innerHeight * dpr
  const ox = (origen?.x ?? innerWidth / 2) * dpr, oy = (origen?.y ?? innerHeight * 0.35) * dpr
  const piezas = Array.from({ length: 160 }, (_, i) => {
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3, v = (Math.random() * 9 + 6) * dpr
    const lluvia = i % 3 === 0
    return {
      x: lluvia ? Math.random() * c.width : ox, y: lluvia ? -Math.random() * c.height * 0.5 : oy,
      vx: lluvia ? (Math.random() - 0.5) * 2 * dpr : Math.cos(ang) * v, vy: lluvia ? Math.random() * 2 * dpr : Math.sin(ang) * v,
      w: (Math.random() * 6 + 5) * dpr, h: (Math.random() * 4 + 3) * dpr, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      color: COLORES[i % COLORES.length],
    }
  })
  const t0 = performance.now()
  const paso = (t) => {
    const e = t - t0
    ctx.clearRect(0, 0, c.width, c.height)
    for (const p of piezas) {
      p.vx *= 0.99; p.vy = p.vy * 0.99 + 0.22 * dpr; p.x += p.vx; p.y += p.vy; p.rot += p.vr
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot)
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, e - 2600) / 900)
      ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 2)) + 1)
      ctx.restore()
    }
    if (e < 3500) requestAnimationFrame(paso); else c.remove()
  }
  requestAnimationFrame(paso)
}

/* ---------- Días de calendario que faltan (hora de Quito) ---------- */
function fechaEnZona(d) {
  try {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: CONFIG.zonaHoraria, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
    const [y, m, dd] = p.split('-').map(Number)
    return Date.UTC(y, m - 1, dd)
  } catch { return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) }
}
export function estadoFiesta(now) {
  const [y, m, d] = CONFIG.inicio
  const dias = Math.round((Date.UTC(y, m, d) - fechaEnZona(now)) / 86400000)
  const fin = fechaFiesta().getTime() + CONFIG.duracionHoras * 3600000
  if (now.getTime() > fin) return { texto: '¡Gracias por celebrar conmigo!', hoy: false, dias }
  if (dias <= 0) return { texto: '¡Hoy es el día!', hoy: true, dias }
  if (dias === 1) return { texto: '¡Es mañana!', hoy: false, dias }
  if (dias === 7) return { texto: '¡Falta una semana!', hoy: false, dias }
  if (dias < 7) return { texto: `¡Faltan solo ${dias} días!`, hoy: false, dias }
  return { texto: 'Faltan', hoy: false, dias }
}

/* ---------- Barra de instalación ---------- */
const INICIO_BARRA = new Date(2026, 11, 1, 0, 0)
export function Instalando({ now }) {
  const fin = fechaFiesta()
  const pct = Math.min(100, Math.max(0, ((now - INICIO_BARRA) / (fin - INICIO_BARRA)) * 100))
  const listo = pct >= 100
  const pasos = ['Compilando recuerdos', 'Instalando brindis', 'Configurando la pista de baile', 'Cargando invitados', 'Listo para celebrar']
  const paso = pasos[Math.min(pasos.length - 1, Math.floor(pct / 20))]
  return (
    <div className="install" role="group" aria-label="Progreso de la instalación">
      <div className="install-top">
        <span className="install-dots" aria-hidden="true"><i /><i /><i /></span>
        <span>setup.exe</span>
      </div>
      <p className="install-title">{listo ? 'Ingeniero en Sistemas instalado' : 'Instalando Ingeniero en Sistemas…'}</p>
      <div className="install-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(pct)}>
        <span style={{ width: `${pct}%` }} />
      </div>
      <div className="install-meta">
        <span>{listo ? '✓ Instalación completa' : `> ${paso}…`}</span>
        <b>{pct.toFixed(listo ? 0 : 4)} %</b>
      </div>
    </div>
  )
}

/* ---------- Clima (Open-Meteo, sin clave) ---------- */
const CODIGOS = [
  [[0], 'Despejado', '🌙'], [[1, 2], 'Parcialmente nublado', '⛅'], [[3], 'Nublado', '☁️'], [[45, 48], 'Neblina', '🌫️'],
  [[51, 53, 55, 56, 57], 'Llovizna', '🌦️'], [[61, 63, 65, 66, 67, 80, 81, 82], 'Lluvia', '🌧️'], [[95, 96, 99], 'Tormenta', '⛈️'],
]
const describir = (c) => CODIGOS.find(([l]) => l.includes(c)) || [[], 'Variable', '🌤️']
export function Clima() {
  const [dato, setDato] = useState(null)
  const [estado, setEstado] = useState('cargando')
  const pedido = useRef(false)
  useEffect(() => {
    if (pedido.current) return
    pedido.current = true
    const [lat, lon] = CONFIG.coordenadas
    const [y, m, d, h] = CONFIG.inicio
    const dia = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation_probability,weather_code&timezone=${encodeURIComponent(CONFIG.zonaHoraria)}&start_date=${dia}&end_date=${dia}`
    fetch(url).then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => {
      const i = j.hourly.time.findIndex((t) => t.endsWith(`T${String(h).padStart(2, '0')}:00`))
      if (i < 0 || j.hourly.temperature_2m[i] == null) throw new Error()
      setDato({ temp: Math.round(j.hourly.temperature_2m[i]), lluvia: j.hourly.precipitation_probability?.[i] ?? null, codigo: j.hourly.weather_code?.[i] })
      setEstado('ok')
    }).catch(() => setEstado('pronto'))
  }, [])
  const [, texto, icono] = dato ? describir(dato.codigo) : [[], '', '🌙']
  const consejo = dato
    ? [dato.temp <= 15 && 'Trae un abrigo, la noche estará fresca.', dato.lluvia >= 40 && 'Podría llover: un paraguas no está de más.'].filter(Boolean).join(' ') || '¡Noche perfecta para celebrar!'
    : 'Las noches en Quito suelen ser frescas (10 a 14 °C): trae un abrigo.'
  return (
    <div className="clima" aria-live="polite">
      <span className="clima-ico" aria-hidden="true">{icono}</span>
      <div>
        <p className="clima-tit">Clima para la noche del 26</p>
        {estado === 'ok' ? (
          <p className="clima-dato"><b>{dato.temp} °C</b> · {texto}{dato.lluvia != null && ` · ${dato.lluvia} % de lluvia`}</p>
        ) : (
          <p className="clima-dato">{estado === 'cargando' ? 'Consultando el pronóstico…' : 'El pronóstico exacto aparece unos días antes.'}</p>
        )}
        <p className="clima-tip">{consejo}</p>
      </div>
    </div>
  )
}

/* ---------- Engranajes que se arman día a día ---------- */
const PIEZAS = [[36, 58, 28], [74, 40, 18], [108, 58, 24], [142, 44, 16], [176, 62, 26], [212, 44, 18], [250, 62, 28]]
const TITULO = 'INGENIERO EN SISTEMAS'
export function Engranajes({ now }) {
  const fin = fechaFiesta()
  const pct = Math.min(100, Math.max(0, ((now - INICIO_BARRA) / (fin - INICIO_BARRA)) * 100))
  const listo = pct >= 100
  const avance = (pct / 100) * PIEZAS.length
  const puestas = Math.floor(avance)
  const letras = Math.round((pct / 100) * TITULO.replace(/ /g, '').length)
  let k = 0
  return (
    <div className={listo ? 'armado listo' : 'armado'} role="group" aria-label={`Título armado al ${Math.floor(pct)} por ciento`}>
      <p className="armado-tit">{listo ? '¡Título completo!' : 'Armando el título…'}</p>
      <svg viewBox="0 0 290 100" className="armado-svg" aria-hidden="true">
        {PIEZAS.map(([x, y, r], i) => {
          const oro = i % 2 === 0
          const color = oro ? '#e0a93a' : '#3b82d6'
          if (i < puestas || listo) {
            return <g key={i} className="pieza puesta"><Gear x={x} y={y} r={r} teeth={Math.round(r / 2.4)} color={color} spin={i % 2 ? 'ccw' : 'cw'} dur={r * 0.45} /></g>
          }
          if (i === puestas) {
            const f = avance - puestas
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={r} fill="none" stroke="#5aaefc" strokeWidth="1.2" strokeDasharray="3 4" opacity=".5" />
                <g className="pieza llegando" style={{ opacity: 0.25 + f * 0.6, transform: `translate(${(1 - f) * 14}px, ${-(1 - f) * 26}px)` }}>
                  <Gear x={x} y={y} r={r} teeth={Math.round(r / 2.4)} color={color} spin="cw" dur={r * 0.9} />
                </g>
              </g>
            )
          }
          return <circle key={i} cx={x} cy={y} r={r} fill="none" stroke="#5aaefc" strokeWidth="1.2" strokeDasharray="3 4" opacity=".35" />
        })}
      </svg>
      <p className="armado-letras" aria-label={TITULO}>
        {TITULO.split('').map((ch, i) => ch === ' ' ? <span key={i} className="esp"> </span> : <span key={i} className={k++ < letras ? 'on' : ''}>{ch}</span>)}
      </p>
      <div className="armado-meta">
        <span>{listo ? 'Todas las piezas en su lugar' : `${puestas} de ${PIEZAS.length} engranajes en su lugar`}</span>
        <b>{pct.toFixed(listo ? 0 : 2)} %</b>
      </div>
    </div>
  )
}

/* ---------- Copa de brindis que se llena ---------- */
export function Brindis({ now }) {
  const fin = fechaFiesta()
  const pct = Math.min(100, Math.max(0, ((now - INICIO_BARRA) / (fin - INICIO_BARRA)) * 100))
  const llena = pct >= 100
  // Interior de la copa: de y=18 (borde) a y=92 (fondo)
  const top = 92 - (74 * pct) / 100
  const burbujas = [[38, 0], [50, 1.1], [60, 0.5], [45, 1.7], [56, 2.3], [42, 2.9]]
  return (
    <div className={llena ? 'brindis llena' : 'brindis'} role="group" aria-label={`La copa del brindis está al ${Math.floor(pct)} por ciento`}>
      <svg viewBox="0 0 100 170" className="copa" aria-hidden="true">
        <defs>
          <clipPath id="copa-int"><path d="M22 18 H78 L72 70 Q66 92 50 94 Q34 92 28 70 Z" /></clipPath>
          <linearGradient id="champ" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe7a3" /><stop offset="1" stopColor="#e0a93a" /></linearGradient>
        </defs>
        <g clipPath="url(#copa-int)">
          <rect x="0" y={top} width="100" height="100" fill="url(#champ)" />
          <path d={`M0 ${top} Q25 ${top - 3} 50 ${top} T100 ${top} V${top + 4} H0Z`} fill="#fff5d6" opacity=".7" className="espuma" />
          {pct > 3 && burbujas.map(([x, d], i) => (
            <circle key={i} cx={x} cy="90" r={1.4 + (i % 3) * 0.6} fill="#fff" opacity=".8" className="burbuja" style={{ animationDelay: `${d}s`, '--alto': `${Math.max(6, 90 - top)}px` }} />
          ))}
        </g>
        <path d="M22 18 H78 L72 70 Q66 92 50 94 Q34 92 28 70 Z" fill="rgba(219,234,254,.08)" stroke="#dbeafe" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M30 24 L27 52" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".45" />
        <path d="M50 94 V150 M32 154 Q50 146 68 154" stroke="#dbeafe" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </svg>
      <div className="brindis-txt">
        <p className="brindis-tit">{llena ? '¡Salud! La copa está llena' : 'Llenando la copa para el brindis…'}</p>
        <p className="brindis-pct"><b>{pct.toFixed(llena ? 0 : 2)} %</b></p>
        <p className="brindis-sub">{llena ? 'Hoy brindamos juntos por este título 🥂' : 'Cada día se llena un poco más. El 26 a las 7 p. m. estará lista para brindar contigo.'}</p>
      </div>
    </div>
  )
}

/* ---------- Pide tu canción (llega por WhatsApp) ---------- */
const GENEROS = ['Reguetón', 'Salsa', 'Bachata', 'Merengue', 'Rock en español', 'Electrónica', 'Cumbia', 'Pop']
export function PideCancion({ icono }) {
  const invitado = (() => { try { return (new URLSearchParams(location.search).get('para') || '').trim().slice(0, 40) } catch { return '' } })()
  const [cancion, setCancion] = useState('')
  const [artista, setArtista] = useState('')
  const [genero, setGenero] = useState('')
  const [enviado, setEnviado] = useState(false)
  const valido = cancion.trim().length > 0 || genero
  const texto = [
    `¡Hola, ${CONFIG.nombre}! 🎓${invitado ? ` Soy ${invitado}.` : ''}`,
    'Para tu fiesta de grado quiero bailar:',
    cancion.trim() && `🎵 ${cancion.trim()}${artista.trim() ? ` – ${artista.trim()}` : ''}`,
    genero && `Y que no falte: ${genero} 💃`,
  ].filter(Boolean).join('\n')
  const num = (CONFIG.whatsapp || '').replace(/\D/g, '')
  const url = `https://wa.me/${num}?text=${encodeURIComponent(texto)}`
  return (
    <form className="cancion" onSubmit={(e) => { e.preventDefault(); if (!valido) return; window.open(url, '_blank', 'noopener'); setEnviado(true) }}>
      <div className="cancion-head">
        <span className="cancion-disco" aria-hidden="true"><i /></span>
        <div>
          <p className="cancion-tit">Pide tu canción</p>
          <p className="cancion-sub">¿Qué no puede faltar en la pista? Dímelo y la pongo en la lista de la fiesta.</p>
        </div>
      </div>
      <div className="cancion-campos">
        <label><span>Canción</span><input value={cancion} onChange={(e) => setCancion(e.target.value)} placeholder="Ej.: La Bicicleta" maxLength={80} /></label>
        <label><span>Artista <em>(opcional)</em></span><input value={artista} onChange={(e) => setArtista(e.target.value)} placeholder="Ej.: Carlos Vives y Shakira" maxLength={80} /></label>
      </div>
      <p className="cancion-gen-tit">O elige un ritmo que no puede faltar</p>
      <div className="cancion-gen" role="group" aria-label="Ritmos">
        {GENEROS.map((g) => (
          <button type="button" key={g} className={genero === g ? 'chip on' : 'chip'} aria-pressed={genero === g} onClick={() => setGenero(genero === g ? '' : g)}>{g}</button>
        ))}
      </div>
      <button className="btn primary cancion-btn" type="submit" disabled={!valido}>{icono} Enviar mi canción</button>
      {enviado && <p className="cancion-ok">¡Gracias! Ya está en camino 🎶</p>}
    </form>
  )
}
