// "Noche de paz" (dominio público) tocada por una cajita de música sintetizada
const N = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, D6: 1174.66, E6: 1318.51, F6: 1396.91 }
const A = 'G5 3,A5 1,G5 2,E5 6', L = 'A5 4,A5 2,C6 3,B5 1,A5 2'
const MELODIA = [A, A, 'D6 4,D6 2,B5 6', 'C6 4,C6 2,G5 6', L, A, L, A, 'D6 4,D6 2,F6 3,D6 1,B5 2', 'C6 6,E6 6', 'C6 3,G5 1,E5 2,G5 3,F5 1,D5 2', 'C5 12'].join(',').split(',').map((s) => s.split(' '))
const BAJO = ['C', 'C', 'C', 'C', 'G', 'G', 'C', 'C', 'F', 'C', 'C', 'C', 'F', 'C', 'C', 'C', 'G', 'G', 'C', 'C', 'C', 'G', 'C', 'C']
const AC = { C: [261.63, 329.63, 392], G: [246.94, 293.66, 392], F: [261.63, 349.23, 440] }
const U = 0.2
let ctx, salida, timer
function iniciar() {
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  salida = ctx.createGain(); salida.gain.value = 0
  const eco = ctx.createDelay(1), r = ctx.createGain(); eco.delayTime.value = 0.34; r.gain.value = 0.3
  salida.connect(ctx.destination); salida.connect(eco); eco.connect(r); r.connect(eco); r.connect(ctx.destination)
}
function nota(f, t, v = 0.16, d = 1.8) {
  for (const [m, g] of [[1, 1], [2, 0.35], [4.02, 0.1]]) {
    const o = ctx.createOscillator(), e = ctx.createGain()
    o.frequency.value = f * m; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v * g, t + 0.008); e.gain.exponentialRampToValueAtTime(0.0001, t + d / Math.sqrt(m))
    o.connect(e); e.connect(salida); o.start(t); o.stop(t + d)
  }
}
function vuelta(t) {
  let q = t
  for (const [n, d] of MELODIA) { nota(N[n], q); q += d * U }
  BAJO.forEach((a, i) => AC[a].forEach((f, k) => nota(f, t + (i * 6 + k * 2) * U, 0.05, 1.4)))
  timer = setTimeout(() => vuelta(q + 1.2), (q - ctx.currentTime - 0.5) * 1000)
}
export async function alternar(on) {
  if (!ctx) iniciar()
  await ctx.resume()
  clearTimeout(timer)
  salida.gain.cancelScheduledValues(ctx.currentTime)
  salida.gain.setTargetAtTime(on ? 0.7 : 0, ctx.currentTime, on ? 0.2 : 0.1)
  if (on) vuelta(ctx.currentTime + 0.15)
  else { const c = ctx; ctx = null; setTimeout(() => c.close(), 700) }
}
const ESCALA = [N.C6, N.D6, N.E6, N.G5, N.A5]
let k = 0
export const campanita = () => { if (ctx) nota(ESCALA[(k = (k + 2) % 5)], ctx.currentTime, 0.12) }
