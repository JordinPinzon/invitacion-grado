import { useEffect, useMemo, useState } from 'react'
import { CONFIG } from './config.js'
import { LogoMark, Icon } from './Art.jsx'
import { Invitation, AnimName } from './App.jsx'

// ---------- datos (se guardan en este navegador) ----------
const KEY = 'invitados'
const GRUPOS = ['Familia', 'Amigos', 'Universidad', 'Trabajo']
const nuevoId = () => Math.random().toString(36).slice(2, 10)

function leer() {
  try {
    const l = JSON.parse(localStorage.getItem(KEY) || '[]')
    return l.map((x) => ({ id: x.id || nuevoId(), nombre: x.nombre, grupo: GRUPOS.includes(x.grupo) ? x.grupo : 'Familia', creada: x.creada || new Date().toISOString(), enviada: !!x.enviada, personas: Math.max(1, x.personas | 0 || 1) }))
  } catch { return [] }
}
function guardar(l) { try { localStorage.setItem(KEY, JSON.stringify(l)) } catch { /* sin almacenamiento */ } }

export const enlacePara = (nombre, n = 1, g = '') => CONFIG.urlSitio + '?para=' + encodeURIComponent(nombre.trim()) + (n > 1 ? '&n=' + n : '') + (g ? '&g=' + encodeURIComponent(g) : '')
export const mensajePara = (nombre, n = 1, g = '') =>
  `¡Hola ${nombre.trim()}! Te invito a celebrar mi grado como ${CONFIG.titulo} el ${CONFIG.fechaTexto.toLowerCase()} a las ${(CONFIG.hora || 'hora por confirmar').replace(/\.$/, '')}.${n > 1 ? ` La invitación es para ${n} personas.` : ''} Aquí está tu invitación: ${enlacePara(nombre, n, g)}`
const waPara = (inv) => `https://wa.me/?text=${encodeURIComponent(mensajePara(inv.nombre, inv.personas, inv.grupo))}`
const fechaCorta = (iso) => new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'short' })

function CopyBtn({ text, label, className = 'btn ghost', onDone }) {
  const [ok, setOk] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setOk(true); onDone?.(); setTimeout(() => setOk(false), 1800) } catch { /* sin portapapeles */ }
  }
  return (
    <button type="button" className={className} onClick={copy} aria-label={label}>
      {ok ? <Icon.check /> : <Icon.copy />}{className.includes('mini') ? null : <span>{ok ? 'Copiado' : label}</span>}
    </button>
  )
}

