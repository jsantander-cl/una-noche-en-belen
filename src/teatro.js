import * as THREE from 'three'
import * as F from './figuras.js'

// Trabajamos directo en sRGB para que los colores del telón sean exactamente los elegidos
THREE.ColorManagement.enabled = false

const U = 0.02, PASO = 34, TELON = -7
const C = (h) => new THREE.Color(h)
const mezcla = (a, b, t) => C(a).lerp(C(b), t)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const suave = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const rebote = (t) => { const c = 1.4; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2 }

// x, y, z en unidades de mundo. s: escala. h: bruma (0 = negro, 1 = se funde con el telón).
// fijo: decorado. borde: se arrima al borde visible. anda: avanza con el scroll.
const ESCENAS = [
  { // Portada
    hot: '#fff0bd', mid: '#f6a02c', edge: '#8c2b1c', luz: [0, 3.4], estrella: [3.6, 7.2, 0.9], noche: 0.15, ancho: 6, piso: 0.56,
    figs: [
      { f: F.belen(7), z: -5.4, s: 0.72, h: 0.42, fijo: 1 }, { f: F.colina(4200, 34, 3), y: -0.1, z: -4.6, h: 0.22, fijo: 1 },
      { f: F.burroConMaria(), x: -0.75, z: -1.6, s: 0.62, anda: 1.1 }, { f: F.joseCaminando(), x: 0.62, z: -1.6, s: 0.62, anda: 1.1 },
      { f: F.palmera(190, 24, 3), x: -4.7, z: 0.6, borde: 1, fijo: 1 }, { f: F.palmera(165, 20, 9), x: 5, z: -0.6, borde: 1, flip: 1, fijo: 1 },
      { f: F.hierba(90, 4), mate: 1, x: -4.6, z: 1.2, borde: 1, fijo: 1 }, { f: F.hierba(90, 6), mate: 1, x: 4.8, z: 1, borde: 1, fijo: 1 },
    ],
  },
  { // El anuncio
    hot: '#fff1d0', mid: '#ee7a6c', edge: '#4d1746', luz: [-0.9, 2.5], noche: 0.1, ancho: 6.8,
    figs: [
      { f: F.colina(4200, 46, 12), z: -5.2, h: 0.42, fijo: 1 }, { f: F.colina(4200, 24, 5), z: -4, h: 0.22, fijo: 1 },
      { f: F.gabriel(), x: -1.15, y: 0.3, z: -0.3, s: 1.08, flota: 1 }, { f: F.mariaArrodillada(), x: 1.35, z: 0.2, flip: 1 },
      { f: F.palmera(205, 26, 17), x: 4.4, z: -1.2, borde: 1, flip: 1, fijo: 1 },
      { f: F.hierba(70, 8, 26), mate: 1, x: 3.9, z: 1, borde: 1, fijo: 1 }, { f: F.hierba(70, 9, 22), mate: 1, x: -4, z: 1.2, borde: 1, fijo: 1 },
    ],
  },
  { // El camino a Belén
    hot: '#ffeaa0', mid: '#f26b2c', edge: '#4e1430', luz: [1.6, 2.1], noche: 0, ancho: 5.2,
    figs: [
      { f: F.belen(19, 9, 300), x: 3.4, y: 0.6, z: -6, s: 0.45, h: 0.5, fijo: 1 }, { f: F.colina(4200, 62, 21), z: -5.6, h: 0.46, fijo: 1 },
      { f: F.colina(4200, 34, 33), z: -4.4, h: 0.24, fijo: 1 },
      { f: F.burroConMaria(), x: -1.05, z: 0, anda: 0.8 }, { f: F.joseCaminando(), x: 1.2, z: 0, anda: 0.8 },
      { f: F.palmera(185, 18, 29), x: -4.3, z: -1.6, borde: 1, fijo: 1 }, { f: F.hierba(60, 12, 18), mate: 1, x: 3.6, z: 1.3, borde: 1, fijo: 1 },
    ],
  },
  { // Los pastores
    hot: '#f0fff0', mid: '#3aa7a8', edge: '#0b1f45', luz: [0.9, 3.3], noche: 1, ancho: 5,
    figs: [
      { f: F.colina(4200, 54, 41), z: -5.4, h: 0.4, fijo: 1 }, { f: F.colina(4200, 26, 47), z: -4.2, h: 0.2, fijo: 1 },
      { f: F.angelVolando(), x: 0.9, y: 1.4, z: -2.4, s: 0.82, flota: 1 },
      { f: F.pastor(), x: -1.95, z: 0, s: 0.98 }, { f: F.pastorSenalando(), x: -0.75, z: 0.4, s: 0.95 },
      { f: F.oveja(false, 5), x: 0.75, z: 0.2, flip: 1 }, { f: F.oveja(true, 9), x: 1.75, z: 0.7 },
      { f: F.oveja(false, 14), x: 2.7, z: -0.8, flip: 1, s: 0.92 }, { f: F.oveja(true, 21), x: -3.2, z: -0.9, s: 0.85 },
      { f: F.hierba(60, 15, 16), mate: 1, x: 3.7, z: 1.4, borde: 1, fijo: 1 },
    ],
  },
  { // Los magos
    hot: '#fff0d6', mid: '#a564cf', edge: '#1a1048', luz: [1.8, 3.4], estrella: [1.8, 5.4, 1], noche: 0.9, ancho: 7.9, lejos: 9.4,
    figs: [
      { f: F.colina(4200, 60, 52), z: -5.6, h: 0.42, fijo: 1 }, { f: F.colina(4200, 30, 58), z: -4.3, h: 0.22, fijo: 1 },
      { f: F.rey(1), x: -2.25, z: -0.9, s: 0.84, anda: 0.7 }, { f: F.rey(2), x: -0.05, z: -0.2, s: 0.86, anda: 0.7 }, { f: F.rey(0), x: 2.2, z: 0.4, s: 0.86, anda: 0.7 },
      { f: F.hierba(50, 18, 14), mate: 1, x: -4.4, z: 1.2, borde: 1, fijo: 1 },
    ],
  },
  { // El pesebre: dos actores forman el establo con su cuerpo
    hot: '#fffbe6', mid: '#ffb02e', edge: '#8a2f12', luz: [0, 1.5], estrella: [0, 5.6, 0.8], noche: 0.25, ancho: 5.2, lejos: 11.6,
    figs: [
      { f: F.colina(4200, 22, 64), z: -5, h: 0.3, fijo: 1 },
      { f: F.techoHumano(), x: -1.46, z: -0.6, s: 1.52, quieto: 1 }, { f: F.techoHumano(), x: 1.46, z: -0.6, s: 1.52, flip: 1, quieto: 1 },
      { f: F.mariaArrodillada(), x: -0.74, z: 0.2, s: 0.8 }, { f: F.jose(), x: 0.86, z: 0, s: 0.86, flip: 1 }, { f: F.pesebre(), x: 0.06, z: 0.5, s: 0.62, quieto: 1 },
      { f: F.buey(), x: 3, z: -1, s: 0.95, flip: 1, quieto: 1 }, { f: F.oveja(false, 31), x: -2.7, z: 0.2, s: 0.95 }, { f: F.oveja(true, 37), x: -3.7, z: -0.8, s: 0.9 },
      { f: F.palmera(200, 24, 71), x: -5.2, z: -2, borde: 1, fijo: 1 }, { f: F.palmera(180, 24, 77), x: 5.4, z: -2.2, borde: 1, flip: 1, fijo: 1 },
    ],
  },
]
export const N = ESCENAS.length

