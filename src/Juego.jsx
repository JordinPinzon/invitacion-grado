import { useEffect, useRef, useState } from 'react'
import { lanzarConfeti } from './Extras.jsx'

/* Íconos de las cartas (SVG propios, colores de la invitación) */
const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }
const CARTAS = [
  ['birrete', 'Birrete', <g key="b"><path d="M4 18l20-9 20 9-20 9z" fill="#1b56a6" stroke="#5aaefc" strokeWidth="2" /><path d="M13 22v8c0 3 22 3 22 0v-8" {...S} stroke="#5aaefc" /><path d="M24 18l12 4v10" {...S} stroke="#ffd27a" /><rect x="34" y="31" width="4" height="6" fill="#ffd27a" /></g>],
  ['diploma', 'Diploma', <g key="d"><rect x="8" y="14" width="32" height="18" rx="3" fill="#eef3fa" /><path d="M22 14v18" stroke="#e04848" strokeWidth="3" /><circle cx="22" cy="35" r="5" fill="#e0a93a" /><path d="M19 39l-2 5 5-2 5 2-2-5" fill="#e0a93a" /></g>],
  ['laptop', 'Laptop', <g key="l"><rect x="10" y="12" width="28" height="18" rx="2" {...S} stroke="#5aaefc" /><path d="M6 34h36l-3 4H9z" fill="#5aaefc" /><path d="M18 19l-3 3 3 3M30 19l3 3-3 3" {...S} stroke="#ffd27a" strokeWidth="2" /></g>],
  ['engranaje', 'Engranaje', <g key="e"><path d="M24 8l3 4 5-1 1 5 5 2-2 5 3 4-4 3 1 5-5 1-2 5-5-2-4 3-3-4-5 1-1-5-5-2 2-5-3-4 4-3-1-5 5-1 2-5 5 2z" fill="#e0a93a" transform="translate(0 0) scale(1)" /><circle cx="24" cy="24" r="6" fill="#0a1a33" /></g>],
  ['cafe', 'Café', <g key="c"><path d="M10 20h22v8a10 10 0 0 1-10 10h-2a10 10 0 0 1-10-10z" fill="#9fd4ff" /><path d="M32 22h3a4 4 0 0 1 0 8h-3" {...S} stroke="#9fd4ff" /><path d="M16 8c-2 3 2 4 0 7M22 8c-2 3 2 4 0 7M28 8c-2 3 2 4 0 7" {...S} stroke="#ffd27a" strokeWidth="2" /></g>],
  ['codigo', 'Código', <g key="k"><path d="M16 14l-9 10 9 10M32 14l9 10-9 10" {...S} stroke="#5aaefc" strokeWidth="3" /><path d="M27 10l-6 28" {...S} stroke="#ffd27a" strokeWidth="3" /></g>],
  ['libro', 'Libro', <g key="li"><path d="M8 12h12a4 4 0 0 1 4 4v22a3 3 0 0 0-3-3H8zM40 12H28a4 4 0 0 0-4 4v22a3 3 0 0 1 3-3h13z" fill="#1b56a6" stroke="#5aaefc" strokeWidth="2" /><path d="M12 18h7M12 23h7M29 18h7M29 23h7" stroke="#9fd4ff" strokeWidth="1.6" /></g>],
  ['trofeo', 'Trofeo', <g key="t"><path d="M15 8h18v10a9 9 0 0 1-18 0z" fill="#ffd27a" /><path d="M15 11H9a6 6 0 0 0 6 8M33 11h6a6 6 0 0 1-6 8" {...S} stroke="#e0a93a" /><path d="M24 27v6" stroke="#e0a93a" strokeWidth="3" /><rect x="16" y="33" width="16" height="6" rx="1" fill="#e0a93a" /></g>],
]

