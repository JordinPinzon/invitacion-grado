import { useEffect, useRef, useState } from 'react'
import { lanzarConfeti } from './Extras.jsx'
import { MemoriaIngeniero } from './Juego.jsx'
import { Ranking } from './Ranking.jsx'

const leer = (k) => { try { return +localStorage.getItem(k) || 0 } catch { return 0 } }
const guardar = (k, v) => { try { localStorage.setItem(k, String(v)) } catch { /* */ } }
const DURACION = 30

/* ---------- Atrapa los birretes ---------- */
const W = 360, H = 420
function dibujarBirrete(ctx, x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
  ctx.fillStyle = '#1b56a6'
  ctx.beginPath(); ctx.moveTo(-18, -2); ctx.lineTo(0, -11); ctx.lineTo(18, -2); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill()
  ctx.fillStyle = '#123f80'
  ctx.beginPath(); ctx.moveTo(-10, 3); ctx.lineTo(-10, 11); ctx.quadraticCurveTo(0, 16, 10, 11); ctx.lineTo(10, 3); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill()
  ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 1.6
  ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(13, 2); ctx.lineTo(13, 12); ctx.stroke()
  ctx.fillStyle = '#ffd27a'; ctx.fillRect(11.5, 11, 3, 5)
  ctx.restore()
}
function dibujarDiploma(ctx, x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
  ctx.fillStyle = '#eef3fa'; ctx.fillRect(-16, -6, 32, 12)
  ctx.fillStyle = '#d6e1ef'; ctx.beginPath(); ctx.ellipse(-16, 0, 3, 6, 0, 0, 7); ctx.ellipse(16, 0, 3, 6, 0, 0, 7); ctx.fill()
  ctx.fillStyle = '#e04848'; ctx.fillRect(-2, -6, 4, 12)
  ctx.fillStyle = '#e0a93a'; ctx.beginPath(); ctx.arc(0, 8, 4, 0, 7); ctx.fill()
  ctx.restore()
}
function dibujarBug(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
  ctx.strokeStyle = '#7cf29a'; ctx.lineWidth = 1.6
  for (const k of [-1, 1]) for (const dy of [-5, 0, 5]) {
    ctx.beginPath(); ctx.moveTo(k * 6, dy); ctx.lineTo(k * 13, dy + Math.sin(t / 80 + dy) * 3); ctx.stroke()
  }
  ctx.fillStyle = '#2fb36a'; ctx.beginPath(); ctx.ellipse(0, 1, 8, 10, 0, 0, 7); ctx.fill()
  ctx.fillStyle = '#1d7a47'; ctx.beginPath(); ctx.arc(0, -9, 5, 0, 7); ctx.fill()
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-2, -10, 1.5, 0, 7); ctx.arc(2, -10, 1.5, 0, 7); ctx.fill()
  ctx.restore()
}

function MiniBirrete() {
  return <svg className="mini" viewBox="0 0 40 32" aria-hidden="true"><path d="M2 12 20 4l18 8-18 8z" fill="#1b56a6" /><path d="M10 16v8c5 4 15 4 20 0v-8l-10 4z" fill="#123f80" /><path d="M20 12l13 4v10" fill="none" stroke="#ffd27a" strokeWidth="1.8" /><rect x="31.5" y="25" width="3" height="5" fill="#ffd27a" /></svg>
}
function MiniDiploma() {
  return <svg className="mini" viewBox="0 0 40 32" aria-hidden="true"><rect x="5" y="9" width="30" height="12" rx="2" fill="#eef3fa" /><ellipse cx="5" cy="15" rx="3" ry="6" fill="#d6e1ef" /><ellipse cx="35" cy="15" rx="3" ry="6" fill="#d6e1ef" /><rect x="18" y="9" width="4" height="12" fill="#e04848" /><circle cx="20" cy="24" r="4" fill="#e0a93a" /></svg>
}
function Marcador({ items }) {
  return <div className="mem-marcador">{items.map(([l, v]) => <span key={l}><small>{l}</small><b>{v}</b></span>)}</div>
}

