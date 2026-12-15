import '@fontsource/almendra/latin-400-italic.css'
import '@fontsource/almendra/latin-700.css'
import '@fontsource/alegreya-sans/latin-400.css'
import '@fontsource/alegreya-sans/latin-500.css'
import '@fontsource/alegreya-sans/latin-700.css'
import 'lenis/dist/lenis.css'
import './estilo.css'
import Lenis from 'lenis'
import gsap from 'gsap'
import ev from './evento.js'
import { crearTeatro, N } from './teatro.js'
import { espectador, aPath, T as mueve } from './figuras.js'
import { alternar, campanita } from './musica.js'

const $ = (s) => document.querySelector(s)
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))

// ── Textos del evento ──
document.querySelectorAll('[data-titulo]').forEach((e) => (e.textContent = ev.titulo))
const enlace = new URLSearchParams(location.search)
if (enlace.has('og')) document.documentElement.classList.add('og') // para generar vista-previa.jpg
const para = (enlace.get('para') || '').trim().slice(0, 40)
if (para) { $('#para').textContent = `Para ${para}`; $('#para').hidden = false }

const inicio = ev.inicio ? new Date(ev.inicio) : null
const mayus = (s) => s[0].toUpperCase() + s.slice(1)
const fecha = inicio && mayus(inicio.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }))
const hora = inicio && inicio.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', hour12: false }) + ' hrs.'
const faltan = () => {
  const dia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const n = Math.round((dia(inicio) - dia(new Date())) / 864e5)
  return n > 1 ? `Faltan ${n} días` : n === 1 ? 'Es mañana' : n === 0 ? 'Es hoy' : ''
}
const donde = [ev.direccion, ev.ciudad].filter(Boolean).join(', ')
const fila = (t, v, extra) => {
  const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd')
  dt.textContent = t; dd.textContent = v || 'Por confirmar'; if (!v) dd.className = 'falta'
  if (extra) { const s = document.createElement('small'); s.textContent = extra; dd.append(s) }
  d.append(dt, dd); $('#detalles').append(d)
}
fila('Cuándo', fecha, inicio && faltan())
fila('A qué hora', hora)
fila('Dónde', ev.lugar || donde, ev.lugar && donde)
if (ev.barrio) fila('Invita', ev.barrio, ev.iglesia)
if (ev.entrada) fila('Entrada', ev.entrada)

