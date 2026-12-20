import { useEffect, useRef, useState } from 'react'
import { CONFIG } from './config.js'

const INVITADO = (() => { try { return (new URLSearchParams(location.search).get('para') || '').trim().slice(0, 30) } catch { return '' } })()
const MENOR = { memoria: true, birretes: false, bugs: false }
const leerLocal = (j) => { try { return JSON.parse(localStorage.getItem('ranking-' + j)) || [] } catch { return [] } }
const ordenar = (j, l) => l.sort((a, b) => (MENOR[j] ? a.puntaje - b.puntaje : b.puntaje - a.puntaje)).slice(0, 10)

async function pedirTop(juego) {
  if (!CONFIG.rankingUrl) return leerLocal(juego)
  const r = await fetch(`${CONFIG.rankingUrl}?juego=${juego}`)
  const j = await r.json()
  return j.top || []
}
async function enviar(juego, nombre, puntaje) {
  if (!CONFIG.rankingUrl) {
    const l = leerLocal(juego)
    const i = l.findIndex((x) => x.nombre.toLowerCase() === nombre.toLowerCase())
    if (i < 0) l.push({ nombre, puntaje })
    else if (MENOR[juego] ? puntaje < l[i].puntaje : puntaje > l[i].puntaje) l[i].puntaje = puntaje
    const top = ordenar(juego, l)
    try { localStorage.setItem('ranking-' + juego, JSON.stringify(top)) } catch { /* */ }
    return top
  }
  const r = await fetch(CONFIG.rankingUrl, { method: 'POST', body: JSON.stringify({ juego, nombre, puntaje }) })
  const j = await r.json()
  if (!j.ok) throw new Error()
  return j.top || []
}

/* resultado = { puntaje, n } : n cambia en cada partida terminada */
export function Ranking({ juego, resultado, formato = (p) => p, unidad = 'pts' }) {
  const [top, setTop] = useState(null)
  const [error, setError] = useState(false)
  const [nombre, setNombre] = useState(() => { try { return INVITADO || localStorage.getItem('nombre-ranking') || '' } catch { return INVITADO } })
  const [pendiente, setPendiente] = useState(null)
  const [estado, setEstado] = useState('')
  const ultimo = useRef(0)

  useEffect(() => {
    let vivo = true
    pedirTop(juego).then((t) => vivo && setTop(t)).catch(() => vivo && setError(true))
    return () => { vivo = false }
  }, [juego])

  const guardar = (nom, puntaje) => {
    setEstado('guardando')
    enviar(juego, nom, puntaje).then((t) => { setTop(t); setEstado('ok'); setPendiente(null) }).catch(() => setEstado('error'))
  }

  useEffect(() => {
    if (!resultado || resultado.n === ultimo.current) return
    ultimo.current = resultado.n
    if (!MENOR[juego] && resultado.puntaje <= 0) return
    if (nombre.trim()) guardar(nombre.trim(), resultado.puntaje)
    else setPendiente(resultado.puntaje)
  }, [resultado]) // eslint-disable-line react-hooks/exhaustive-deps

  const yo = nombre.trim().toLowerCase()
  const medallas = ['oro', 'plata', 'bronce']
  return (
    <aside className="ranking" aria-label="Ranking de invitados">
      <div className="ranking-head">
        <p className="ranking-tit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="#ffd27a" /><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" fill="none" stroke="#e0a93a" strokeWidth="1.6" /><path d="M12 14v3" stroke="#e0a93a" strokeWidth="2" /><rect x="8" y="17" width="8" height="3" rx=".5" fill="#e0a93a" /></svg>Ranking de invitados</p>
        {estado === 'guardando' && <span className="ranking-est">Guardando…</span>}
        {estado === 'ok' && <span className="ranking-est ok">¡Puntaje guardado!</span>}
        {estado === 'error' && <span className="ranking-est err">No se pudo guardar. Intenta de nuevo.</span>}
      </div>
      {pendiente != null && (
        <form className="ranking-nombre" onSubmit={(e) => { e.preventDefault(); const n = nombre.trim(); if (!n) return; try { localStorage.setItem('nombre-ranking', n) } catch { /* */ } guardar(n, pendiente) }}>
          <label htmlFor={`nom-${juego}`}>¿Con qué nombre te anotamos?</label>
          <div><input id={`nom-${juego}`} value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={30} placeholder="Tu nombre" /><button className="btn primary" type="submit">Guardar</button></div>
        </form>
      )}
      {error ? <p className="ranking-vacio">No se pudo cargar el ranking.</p>
        : top == null ? <p className="ranking-vacio">Cargando…</p>
        : top.length === 0 ? <p className="ranking-vacio">Nadie ha jugado todavía. ¡Sé el primero en el ranking!</p>
        : (
          <ol className="ranking-lista">
            {top.map((f, i) => (
              <li key={f.nombre + i} className={f.nombre.trim().toLowerCase() === yo ? 'yo' : ''}>
                <span className={`pos ${medallas[i] || ''}`}>{i + 1}</span>
                <span className="nom">{f.nombre}{f.nombre.trim().toLowerCase() === yo && <em> (tú)</em>}</span>
                <b>{formato(f.puntaje)} <small>{unidad}</small></b>
              </li>
            ))}
          </ol>
        )}
    </aside>
  )
}