const vTelon = `varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`
const fTelon = `
precision highp float; varying vec2 p;
uniform vec3 hot,mid,edge,star; uniform vec2 luz; uniform float t,noche,R;
float h(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }
void main(){
  vec2 c=p-vec2(luz.x,1.7); float r=length(c), a=atan(c.y,c.x);
  float borde=R+.35*sin(a*5.+t*.6)*min(R*.2,1.)+.2*sin(a*11.-t)*min(R*.2,1.);
  if(R>.001 && r<borde) discard;
  float d=length((p-luz)*vec2(.92,1.08));
  float pliegue=sin(p.x*1.15+sin(p.x*.43)*1.6+p.y*.05)*.5+.5;
  vec3 col=mix(hot,mid,smoothstep(0.,6.,d)); col=mix(col,edge,smoothstep(4.5,18.,d));
  col*=.93+.09*pliegue*smoothstep(1.,7.,d);
  col+=hot*.22*exp(-d*d*.22)*(1.+.05*sin(t*7.)*sin(t*3.1));
  vec2 g=p*1.5, id=floor(g), f=fract(g)-.5; float k=h(id);
  vec2 o=(vec2(h(id+3.),h(id+7.))-.5)*.7; float tw=.55+.45*sin(t*(1.+k*2.)+k*40.);
  col+=noche*step(.62,k)*smoothstep(.075*k,.0,length(f-o))*tw*smoothstep(2.5,6.,p.y)*smoothstep(1.5,5.,d)*vec3(1.,.96,.86);
  if(star.z>0.){
    vec2 q=(p-star.xy)/star.z; float s=length(q); vec2 b=abs(q);
    float rayo=exp(-b.x*16.)*exp(-b.y*(q.y<0.?.62:1.25))+exp(-b.y*16.)*exp(-b.x*1.35);
    vec2 e=abs(vec2(q.x+q.y,q.x-q.y)*.707); rayo+=.5*(exp(-e.x*20.)*exp(-e.y*3.)+exp(-e.y*20.)*exp(-e.x*3.));
    col+=vec3(1.,.97,.86)*(rayo*(.85+.15*sin(t*2.))+exp(-s*s*9.)+.28*exp(-s*1.5));
  }
  if(R>.001) col+=vec3(1.,.86,.55)*exp(-(r-borde)*1.1)*1.1;
  col+=(h(gl_FragCoord.xy+fract(t))-.5)*.022;
  gl_FragColor=vec4(col,1.);
}`
const fSuelo = `
precision highp float; varying vec3 w; uniform vec3 hot,mid,edge; uniform vec3 foco; uniform float vida;
float h(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }
void main(){
  float z=w.z-foco.z, x=w.x-foco.x;
  float i=exp(-z*.15)*exp(-x*x*.006);
  vec3 osc=edge*.16;
  vec3 col=osc+mix(mid,hot,.25*i)*i*.8; col*=vida;
  gl_FragColor=vec4(col+(h(gl_FragCoord.xy)-.5)*.018,1.);
}`
const vSombra = `uniform vec3 foco; varying vec3 w; void main(){
  vec4 q=modelMatrix*vec4(position,1.); q.y=max(q.y,0.);
  float k=foco.y/max(foco.y-q.y,.16); w=foco+(q.xyz-foco)*k; w.y=.012;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`
