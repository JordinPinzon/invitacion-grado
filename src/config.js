// ======================================================
//  Datos de la invitación: edita solo este archivo
// ======================================================
export const CONFIG = {
  nombre: 'Jordin',
  titulo: 'Ingeniero de Sistemas',
  fechaTexto: 'Sábado 26 de diciembre de 2026',
  hora: '', // ej. '7:00 p. m.'  (vacío = "Hora por confirmar")
  // Fecha y hora de inicio: año, mes (0 = enero), día, hora, minuto
  inicio: [2026, 11, 26, 19, 0],
  duracionHoras: 5,
  lugar: 'Mi casa',
  mapa: '', // enlace de Google Maps
  whatsapp: '', // número con indicativo y sin "+", ej. '573001234567'
  zonaHoraria: 'America/Bogota',
}

export const horaTexto = () => CONFIG.hora || 'Hora por confirmar'
export const fechaFiesta = () => new Date(...CONFIG.inicio)
