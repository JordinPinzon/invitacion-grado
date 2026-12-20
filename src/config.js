// ======================================================
//  Datos de la invitación: edita solo este archivo
// ======================================================
export const CONFIG = {
  nombre: 'Jordin',
  titulo: 'Ingeniero de Sistemas',
  fechaTexto: 'Sábado 26 de diciembre de 2026',
  hora: '7:00 p. m.',
  // Fecha y hora de inicio: año, mes (0 = enero), día, hora, minuto
  inicio: [2026, 11, 26, 19, 0],
  duracionHoras: 5,
  lugar: 'Casa Nathy',
  mapa: 'https://maps.app.goo.gl/wcMNWFAZQkpPWUoH6',
  whatsapp: '', // número con indicativo y sin "+", ej. '573001234567'
  zonaHoraria: 'America/Guayaquil',
}

export const horaTexto = () => CONFIG.hora || 'Hora por confirmar'
export const fechaFiesta = () => new Date(...CONFIG.inicio)