function calendario() {
  const z = (d) => d.toISOString().replace(/[-:]|\.\d+/g, '')
  const esc = (s) => String(s).replace(/([\;,])/g, '\\$1')
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitacion//ES', 'BEGIN:VEVENT', `UID:${z(inicio)}@natividad`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(inicio)}`,
    `DTEND:${z(new Date(+inicio + ev.duracionMin * 6e4))}`, `SUMMARY:${esc(ev.titulo)}`, `LOCATION:${esc([ev.lugar, donde].filter(Boolean).join(', '))}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'una-noche-en-belen.ics'; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1e4)
}
if (ev.mapa || (ev.direccion && ev.ciudad)) {
  const a = document.createElement('a'); a.textContent = 'Cómo llegar'; a.target = '_blank'; a.rel = 'noopener'
  a.href = ev.mapa || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(donde); $('#acciones').append(a)
}
if (inicio) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Agregar al calendario'; b.onclick = calendario; $('#acciones').append(b) }

// ── Teatro y scroll ──
let teatro = null
try { teatro = crearTeatro($('#teatro'), { reducido }) } catch (e) { console.warn('Sin WebGL: se muestra la versión simple.', e) }
const lenis = reducido ? null : new Lenis({ lerp: 0.11 })
const actos = [...document.querySelectorAll('.acto')], fijos = actos.map((a) => a.querySelector('.fijo'))
let tops = []
const medir = () => { tops = actos.map((a) => [a.offsetTop, a.offsetHeight]); teatro?.medir() }
medir()
let anchoPrevio = innerWidth, altoPrevio = innerHeight
addEventListener('resize', () => { // la barra del navegador móvil cambia el alto: no reconstruir por eso
  if (innerWidth === anchoPrevio && Math.abs(innerHeight - altoPrevio) < 130) return
  anchoPrevio = innerWidth; altoPrevio = innerHeight; medir()
})
document.fonts?.ready.then(medir)

let yPrevio = 0
const barra = $('.barra'), destello = $('#destello'), h1 = $('h1')
gsap.ticker.lagSmoothing(0)
gsap.ticker.add((t, ms) => {
  lenis?.raf(t * 1000)
  const y = scrollY
  let i = tops.findLastIndex(([a]) => y >= a); if (i < 0) i = 0
  const f = clamp((y - tops[i][0]) / tops[i][1], 0, 1), P = i + f
  fijos.forEach((el, j) => {
    const d = P - j
    const o = j === 0 ? 1 - clamp((d - 0.34) / 0.14) : clamp((d + 0.12) / 0.1) * (1 - clamp((d - (j === N - 1 ? 0.3 : 0.46)) / 0.1))
    el.style.opacity = o; el.style.visibility = o > 0.01 ? 'visible' : 'hidden'
    if (!reducido && j) el.style.transform = `translateY(${(1 - o) * (d < 0.2 ? 26 : -26)}px)`
  })
  const fl = i === N - 1 ? clamp((f - 0.36) / 0.2) : 0
  if (teatro) {
    if (fl < 1) teatro.cuadro(P, Math.min(ms / 1000, 0.3))
    const [cx, cy] = fl ? teatro.luzPantalla() : [50, 60]
    destello.style.clipPath = `circle(${fl * fl * 145}vmax at ${cx}% ${cy}%)`
    h1.style.setProperty('--sx', `${-teatro.puntero.x * 22}px`); h1.style.setProperty('--sy', `${9 + teatro.puntero.y * 12}px`)
  } else destello.style.clipPath = `circle(${fl * 145}vmax at 50% 60%)`
  // En el formulario la barra se esconde al bajar y vuelve al subir
  if (Math.abs(y - yPrevio) > 2) { barra.classList.toggle('arriba', y > yPrevio && y > $('#invitacion').offsetTop - 40); yPrevio = y }
  $('#atajo').classList.toggle('oculto', fl > 0.5)
})

const mover = (x, y) => {
  if (!teatro) return
  const p = teatro.puntero
  p.tx = (x / innerWidth) * 2 - 1; p.ty = 1 - (y / innerHeight) * 2
  gsap.to(p, { vivo: 1, duration: 0.5, overwrite: true }); gsap.to(p, { vivo: 0, duration: 2.5, delay: 5 })
}
addEventListener('pointermove', (e) => e.pointerType === 'mouse' && mover(e.clientX, e.clientY), { passive: true })
for (const t of ['touchstart', 'touchmove']) addEventListener(t, (e) => mover(e.touches[0].clientX, e.touches[0].clientY), { passive: true })
addEventListener('click', (e) => {
  if (!teatro || e.target.closest('a,button,#invitacion')) return
  if (teatro.encender((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / $('#teatro').clientHeight) * 2)) campanita()
})
$('#atajo').addEventListener('click', (e) => {
  e.preventDefault()
  const el = $('#invitacion')
  if (lenis) lenis.scrollTo(el, { duration: 2.6, onComplete: () => el.focus({ preventScroll: true }) })
  else { el.scrollIntoView(); el.focus({ preventScroll: true }) }
})
$('#sonido').addEventListener('click', (e) => {
  const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'
  b.setAttribute('aria-pressed', on); alternar(on)
})

// ── Público de siluetas: crece con cada persona confirmada ──
const MAX = 10
let total = 1
const svg = $('#publico svg'), ORDEN = [0, 1, 2, 5, 3, 4, 1, 0, 2, 5]
function publico() {
  while (svg.children.length > total) svg.lastChild.remove()
  while (svg.children.length < total) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    p.setAttribute('d', aPath(espectador(ORDEN[svg.children.length]))); g.append(p); svg.append(g)
    if (!reducido) gsap.from(p, { y: 95, duration: 0.7, ease: 'back.out(1.5)' })
  }
  const paso = 58, w = Math.max(total * paso + 20, 130)
  ;[...svg.children].forEach((g, k) => g.setAttribute('transform', `translate(${(k - (total - 1) / 2) * paso} 0)`))
  svg.setAttribute('viewBox', `${-w / 2} -86 ${w} 86`)
  $('#total').textContent = total; $('#menos').disabled = total <= 1; $('#mas').disabled = total >= MAX
}
$('#menos').onclick = () => { total--; publico() }
$('#mas').onclick = () => { total++; publico() }
publico()

// ── Confirmación ──
$("#platea path").setAttribute("d", aPath(Array.from({ length: 19 }, (_, i) => mueve(espectador([0, 3, 2, 5, 1, 4, 0, 1, 5, 2, 3][i % 11]), { x: (i - 9) * 56 })).flat()))

const form = $('#formulario'), error = $('#error')
const fallo = (m, campo) => { error.textContent = m; error.hidden = !m; if (campo) { campo.setAttribute('aria-invalid', true); campo.focus() } }
form.addEventListener('input', (e) => { e.target.removeAttribute('aria-invalid'); fallo('') })
form.addEventListener('submit', async (e) => {
  e.preventDefault(); fallo('')
  const { nombre, telefono, web } = form.elements, boton = form.querySelector('[type=submit]')
  if (nombre.value.trim().length < 2) return fallo('Escribe tu nombre para reservar tu lugar.', nombre)
  if (telefono.value.replace(/\D/g, '').length < 7) return fallo('Revisa el teléfono: parece que faltan números.', telefono)
  const datos = { nombre: nombre.value.trim(), telefono: telefono.value.trim(), personas: total, web: web.value }
  if (ev.hojaGoogle) {
    boton.disabled = true; boton.textContent = 'Enviando…'
    try {
      const r = await fetch(ev.hojaGoogle, { method: 'POST', body: JSON.stringify(datos), signal: AbortSignal.timeout?.(20000) })
      if (!(await r.json()).ok) throw new Error('respuesta')
      listo(datos, 'Tu asistencia quedó confirmada.')
    } catch { fallo('No pudimos enviar tu confirmación. Revisa tu conexión e inténtalo otra vez.') }
    boton.disabled = false; boton.textContent = 'Confirmar asistencia'
  } else if (ev.whatsapp) {
    const m = `Hola, confirmo mi asistencia a ${ev.titulo}.\nNombre: ${datos.nombre}\nTeléfono: ${datos.telefono}\nPersonas: ${total}`
    window.open(`https://wa.me/${ev.whatsapp}?text=${encodeURIComponent(m)}`, '_blank', 'noopener')
    listo(datos, 'Falta un paso: envía el mensaje que abrimos en WhatsApp.')
  } else listo(datos, 'Modo de prueba: estos datos no se enviaron. Configura hojaGoogle o whatsapp en src/evento.js.')
})
function listo(d, mensaje) {
  const c = $('#listo'), h = document.createElement('h3'), p = document.createElement('p'), q = document.createElement('p'), b = document.createElement('button')
  h.textContent = `¡Nos vemos, ${d.nombre.split(/\s+/)[0]}!`
  q.textContent = [d.personas === 1 ? '1 lugar' : `${d.personas} lugares`, fecha, hora, ev.lugar].filter(Boolean).join(' · ')
  p.textContent = mensaje; b.type = 'button'; b.textContent = 'Corregir mis datos'
  b.onclick = () => { c.hidden = true; form.hidden = false; form.elements.nombre.focus() }
  c.replaceChildren(h, q, p, b); form.hidden = true; c.hidden = false; c.focus({ preventScroll: true })
  if (!reducido) gsap.from(c, { rotation: -4, y: 40, opacity: 0, duration: 0.8, ease: 'back.out(1.6)' })
  if (lenis) lenis.scrollTo(c, { offset: -Math.max(20, (innerHeight - c.offsetHeight) / 2) })
  else c.scrollIntoView({ block: 'center' })
}