const barajar = () => {
  const m = CARTAS.flatMap(([id], i) => [{ id, i, k: id + 'a' }, { id, i, k: id + 'b' }])
  for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [m[i], m[j]] = [m[j], m[i]] }
  return m
}
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function MemoriaIngeniero({ onFin }) {
  const [mazo, setMazo] = useState(barajar)
  const [abiertas, setAbiertas] = useState([])
  const [hechas, setHechas] = useState([])
  const [jugadas, setJugadas] = useState(0)
  const [seg, setSeg] = useState(0)
  const [corriendo, setCorriendo] = useState(false)
  const [record, setRecord] = useState(() => { try { return +localStorage.getItem('record-memoria') || 0 } catch { return 0 } })
  const [nuevo, setNuevo] = useState(false)
  const bloqueo = useRef(false)
  const gano = hechas.length === CARTAS.length

  useEffect(() => {
    if (!corriendo) return
    const t = setInterval(() => setSeg((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [corriendo])

  useEffect(() => {
    if (!gano) return
    setCorriendo(false)
    lanzarConfeti()
    onFin?.(seg)
    if (!record || seg < record) { setRecord(seg); setNuevo(true); try { localStorage.setItem('record-memoria', String(seg)) } catch { /* */ } }
  }, [gano]) // eslint-disable-line react-hooks/exhaustive-deps

  const tocar = (n) => {
    if (bloqueo.current || abiertas.includes(n) || hechas.includes(mazo[n].id)) return
    if (!corriendo && !gano) setCorriendo(true)
    const nuevas = [...abiertas, n]
    setAbiertas(nuevas)
    if (nuevas.length === 2) {
      setJugadas((j) => j + 1)
      const [a, b] = nuevas
      if (mazo[a].id === mazo[b].id) {
        setHechas((h) => [...h, mazo[a].id]); setAbiertas([])
      } else {
        bloqueo.current = true
        setTimeout(() => { setAbiertas([]); bloqueo.current = false }, 850)
      }
    }
  }
  const reiniciar = () => {
    setAbiertas([]); setHechas([]); setJugadas(0); setSeg(0); setCorriendo(false); setNuevo(false)
    setTimeout(() => setMazo(barajar()), 250)
  }

  return (
    <section className="memoria" aria-label="Juego de memoria de ingeniero">
      <div className="mem-head">
        <div>
          <p className="mem-tit">Memoria de ingeniero</p>
          <p className="mem-sub">Mientras llega el 26: encuentra las 8 parejas en el menor tiempo posible.</p>
        </div>
        <div className="mem-marcador">
          <span><small>Tiempo</small><b>{fmt(seg)}</b></span>
          <span><small>Jugadas</small><b>{jugadas}</b></span>
          <span><small>Récord</small><b>{record ? fmt(record) : '—'}</b></span>
        </div>
      </div>
      <div className="mem-grid">
        {mazo.map((c, n) => {
          const visible = abiertas.includes(n) || hechas.includes(c.id)
          const [, nombre, icono] = CARTAS[c.i]
          return (
            <button key={c.k} type="button" className={`mem-carta${visible ? ' vuelta' : ''}${hechas.includes(c.id) ? ' hecha' : ''}`}
              onClick={() => tocar(n)} aria-label={visible ? nombre : 'Carta boca abajo'} disabled={hechas.includes(c.id)}>
              <span className="mem-cara mem-dorso" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M8 18l16-7 16 7-16 7z" fill="none" stroke="#5aaefc" strokeWidth="2" /><path d="M24 18l9 3v8" fill="none" stroke="#e0a93a" strokeWidth="2" strokeLinecap="round" /></svg></span>
              <span className="mem-cara mem-frente" aria-hidden="true"><svg viewBox="0 0 48 48">{icono}</svg><small>{nombre}</small></span>
            </button>
          )
        })}
      </div>
      {gano ? (
        <div className="mem-fin" role="status">
          <p><b>{nuevo ? '¡Nuevo récord!' : '¡Lo lograste!'}</b> {fmt(seg)} en {jugadas} jugadas. {jugadas <= 12 ? 'Memoria de ingeniero senior 🎓' : jugadas <= 18 ? 'Nada mal, ingeniero.' : 'Te falta un café ☕'}</p>
          <button className="btn primary" type="button" onClick={reiniciar}>Jugar otra vez</button>
        </div>
      ) : (
        <p className="mem-ayuda">Toca dos cartas para voltearlas. {jugadas > 0 && <button type="button" className="mem-link" onClick={reiniciar}>Reiniciar</button>}</p>
      )}
    </section>
  )
}
