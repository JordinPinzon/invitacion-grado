/**
 * Ranking de los juegos de la invitación de grado.
 * Pega este código en Extensiones → Apps Script de tu hoja de Google
 * y publícalo como "Aplicación web" con acceso "Cualquier persona".
 */
const JUEGOS = {
  memoria: { menorEsMejor: true, max: 3600 },   // segundos
  birretes: { menorEsMejor: false, max: 500 },  // puntos
  bugs: { menorEsMejor: false, max: 500 },      // bugs arreglados
};

function hoja_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let h = libro.getSheetByName('Ranking');
  if (!h) {
    h = libro.insertSheet('Ranking');
    h.appendRow(['Fecha', 'Juego', 'Nombre', 'Puntaje']);
    h.setFrozenRows(1);
  }
  return h;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function top_(juego) {
  const reglas = JUEGOS[juego];
  const filas = hoja_().getDataRange().getValues().slice(1).filter(f => f[1] === juego);
  const mejor = {};
  filas.forEach(f => {
    const nombre = String(f[2]).trim(), p = Number(f[3]);
    const clave = nombre.toLowerCase();
    if (!nombre || isNaN(p)) return;
    if (!(clave in mejor) || (reglas.menorEsMejor ? p < mejor[clave].puntaje : p > mejor[clave].puntaje)) {
      mejor[clave] = { nombre: nombre, puntaje: p };
    }
  });
  return Object.values(mejor)
    .sort((a, b) => reglas.menorEsMejor ? a.puntaje - b.puntaje : b.puntaje - a.puntaje)
    .slice(0, 10);
}

function doGet(e) {
  const juego = (e.parameter.juego || '').toLowerCase();
  if (!JUEGOS[juego]) return json_({ ok: false, error: 'juego' });
  return json_({ ok: true, top: top_(juego) });
}

function doPost(e) {
  let d = {};
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'datos' }); }
  const juego = String(d.juego || '').toLowerCase();
  const reglas = JUEGOS[juego];
  const nombre = String(d.nombre || '').replace(/[<>=+@]/g, '').trim().slice(0, 30);
  const puntaje = Math.round(Number(d.puntaje));
  if (!reglas || !nombre || isNaN(puntaje) || puntaje < 0 || puntaje > reglas.max) return json_({ ok: false, error: 'datos' });
  if (juego === 'memoria' && puntaje < 8) return json_({ ok: false, error: 'datos' });
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try { hoja_().appendRow([new Date(), juego, nombre, puntaje]); } finally { lock.releaseLock(); }
  return json_({ ok: true, top: top_(juego) });
}