function AtrapaBirretes({ onFin }) {
  const ref = useRef(null)
  const [fase, setFase] = useState('inicio')
  const [puntos, setPuntos] = useState(0)
  const [tiempo, setTiempo] = useState(DURACION)
  const [record, setRecord] = useState(() => leer('record-birretes'))
  const [nuevo, setNuevo] = useState(false)

  useEffect(() => {
    if (fase !== 'jugando') return
    const c = ref.current, ctx = c.getContext('2d')
    const dpr = Math.min(2, devicePixelRatio || 1)
    c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const g = { x: W / 2, obj: W / 2, items: [], pops: [], pts: 0, t0: performance.now(), prox: 0, k: {} }
    let raf, ultimo = performance.now()
    const mover = (e) => { const r = c.getBoundingClientRect(); g.obj = Math.max(30, Math.min(W - 30, ((e.clientX - r.left) / r.width) * W)) }
    const kd = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { g.k[e.key] = true; e.preventDefault() } }
    const ku = (e) => { g.k[e.key] = false }
    c.addEventListener('pointermove', mover); c.addEventListener('pointerdown', mover)
    addEventListener('keydown', kd); addEventListener('keyup', ku)
    const paso = (now) => {
      const dt = Math.min(40, now - ultimo) / 16.67; ultimo = now
      const trans = (now - g.t0) / 1000, resta = Math.max(0, DURACION - trans)
      setTiempo(Math.ceil(resta))
      if (g.k.ArrowLeft) g.obj = Math.max(30, g.obj - 7 * dt)
      if (g.k.ArrowRight) g.obj = Math.min(W - 30, g.obj + 7 * dt)
      g.x += (g.obj - g.x) * Math.min(1, 0.35 * dt)
      const dif = 1 + trans / 20
      g.prox -= dt
      if (g.prox <= 0) {
        const r = Math.random()
        g.items.push({ tipo: r < 0.62 ? 'birrete' : r < 0.8 ? 'diploma' : 'bug', x: 20 + Math.random() * (W - 40), y: -20, v: (1.6 + Math.random() * 1.4) * dif, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.08 })
        g.prox = (34 - Math.min(18, trans * 0.6)) * (0.6 + Math.random() * 0.6)
      }
      ctx.clearRect(0, 0, W, H)
      ctx.strokeStyle = 'rgba(90,174,252,.08)'; ctx.lineWidth = 1
      for (let x = 0; x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke() }
      for (let y = 0; y < H; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }
      const by = H - 34
      for (let i = g.items.length - 1; i >= 0; i--) {
        const it = g.items[i]
        it.y += it.v * dt; it.rot += it.vr * dt
        if (it.tipo === 'birrete') dibujarBirrete(ctx, it.x, it.y, 1.1, it.rot * 0.3)
        else if (it.tipo === 'diploma') dibujarDiploma(ctx, it.x, it.y, 1, it.rot)
        else dibujarBug(ctx, it.x, it.y, 1, now)
        if (it.y > by - 14 && it.y < by + 8 && Math.abs(it.x - g.x) < 40) {
          const val = it.tipo === 'birrete' ? 1 : it.tipo === 'diploma' ? 3 : -3
          g.pts = Math.max(0, g.pts + val); setPuntos(g.pts)
          g.pops.push({ x: it.x, y: by - 24, txt: val > 0 ? `+${val}` : `${val}`, color: val > 0 ? '#ffd27a' : '#ff7a7a', vida: 1 })
          g.items.splice(i, 1)
        } else if (it.y > H + 30) g.items.splice(i, 1)
      }
      const grad = ctx.createLinearGradient(g.x - 40, 0, g.x + 40, 0)
      grad.addColorStop(0, '#a8741c'); grad.addColorStop(0.5, '#ffd27a'); grad.addColorStop(1, '#a8741c')
      ctx.fillStyle = grad
      ctx.beginPath(); ctx.moveTo(g.x - 42, by - 6); ctx.lineTo(g.x + 42, by - 6); ctx.lineTo(g.x + 32, by + 10); ctx.lineTo(g.x - 32, by + 10); ctx.closePath(); ctx.fill()
      ctx.fillStyle = '#0a1a33'; ctx.font = '700 9px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('ING. EN SISTEMAS', g.x, by + 5)
      for (let i = g.pops.length - 1; i >= 0; i--) {
        const p = g.pops[i]; p.y -= 1 * dt; p.vida -= 0.025 * dt
        if (p.vida <= 0) { g.pops.splice(i, 1); continue }
        ctx.globalAlpha = p.vida; ctx.fillStyle = p.color; ctx.font = '800 18px "Roboto Slab", serif'; ctx.fillText(p.txt, p.x, p.y); ctx.globalAlpha = 1
      }
      if (resta <= 0) {
        setFase('fin'); setPuntos(g.pts); onFin?.(g.pts)
        if (g.pts > leer('record-birretes')) { guardar('record-birretes', g.pts); setRecord(g.pts); setNuevo(true); setTimeout(() => lanzarConfeti(), 200) }
        return
      }
      raf = requestAnimationFrame(paso)
    }
    raf = requestAnimationFrame(paso)
    return () => { cancelAnimationFrame(raf); c.removeEventListener('pointermove', mover); c.removeEventListener('pointerdown', mover); removeEventListener('keydown', kd); removeEventListener('keyup', ku) }
  }, [fase])

  const jugar = () => { setPuntos(0); setTiempo(DURACION); setNuevo(false); setFase('jugando') }
  return (
    <section className="memoria" aria-label="Juego: atrapa los birretes">
      <div className="mem-head">
        <div>
          <p className="mem-tit">Atrapa los birretes</p>
          <p className="mem-sub">Mueve la bandeja dorada y atrapa todo lo que puedas en {DURACION} segundos. ¡Cuidado con los bugs!</p>
        </div>
        <Marcador items={[['Puntos', puntos], ['Tiempo', tiempo], ['Récord', record]]} />
      </div>
      <div className="juego-area">
        <canvas ref={ref} width={W} height={H} className="juego-canvas" aria-label="Área de juego. Mueve la bandeja con el dedo, el mouse o las flechas." />
        {fase !== 'jugando' && (
          <div className="juego-capa">
            {fase === 'inicio' ? (
              <>
                <ul className="juego-reglas">
                  <li><MiniBirrete /> Birrete <b>+1</b></li>
                  <li><MiniDiploma /> Diploma <b>+3</b></li>
                  <li><span className="mini"><BugSvg /></span> Bug <b className="neg">−3</b></li>
                </ul>
                <p className="juego-ayuda">Usa el dedo, el mouse o las flechas del teclado.</p>
              </>
            ) : (
              <>
                <p className="juego-fin">{nuevo ? '¡Nuevo récord!' : '¡Se acabó el tiempo!'}</p>
                <p className="juego-pts"><b>{puntos}</b> puntos</p>
                <p className="juego-ayuda">{puntos >= 40 ? 'Nivel: Ingeniero senior' : puntos >= 20 ? 'Nivel: Ingeniero en práctica' : 'Nivel: Primer semestre. ¡Inténtalo otra vez!'}</p>
              </>
            )}
            <button className="btn primary" type="button" onClick={jugar}>{fase === 'inicio' ? 'Jugar' : 'Jugar otra vez'}</button>
          </div>
        )}
      </div>
    </section>
  )
}