// ── Compartir ──
const aviso = (m) => ($('#aviso').textContent = m)
function invitacion() {
  const u = new URL(ev.sitio || location.origin + location.pathname), n = $('#invitado').value.trim()
  if (n) u.searchParams.set('para', n)
  const cuando = fecha ? ` Es el ${fecha.toLowerCase()} a las ${hora}` : ''
  return { url: u.href, text: `${n ? n + ', quiero' : 'Quiero'} invitarte a «${ev.titulo}», del ${ev.barrio}, para recordar el nacimiento de Jesucristo.${cuando} Abre tu invitación:` }
}
const whatsapp = () => { const i = invitacion(); window.open(`https://wa.me/?text=${encodeURIComponent(`${i.text} ${i.url}`)}`, '_blank', 'noopener') }
async function copiar() {
  const { url } = invitacion()
  try { await navigator.clipboard.writeText(url); aviso('Enlace copiado. Pégalo donde quieras.') } catch { aviso(`Copia este enlace: ${url}`) }
}
$('#porwhatsapp').onclick = whatsapp
$('#copiar').onclick = copiar
$('#compartir').onclick = async () => {
  if (!navigator.share) return copiar()
  try { await navigator.share({ title: ev.titulo, ...invitacion() }) } catch (e) { if (e.name !== 'AbortError') copiar() }
}
