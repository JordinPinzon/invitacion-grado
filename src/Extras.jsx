import { useEffect, useRef, useState } from 'react'
import { CONFIG, fechaFiesta } from './config.js'
import { reducedMotion } from './hooks.js'
import { Gear } from './Tarjeta.jsx'

const INICIO_BARRA = new Date(2026, 11, 1, 0, 0)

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

/* ---------- Clima (Open-Meteo, sin clave) ---------- */
const CODIGOS = [
  [[0], 'Despejado', 'luna'], [[1, 2], 'Parcialmente nublado', 'luna-nube'], [[3], 'Nublado', 'nube'], [[45, 48], 'Neblina', 'nube'],
  [[51, 53, 55, 56, 57], 'Llovizna', 'lluvia'], [[61, 63, 65, 66, 67, 80, 81, 82], 'Lluvia', 'lluvia'], [[95, 96, 99], 'Tormenta', 'tormenta'],
]
const describir = (c) => CODIGOS.find(([l]) => l.includes(c)) || [[], 'Variable', 'luna-nube']
function IconoClima({ tipo }) {
  const luna = <path d="M30 6a12 12 0 1 0 12 15A10 10 0 0 1 30 6z" fill="#ffd27a" />
  const nube = (x = 0, y = 0) => <path transform={`translate(${x} ${y})`} d="M14 40h22a8 8 0 0 0 0-16 11 11 0 0 0-21-2A7 7 0 0 0 14 40z" fill="#9fd4ff" stroke="#5aaefc" strokeWidth="1.5" />
  return (
    <svg viewBox="0 0 52 52" width="44" height="44">
      {(tipo === 'luna' || tipo === 'luna-nube') && luna}
      {tipo !== 'luna' && nube(tipo === 'luna-nube' ? 2 : 0, tipo === 'luna-nube' ? 4 : 0)}
      {tipo === 'lluvia' && <path d="M18 44l-2 5M26 44l-2 5M34 44l-2 5" stroke="#5aaefc" strokeWidth="2.2" strokeLinecap="round" />}
      {tipo === 'tormenta' && <path d="M27 41l-5 7h5l-3 6" fill="none" stroke="#ffd27a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  )
}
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
  const [, texto, icono] = dato ? describir(dato.codigo) : [[], '', 'luna-nube']
  const consejo = dato
    ? [dato.temp <= 15 && 'Trae un abrigo, la noche estará fresca.', dato.lluvia >= 40 && 'Podría llover: un paraguas no está de más.'].filter(Boolean).join(' ') || '¡Noche perfecta para celebrar!'
    : 'Las noches en Quito suelen ser frescas (10 a 14 °C): trae un abrigo.'
  return (
    <div className="clima" aria-live="polite">
      <span className="clima-ico" aria-hidden="true"><IconoClima tipo={icono} /></span>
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
