// ─────────────────────────────────────────────────────────────
//  DATOS DEL EVENTO: edita solo este archivo.
//  Lo que quede en null se muestra como "Por confirmar".
// ─────────────────────────────────────────────────────────────
export default {
  titulo: 'Una Noche en Belén',
  barrio: 'Barrio Cerro Moreno',
  iglesia: 'La Iglesia de Jesucristo de los Santos de los Últimos Días',
  inicio: '2026-12-18T19:30',  // (año-mes-día T hora:minutos)
  duracionMin: 60,
  lugar: 'Capilla del Barrio Cerro Moreno',
  direccion: 'Los Cipreses 047',
  ciudad: 'Antofagasta',
  mapa: 'https://maps.app.goo.gl/s1nw1QPgq1o7Fzam7',           // o pega aquí el enlace exacto de Google Maps
  entrada: null,        // 'Entrada liberada'

  // Dónde llegan las confirmaciones (ver LEEME.md). Basta con uno de los dos.
  hojaGoogle: 'https://script.google.com/macros/s/AKfycbycoQ9lIeS7MmbBy_cx4RIm_uvXn86xdKvkjB1Jx1F6TAlbOFl40R7SFbyvRErL0Gp_7Q/exec',     // URL que termina en /exec, de Google Apps Script
  whatsapp: null,       // número con código de país, solo dígitos: '56912345678'

  // Dirección pública del sitio, sin barra final. Necesaria para la imagen previa en WhatsApp.
  sitio: 'https://una-noche-en-belen.vercel.app',          // 'https://mi-invitacion.netlify.app'
}