/* ---------- Caza los bugs ---------- */
function BugSvg({ oro }) {
  return (
    <svg viewBox="-16 -16 32 32" aria-hidden="true">
      <g stroke={oro ? '#ffd27a' : '#7cf29a'} strokeWidth="1.8" strokeLinecap="round" className="patas">
        <path d="M-6-5l-8-3M-6 0h-9M-6 5l-8 4M6-5l8-3M6 0h9M6 5l8 4" />
      </g>
      <ellipse cx="0" cy="2" rx="8" ry="10" fill={oro ? '#e0a93a' : '#2fb36a'} />
      <path d="M0-7V12" stroke={oro ? '#a8741c' : '#1d7a47'} strokeWidth="1.4" />
      <circle cx="0" cy="-9" r="5" fill={oro ? '#a8741c' : '#1d7a47'} />
      <circle cx="-2" cy="-10" r="1.5" fill="#fff" /><circle cx="2" cy="-10" r="1.5" fill="#fff" />
    </svg>
  )
}
let idBug = 0
function CazaBugs({ onFin }) {
  const [fase, setFase] = useState('inicio')
  const [bugs, setBugs] = useState([])
  const [puntos, setPuntos] = useState(0)
  const [escapados, setEscapados] = useState(0)
  const [tiempo, setTiempo] = useState(DURACION)
  const [pops, setPops] = useState([])
  const [record, setRecord] = useState(() => leer('record-bugs'))
  const [nuevo, setNuevo] = useState(false)
  const pts = useRef(0)

  useEffect(() => {
    if (fase !== 'jugando') return
    const t0 = Date.now()
    let timer
    const tick = setInterval(() => {
      const trans = (Date.now() - t0) / 1000, resta = Math.max(0, DURACION - trans)
      setTiempo(Math.ceil(resta))
      const ahora = Date.now()
      setBugs((bs) => {
        const vivos = bs.filter((b) => b.muere > ahora)
        const perdidos = bs.length - vivos.length
        if (perdidos) setEscapados((e) => e + bs.filter((b) => b.muere <= ahora && !b.oro).length)
        return vivos
      })
      if (resta <= 0) {
        clearInterval(tick); clearTimeout(timer); setBugs([]); setFase('fin'); onFin?.(pts.current)
        if (pts.current > leer('record-bugs')) { guardar('record-bugs', pts.current); setRecord(pts.current); setNuevo(true); setTimeout(() => lanzarConfeti(), 200) }
      }
    }, 100)
    const nacer = () => {
      const trans = (Date.now() - t0) / 1000
      const vida = Math.max(650, 1500 - trans * 30)
      const oro = Math.random() < 0.12
      setBugs((bs) => [...bs, { id: ++idBug, x: 6 + Math.random() * 82, y: 8 + Math.random() * 78, rot: Math.random() * 360, oro, muere: Date.now() + vida }])
      timer = setTimeout(nacer, Math.max(320, 800 - trans * 16) * (0.7 + Math.random() * 0.6))
    }
    timer = setTimeout(nacer, 300)
    return () => { clearInterval(tick); clearTimeout(timer) }
  }, [fase])

  const aplastar = (b) => {
    const v = b.oro ? 3 : 1
    pts.current += v; setPuntos(pts.current)
    setBugs((bs) => bs.filter((x) => x.id !== b.id))
    const p = { id: b.id, x: b.x, y: b.y, txt: b.oro ? '+3 ¡Feature!' : '+1 Fixed' }
    setPops((ps) => [...ps, p])
    setTimeout(() => setPops((ps) => ps.filter((x) => x.id !== p.id)), 700)
  }
  const jugar = () => { pts.current = 0; setPuntos(0); setEscapados(0); setTiempo(DURACION); setNuevo(false); setBugs([]); setFase('jugando') }

  return (
    <section className="memoria" aria-label="Juego: caza los bugs">
      <div className="mem-head">
        <div>
          <p className="mem-tit">Caza los bugs</p>
          <p className="mem-sub">Los bugs se escapan rápido: tócalos antes de que lleguen a producción. Los dorados valen triple.</p>
        </div>
        <Marcador items={[['Arreglados', puntos], ['Tiempo', tiempo], ['Récord', record]]} />
      </div>
      <div className="bugs-area">
        {bugs.map((b) => (
          <button key={b.id} type="button" className={b.oro ? 'bug oro' : 'bug'} style={{ left: `${b.x}%`, top: `${b.y}%`, '--r': `${b.rot}deg` }} onPointerDown={() => aplastar(b)} aria-label="Bug">
            <BugSvg oro={b.oro} />
          </button>
        ))}
        {pops.map((p) => <span key={p.id} className="bug-pop" style={{ left: `${p.x}%`, top: `${p.y}%` }}>{p.txt}</span>)}
        {fase !== 'jugando' && (
          <div className="juego-capa">
            {fase === 'inicio' ? (
              <>
                <p className="juego-fin">¿Listo para depurar?</p>
                <p className="juego-ayuda">Toca cada bug que aparezca. Tienes {DURACION} segundos.</p>
              </>
            ) : (
              <>
                <p className="juego-fin">{nuevo ? '¡Nuevo récord!' : 'Fin del sprint'}</p>
                <p className="juego-pts"><b>{puntos}</b> bugs arreglados</p>
                <p className="juego-ayuda">{escapados === 0 ? 'Cero bugs en producción. ¡Impecable!' : `${escapados} se fueron a producción… ${puntos >= 30 ? 'pero igual eres senior.' : '¡a por la revancha!'}`}</p>
              </>
            )}
            <button className="btn primary" type="button" onClick={jugar}>{fase === 'inicio' ? 'Empezar' : 'Jugar otra vez'}</button>
          </div>
        )}
      </div>
    </section>
  )
}

