// ======================================================
//  Datos de la invitación: edita solo este archivo
// ======================================================
export const CONFIG = {
  nombre: 'Jordin',
  titulo: 'Ingeniero en Sistemas',
  fechaTexto: 'Sábado 26 de diciembre de 2026',
  hora: '7:00 p. m.',
  // Fecha y hora de inicio: año, mes (0 = enero), día, hora, minuto
  inicio: [2026, 11, 26, 19, 0],
  duracionHoras: 5,
  lugar: 'Mi casa',
  mapa: 'https://maps.app.goo.gl/wcMNWFAZQkpPWUoH6',
  coordenadas: [-0.0516574, -78.4202333], // del enlace de Maps, para Waze
  direccion: '', // dirección escrita, ej. 'Calle X y Calle Y, casa 12'
  referencia: '', // ej. 'Frente al parque, portón negro'
  whatsapp: '', // número con indicativo y sin "+", ej. '573001234567'
  rankingUrl: 'https://script.google.com/macros/s/AKfycbyaKSMUQdjPfHC77Gg5glkzk_w0wtCytQqP7vVIBkzRafWaDvcV3kuLRH4oq1IOlBMGGg/exec', // URL de la aplicación web de Apps Script (ver apps-script/ranking.gs)
  zonaHoraria: 'America/Guayaquil',
  // Dirección pública del sitio: los enlaces personalizados apuntan aquí
  urlSitio: 'https://jordinpinzon.github.io/invitacion-grado/',
}

export const horaTexto = () => CONFIG.hora || 'Hora por confirmar'
export const fechaFiesta = () => new Date(...CONFIG.inicio)
