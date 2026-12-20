import { useEffect, useRef, useState } from 'react'
import { CONFIG, fechaFiesta } from './config.js'
import { reducedMotion } from './hooks.js'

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