/* ---------- Pestaña de juegos ---------- */
const L = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }
const LISTA = [
  ['memoria', 'Memoria de ingeniero', <svg key="m" viewBox="0 0 24 24" {...L}><rect x="3" y="5" width="8" height="11" rx="1.5" transform="rotate(-8 7 10.5)" /><rect x="12" y="6" width="8" height="11" rx="1.5" transform="rotate(8 16 11.5)" /><path d="M14.5 10.5l1.5 1.5 2.5-3" /></svg>, 'Encuentra las 8 parejas'],
  ['birretes', 'Atrapa los birretes', <svg key="b" viewBox="0 0 24 24" {...L}><path d="M12 5 22 9.5 12 14 2 9.5Z" /><path d="M6 11.5v4c3 2.3 9 2.3 12 0v-4M19 10.5v5" /></svg>, '30 segundos de reflejos'],
  ['bugs', 'Caza los bugs', <svg key="g" viewBox="0 0 24 24" {...L}><ellipse cx="12" cy="13.5" rx="4.5" ry="5.5" /><path d="M12 8v11M9.5 6.5 8 4.5M14.5 6.5 16 4.5M7.5 11H4M7.5 15H4.5M16.5 11H20M16.5 15h3" /><circle cx="12" cy="7.5" r="2.2" /></svg>, 'Depura antes que escapen'],
]
const fmtSeg = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
export function Juegos() {
  const [juego, setJuego] = useState('memoria')
  const [resultado, setResultado] = useState(null)
  const fin = (puntaje) => setResultado((r) => ({ puntaje, n: (r?.n || 0) + 1 }))
  return (
    <section id="juegos" className="section">
      <div className="wrap">
        <p className="eyebrow">Juegos</p>
        <h2>Mientras llega <span className="hl">el gran día.</span></h2>
        <p className="lead">Elige un juego, pon a prueba tu récord y reta a los demás invitados.</p>
        <div className="juegos-tabs" role="tablist" aria-label="Elige un juego">
          {LISTA.map(([id, nombre, ico, sub]) => (
            <button key={id} role="tab" aria-selected={juego === id} className={juego === id ? 'jtab on' : 'jtab'} onClick={() => { setJuego(id); setResultado(null) }}>
              <span className="jtab-ico" aria-hidden="true">{ico}</span>
              <span><b>{nombre}</b><small>{sub}</small></span>
            </button>
          ))}
        </div>
        <div className="juegos-zona" key={juego}>
          {juego === 'memoria' && <MemoriaIngeniero onFin={fin} />}
          {juego === 'birretes' && <AtrapaBirretes onFin={fin} />}
          {juego === 'bugs' && <CazaBugs onFin={fin} />}
          <Ranking juego={juego} resultado={resultado} formato={juego === 'memoria' ? fmtSeg : (p) => p} unidad={juego === 'memoria' ? 'min' : juego === 'bugs' ? 'bugs' : 'pts'} />
        </div>
      </div>
    </section>
  )
}