const fSombra = `precision highp float; varying vec3 w; uniform vec3 tinta; uniform vec3 foco;
void main(){ gl_FragColor=vec4(tinta, .86*exp(-max(w.z-foco.z-6.,0.)*.1)); }`

function geometria(fig, fondo = 5) {
  const shapes = fig.map((q) => {
    const s = new THREE.Shape(q.pts.map(([x, y]) => new THREE.Vector2(x, y)))
    q.holes?.forEach((h) => s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y)))))
    return s
  })
  return new THREE.ExtrudeGeometry(shapes, { depth: fondo, bevelEnabled: false, steps: 1 }).translate(0, 0, -fondo).scale(U, U, U)
}

export function crearTeatro(canvas, { reducido = false } = {}) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' })
  gl.outputColorSpace = THREE.LinearSRGBColorSpace
  const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.1, 140)
  const puntero = { x: 0, y: 0, tx: 0, ty: 0, vivo: 0 }

  const actos = ESCENAS.map((e, i) => {
    const g = new THREE.Group(), z0 = -i * PASO
    g.position.z = z0; escena.add(g)
    const col = { hot: { value: C(e.hot) }, mid: { value: C(e.mid) }, edge: { value: C(e.edge) } }
    const tinta = C(e.edge).multiplyScalar(0.2)
    const foco = { value: new THREE.Vector3(0, 4, z0 + TELON) }
    const telon = new THREE.Mesh(new THREE.PlaneGeometry(90, 56), new THREE.ShaderMaterial({
      vertexShader: vTelon, fragmentShader: fTelon,
      uniforms: { ...col, t: { value: 0 }, R: { value: 0 }, noche: { value: e.noche }, luz: { value: new THREE.Vector2(...e.luz) }, star: { value: new THREE.Vector3(...(e.estrella || [0, 0, 0])) } },
    }))
    telon.position.z = TELON; g.add(telon)
    const suelo = new THREE.Mesh(new THREE.PlaneGeometry(90, PASO).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      vertexShader: `varying vec3 w; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`,
      fragmentShader: fSuelo, uniforms: { ...col, foco, vida: { value: 1 } },
    }))
    suelo.position.z = TELON + PASO / 2; g.add(suelo)
    const mSombra = new THREE.ShaderMaterial({
      vertexShader: vSombra, fragmentShader: fSombra, uniforms: { foco, tinta: { value: tinta } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      stencilWrite: true, stencilRef: 0, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.IncrementStencilOp,
    })
    const canto = mezcla(e.mid, e.hot, 0.35).multiplyScalar(0.72)
    const figs = e.figs.map((d, n) => {
      const h = d.h || 0, cara = tinta.clone().lerp(C(e.mid), h)
      const m = new THREE.Mesh(geometria(d.f, d.mate ? 0.4 : 5), [
        new THREE.MeshBasicMaterial({ color: cara, side: THREE.DoubleSide }),
        new THREE.MeshBasicMaterial({ color: h || d.mate ? cara : canto, side: THREE.DoubleSide }),
      ])
      const s = d.s || 1
      m.scale.set(s * (d.flip ? -1 : 1), s, s); m.position.set(d.x || 0, d.y || 0, d.z || 0)
      g.add(m)
      if (!h) {
        const so = new THREE.Mesh(m.geometry, mSombra)
        so.frustumCulled = false; so.renderOrder = 2; m.add(so)
      }
      return { m, d, n }
    })
    // Estrellas que enciende la persona al tocar el cielo
    const pos = new Float32Array(180), nace = new Float32Array(60).fill(-99)
    const eg = new THREE.BufferGeometry()
    eg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); eg.setAttribute('nace', new THREE.BufferAttribute(nace, 1)); eg.setDrawRange(0, 0)
    const estrellas = new THREE.Points(eg, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, px: { value: 1 } },
      vertexShader: `attribute float nace; uniform float t,px; varying float v; void main(){ float a=t-nace; v=.8+.2*sin(t*2.+nace*9.);
        vec4 q=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*q; gl_PointSize=px*(1.+1.6*exp(-a*3.))*smoothstep(0.,.12,a)*620./-q.z; }`,
      fragmentShader: `varying float v; void main(){ vec2 q=(gl_PointCoord-.5)*2.; vec2 b=abs(q); float s=length(q);
        float l=exp(-b.x*22.)*exp(-b.y*3.4)+exp(-b.y*22.)*exp(-b.x*3.4)+exp(-s*s*40.)+.2*exp(-s*5.); gl_FragColor=vec4(vec3(1.,.95,.8)*l*v*smoothstep(1.,.7,s),1.); }`,
    }))
    estrellas.position.z = TELON + 0.05; estrellas.frustumCulled = false; g.add(estrellas)
    return { e, g, suelo, telon, foco, figs, estrellas, cuenta: 0, dist: 8 }
  })

  // Motas de polvo en el haz de luz
  const M = 130, pm = new Float32Array(M * 3).map(() => Math.random())
  const motas = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pm, 3)), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: cam.position }, px: { value: 1 } },
    vertexShader: `uniform float t,px; uniform vec3 c; varying float a; void main(){
      vec3 q=position*vec3(14.,6.,14.); q+=vec3(sin(t*.2+position.y*20.)*.5,t*.09,t*.05); q=mod(q-vec3(c.x,0.,c.z),vec3(14.,6.,14.)); q+=vec3(c.x-7.,0.,c.z-14.);
      vec4 v=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; a=smoothstep(14.,10.,-v.z)*smoothstep(1.,3.,-v.z)*(.4+.6*sin(t+position.x*50.)); gl_PointSize=px*(9.+9.*position.z)/-v.z*2.; }`,
    fragmentShader: `varying float a; void main(){ float s=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(1.,.86,.6)*smoothstep(.5,.1,s)*max(a,0.)*.5,1.); }`,
  }))
  motas.frustumCulled = false; escena.add(motas)

  let alto = 1, ancho = 1
  const CAMY = 1.7
  function medir() {
    ancho = innerWidth; alto = canvas.clientHeight || innerHeight
    const dpr = Math.min(devicePixelRatio || 1, 2)
    gl.setPixelRatio(dpr); gl.setSize(ancho, alto, false)
    cam.aspect = ancho / alto; cam.fov = cam.aspect < 0.8 ? 50 : 38; cam.updateProjectionMatrix()
    const th = Math.tan((cam.fov * Math.PI) / 360) * cam.aspect
    for (const a of actos) {
      a.dist = Math.max(a.e.lejos || 8.6, a.e.ancho / 2 / th + 0.6)
      for (const { m, d } of a.figs) if (d.borde) {
        const vis = th * (a.dist - d.z) * 0.93
        m.position.x = Math.sign(d.x) * Math.min(Math.abs(d.x), Math.max(vis, a.e.ancho * 0.5))
      }
      a.estrellas.material.uniforms.px.value = dpr * (alto / 800)
    }
    motas.material.uniforms.px.value = dpr * (alto / 160)
  }
  medir()

  let P = 0, reloj = 0
  const luzEn = (a) => [a.e.luz[0] + puntero.x * 2.6, Math.max(0.9, a.e.luz[1] + puntero.y * 1.6)]

  function cuadro(meta, dt) {
    reloj += dt
    if (reducido) P = Math.round(Math.max(0, meta - 0.2)); else P += (meta - P) * (1 - Math.exp(-dt * 7))
    P = clamp(P, 0, N - 0.001)
    const i = Math.floor(P), f = P - i, ult = i === N - 1
    // Sin mano que la mueva, la luz se mece sola
    const solo = reducido ? 0 : 1 - puntero.vivo
    const gx = puntero.tx * puntero.vivo + solo * Math.sin(reloj * 0.45) * 0.6, gy = puntero.ty * puntero.vivo + solo * Math.sin(reloj * 0.31) * 0.35
    const k = 1 - Math.exp(-dt * 5)
    puntero.x += (gx - puntero.x) * k; puntero.y += (gy - puntero.y) * k

    const paso = ult ? 0 : suave(0.52, 1, f), sale = ult ? 0 : suave(0.5, 0.74, f), hueco = ult ? 0 : clamp((f - 0.5) / 0.38)
    const a = actos[i], b = actos[i + 1]
    const zA = a.g.position.z + a.dist - (ult ? suave(0, 0.6, f) * 2 : f * 1.1)
    cam.position.z = b ? THREE.MathUtils.lerp(zA, b.g.position.z + b.dist, paso) : zA
    cam.position.x = puntero.x * 0.55; cam.position.y = CAMY - puntero.y * 0.12
    const d = b ? THREE.MathUtils.lerp(a.dist, b.dist, paso) : a.dist, th = Math.tan((cam.fov * Math.PI) / 360)
    const piso = b ? THREE.MathUtils.lerp(a.e.piso || 0.27, b.e.piso || 0.27, paso) : a.e.piso || 0.27
    cam.rotation.set(-(Math.atan(CAMY / d) - Math.atan(th * piso)), puntero.x * 0.035, 0)

    actos.forEach((q, j) => {
      q.g.visible = j === i || j === i + 1
      if (!q.g.visible) return
      const u = q.telon.material.uniforms, [lx, ly] = luzEn(q)
      q.suelo.material.uniforms.vida.value = j === i ? 1 - sale : 1; u.t.value = reloj; u.luz.value.set(lx, ly); u.R.value = j === i ? hueco ** 2.2 * 48 : 0
      q.foco.value.set(lx, Math.max(3.1, ly * 0.55 + 2.7), q.g.position.z + TELON + 0.3)
      q.estrellas.material.uniforms.t.value = reloj
      const prog = j === i ? f : f - 1
      for (const { m, d: o, n } of q.figs) {
        if (o.fijo) { if (o.z < -3) m.position.y = (o.y || 0) - (j === i ? sale * 7 : 0); continue }
        const entra = j === i ? 1 : rebote(clamp((f - 0.55 - n * 0.018) / 0.2))
        let x = o.x || 0, y = (o.y || 0) - (1 - entra) * 5, r = 0
        if (j === i) { y -= sale * 5.4; x += Math.sign(x || 0.01) * sale * 2.4 }
        if (!reducido) {
          if (o.anda) { x += (prog - 0.25) * o.anda; r = Math.sin(reloj * 2.1 + n * 1.7) * 0.014; y += Math.abs(Math.sin(reloj * 2.1 + n)) * 0.025 }
          else if (o.flota) { y += Math.sin(reloj * 0.9) * 0.1; r = Math.sin(reloj * 0.6) * 0.025 }
          else if (!o.quieto) r = Math.sin(reloj * 0.8 + n * 2.3) * 0.012
        }
        m.position.x = x; m.position.y = y; m.rotation.z = r
      }
    })
    motas.material.uniforms.t.value = reloj
    gl.render(escena, cam)
  }

  const rayo = new THREE.Raycaster()
  return {
    cuadro, medir, puntero,
    encender(nx, ny) { // toque en coordenadas -1..1; devuelve true si encendió una estrella
      const a = actos[Math.floor(P)]
      rayo.setFromCamera(new THREE.Vector2(nx, ny), cam)
      const { origin: o, direction: v } = rayo.ray, t = (a.g.position.z + TELON - o.z) / v.z
      const x = o.x + v.x * t, y = o.y + v.y * t
      if (t < 0 || y < 1.6) return false
      const n = a.cuenta++ % 60, g = a.estrellas.geometry
      g.attributes.position.setXYZ(n, x, y, 0); g.attributes.nace.setX(n, reloj)
      g.attributes.position.needsUpdate = g.attributes.nace.needsUpdate = true
      g.setDrawRange(0, Math.min(a.cuenta, 60))
      return true
    },
    luzPantalla() { // centro del pesebre en pantalla, para abrir el destello final
      const a = actos[N - 1], v = new THREE.Vector3(0.1, 0.7, a.g.position.z + 0.5).project(cam)
      return [(v.x + 1) * 50, (1 - v.y) * 50]
    },
  }
}