export default function Admin() {
  const [lista, setLista] = useState(leer)
  const [pantalla, setPantalla] = useState('gestionar') // gestionar | vista
  const [sel, setSel] = useState(null) // id del invitado en vista previa
  const [nombre, setNombre] = useState('')
  const [grupo, setGrupo] = useState('Familia')
  const [personas, setPersonas] = useState(1)
  const [q, setQ] = useState('')
  const [filtro, setFiltro] = useState('todas')
  const [toast, setToast] = useState(null)

  useEffect(() => { guardar(lista) }, [lista])
  useEffect(() => { document.title = 'Administrador de invitaciones' }, [])

  const n = nombre.trim()
  const crear = (e) => {
    e?.preventDefault()
    if (!n) return
    const existe = lista.find((x) => x.nombre.toLowerCase() === n.toLowerCase())
    if (existe) { setToast({ text: `${existe.nombre} ya tiene invitación.` }); return existe }
    const inv = { id: nuevoId(), nombre: n, grupo, creada: new Date().toISOString(), enviada: false, personas }
    setLista((l) => [inv, ...l]); setNombre(''); setPersonas(1)
    setToast({ text: `Invitación para ${inv.nombre} creada.` })
    return inv
  }
  const setPers = (id, v) => setLista((l) => l.map((x) => (x.id === id ? { ...x, personas: Math.min(30, Math.max(1, v)) } : x)))
  const marcar = (id, v = true) => setLista((l) => l.map((x) => (x.id === id ? { ...x, enviada: v } : x)))
  const borrar = (inv) => {
    setLista((l) => l.filter((x) => x.id !== inv.id))
    setToast({ text: `Se eliminó la invitación de ${inv.nombre}.`, undo: () => setLista((l) => [inv, ...l]) })
  }
  const verVista = (id) => { setSel(id); setPantalla('vista'); window.scrollTo({ top: 0 }) }

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 5000); return () => clearTimeout(t) }, [toast])

  const enviadas = lista.filter((x) => x.enviada).length
  const totalPersonas = lista.reduce((a, x) => a + x.personas, 0)
  const personasEnviadas = lista.filter((x) => x.enviada).reduce((a, x) => a + x.personas, 0)
  const visibles = useMemo(() => lista.filter((x) =>
    (filtro === 'todas' || (filtro === 'enviadas' ? x.enviada : !x.enviada)) &&
    (x.nombre.toLowerCase().includes(q.trim().toLowerCase()) || x.grupo.toLowerCase().includes(q.trim().toLowerCase()))
  ), [lista, q, filtro])

  const actual = lista.find((x) => x.id === sel) || lista[0]

  return (
    <div className="admin">
      <header className="adm-head">
        <a className="brand" href="./?admin"><LogoMark size={40} /><span>Ing. de <b>Sistemas</b></span></a>
        <div className="seg" role="tablist" aria-label="Pantallas del administrador">
          <button role="tab" aria-selected={pantalla === 'gestionar'} className={pantalla === 'gestionar' ? 'on' : ''} onClick={() => setPantalla('gestionar')}><Icon.user /> <span className="lg">Crear y gestionar</span><span className="sm">Gestionar</span></button>
          <button role="tab" aria-selected={pantalla === 'vista'} className={pantalla === 'vista' ? 'on' : ''} onClick={() => verVista(actual?.id ?? null)}><Icon.cap /> <span className="lg">Invitación generada</span><span className="sm">Invitación</span></button>
        </div>
      </header>

      {pantalla === 'gestionar' ? (
        <div className="wrap adm-body">
          <div className="adm-title">
            <p className="eyebrow">Administrador de invitaciones</p>
            <h1>Crea y envía <span className="hl">cada invitación.</span></h1>
          </div>

          <div className="adm-stats">
            <div className="stat hero-stat"><b>{totalPersonas}</b><span>Personas invitadas en total</span><small>{personasEnviadas} con invitación ya enviada</small></div>
            <div className="stat"><b>{lista.length}</b><span>Invitaciones creadas</span></div>
            <div className="stat"><b className="ok-n">{enviadas}</b><span>Enviadas</span></div>
            <div className="stat"><b className="pend-n">{lista.length - enviadas}</b><span>Por enviar</span></div>
          </div>

          <div className="adm-grid">
            <form className="rsvp-form adm-new" onSubmit={crear}>
              <h2 className="adm-h">Nueva invitación</h2>
              <label htmlFor="adm-nombre">Nombre del invitado</label>
              <input id="adm-nombre" type="text" autoComplete="off" placeholder="Ej. María" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={40} />
              <span className="label" id="lbl-grupo">Grupo</span>
              <div className="chips" role="radiogroup" aria-labelledby="lbl-grupo">
                {GRUPOS.map((g) => <button key={g} type="button" role="radio" aria-checked={grupo === g} className={grupo === g ? 'on' : ''} onClick={() => setGrupo(g)}>{g}</button>)}
              </div>
              <span className="label" id="lbl-pers">¿Para cuántas personas?</span>
              <div className="stepper" role="group" aria-labelledby="lbl-pers">
                <button type="button" onClick={() => setPersonas(Math.max(1, personas - 1))} aria-label="Una persona menos"><Icon.minus /></button>
                <output aria-live="polite">{personas}</output>
                <button type="button" onClick={() => setPersonas(Math.min(30, personas + 1))} aria-label="Una persona más"><Icon.plus /></button>
                <span className="pers-txt">{personas === 1 ? 'persona' : 'personas'}</span>
              </div>
              <div className="greet-prev">
                <span className="greet-chip">Así se verá</span>
                <p><AnimName name={n || 'María'} key={n} /> te invito a <span className="hl">mi grado</span></p>
                {personas > 1 && <span className="pers-badge"><Icon.user /> Invitación para {personas} personas</span>}
              </div>
              <div className="actions">
                <button className="btn primary" type="submit" disabled={!n}><Icon.plus /> Crear invitación</button>
                <button className="btn ghost" type="button" disabled={!n} onClick={() => { const inv = crear(); if (inv) verVista(inv.id) }}><Icon.cap /> Crear y ver</button>
              </div>
            </form>

            <section className="adm-list" aria-label="Invitaciones">
              <div className="adm-tools">
                <input type="text" id="adm-buscar" placeholder="Buscar por nombre o grupo" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar invitaciones" />
                <div className="chips small" role="radiogroup" aria-label="Filtrar">
                  {[['todas', 'Todas'], ['pendientes', 'Por enviar'], ['enviadas', 'Enviadas']].map(([k, l]) => (
                    <button key={k} type="button" role="radio" aria-checked={filtro === k} className={filtro === k ? 'on' : ''} onClick={() => setFiltro(k)}>{l}</button>
                  ))}
                </div>
              </div>
              {lista.length === 0 ? (
                <div className="empty">
                  <Icon.user />
                  <p><b>Aún no tienes invitaciones.</b><br />Escribe el nombre de tu primer invitado y toca "Crear invitación".</p>
                </div>
              ) : visibles.length === 0 ? (
                <div className="empty"><p>No hay invitaciones que coincidan.</p></div>
              ) : (
                <ul className="rows">
                  {visibles.map((x) => (
                    <li key={x.id} className="row">
                      <span className="avatar" aria-hidden="true">{x.nombre.slice(0, 1).toUpperCase()}</span>
                      <span className="who"><b>{x.nombre}</b><small>{x.grupo} · {fechaCorta(x.creada)}</small></span>
                      <span className="mini-step" role="group" aria-label={`Personas para ${x.nombre}`}>
                        <button type="button" onClick={() => setPers(x.id, x.personas - 1)} aria-label="Una persona menos" disabled={x.personas <= 1}><Icon.minus /></button>
                        <b>{x.personas}</b>
                        <button type="button" onClick={() => setPers(x.id, x.personas + 1)} aria-label="Una persona más"><Icon.plus /></button>
                        <small>{x.personas === 1 ? 'persona' : 'personas'}</small>
                      </span>
                      <button className={`badge ${x.enviada ? 'sent' : ''}`} onClick={() => marcar(x.id, !x.enviada)} title="Cambiar estado">{x.enviada ? 'Enviada' : 'Por enviar'}</button>
                      <div className="row-actions">
                        <button className="mini" onClick={() => verVista(x.id)} aria-label={`Ver la invitación de ${x.nombre}`}><Icon.cap /></button>
                        <a className="mini wa-mini" href={waPara(x)} target="_blank" rel="noopener" onClick={() => marcar(x.id)} aria-label={`Enviar a ${x.nombre} por WhatsApp`}><Icon.whatsapp /></a>
                        <CopyBtn text={enlacePara(x.nombre, x.personas, x.grupo)} label={`Copiar enlace de ${x.nombre}`} className="mini" />
                        <button className="mini" onClick={() => borrar(x)} aria-label={`Eliminar la invitación de ${x.nombre}`}><Icon.close /></button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <p className="hint">Las invitaciones se guardan en este navegador. Al enviar por WhatsApp se marcan como enviadas.</p>
            </section>
          </div>
        </div>
      ) : (
        <div className="adm-preview">
          <div className="wrap pv-bar">
            <button className="btn ghost" onClick={() => setPantalla('gestionar')}><Icon.left /> Volver</button>
            {lista.length > 0 ? (
              <>
                <label htmlFor="pv-sel" className="sr">Invitado</label>
                <select id="pv-sel" value={actual?.id} onChange={(e) => setSel(e.target.value)}>
                  {lista.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
                </select>
                <div className="pv-actions">
                  <a className="btn wa" href={waPara(actual)} target="_blank" rel="noopener" onClick={() => marcar(actual.id)}><Icon.whatsapp /> Enviar</a>
                  <CopyBtn text={enlacePara(actual.nombre, actual.personas, actual.grupo)} label="Copiar enlace" />
                </div>
              </>
            ) : <p className="hint">Crea una invitación para ver cómo la recibe tu invitado. Mientras tanto ves la versión general.</p>}
          </div>
          <div className="pv-frame">
            <Invitation guest={actual?.nombre || ''} personas={actual?.personas || 1} grupo={actual?.grupo || ''} embedded key={(actual?.id || 'general') + (actual?.personas || 1)} />
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          <span>{toast.text}</span>
          {toast.undo && <button onClick={() => { toast.undo(); setToast(null) }}>Deshacer</button>}
        </div>
      )}
    </div>
  )
}
