// MOTOR — dibuja el campus UDEM en axonométrico (línea gruesa) y anima un ESCENARIO declarativo.
// Determinista: render(t) dibuja el cuadro del segundo t sin depender del cuadro anterior (se puede saltar a
// cualquier punto, exportar cuadro por cuadro y volver a sacar el mismo video).
// No se edita para hacer una animación nueva: se escribe un archivo en escenarios/ (ver LEEME.md).
;(function () {
  'use strict'
  const P = window.PIEL

  // ───────────────────────── utilidades ─────────────────────────
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x)
  const lerp = (a, b, p) => a + (b - a) * p
  const inOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
  const out = (p) => 1 - Math.pow(1 - p, 3)
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
  const rgb = (c, a = 1) => (a >= 1 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`)
  const mixc = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)]
  const BLANCO = [255, 255, 255]
  const fmt = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 })
  const norm = (s) =>
    String(s)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/edificio/g, '')
      .replace(/\by\b/g, '')
      .replace(/[^a-z0-9]/g, '')
  function azar(semilla) {
    let a = semilla >>> 0
    return () => {
      a = (a + 0x6d2b79f5) >>> 0
      let t = a
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }
  const areaPoli = (p) => {
    let s = 0
    for (let i = 0, n = p.length / 2; i < n; i++) {
      const j = (i + 1) % n
      s += p[2 * i] * p[2 * j + 1] - p[2 * j] * p[2 * i + 1]
    }
    return s / 2
  }
  const enPoli = (x, y, p) => {
    let d = false
    for (let i = 0, n = p.length / 2, j = n - 1; i < n; j = i++) {
      const xi = p[2 * i], yi = p[2 * i + 1], xj = p[2 * j], yj = p[2 * j + 1]
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d
    }
    return d
  }
  const enTris = (x, y, t) => {
    for (let i = 0; i < t.length; i += 6) {
      const [ax, ay, bx, by, cx, cy] = [t[i], t[i + 1], t[i + 2], t[i + 3], t[i + 4], t[i + 5]]
      const d1 = (x - bx) * (ay - by) - (ax - bx) * (y - by)
      const d2 = (x - cx) * (by - cy) - (bx - cx) * (y - cy)
      const d3 = (x - ax) * (cy - ay) - (cx - ax) * (y - ay)
      if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) return true
    }
    return false
  }

  // ───────────────────────── rejilla musical ─────────────────────────
  // c9.2y = compás 9, tiempo 2, «y» (medio tiempo después). Duraciones: '2t' (tiempos), '1c' (compases), o segundos.
  function tempo(bpm) {
    const t = 60 / bpm, c = 4 * t
    const pos = (s) => {
      if (typeof s === 'number') return s
      const m = /^c(\d+)(?:\.(\d)(y)?)?$/.exec(String(s).trim())
      if (!m) throw new Error(`Posición inválida: ${s} (usa c9, c9.2 o c9.2y)`)
      return (m[1] - 1) * c + ((m[2] ? +m[2] : 1) - 1) * t + (m[3] ? t / 2 : 0)
    }
    const dur = (s) => {
      if (s == null) return t
      if (typeof s === 'number') return s
      const m = /^([\d.]+)\s*([tc])$/.exec(String(s).trim())
      if (!m) throw new Error(`Duración inválida: ${s} (usa 2t, 1c o segundos)`)
      return +m[1] * (m[2] === 'c' ? c : t)
    }
    const etiqueta = (seg) => {
      const b = Math.floor(seg / c), r = seg - b * c, k = Math.floor(r / t)
      return `c${b + 1}.${k + 1}${r - k * t >= t / 2 - 1e-6 ? 'y' : ''}`
    }
    return { bpm, tiempo: t, compas: c, pos, dur, etiqueta }
  }

  // ───────────────────────── geometría ─────────────────────────
  const NOMBRES = { '11': 'Rectoría', C: 'CRGS', A: 'ESTOA', B: 'CCU', '8': 'Biblioteca', '5 · 6': 'Edificio 5 y 6', Residencias: 'Residencias' }

  function prepararCampus(C) {
    const m = (a) => Float32Array.from(a, (v) => v / 10)
    const outs = C.edificios.map((b) => ({ b, pts: m(b.p), a: Math.abs(areaPoli(m(b.p))) }))
    const predio = outs.filter((o) => !o.b.id).sort((x, y) => y.a - x.a)[0]
    const edificios = []
    for (const o of outs) {
      if (o === predio) continue
      const id = o.b.id
      const nombre = id ? NOMBRES[id] ?? `Edificio ${id}` : ''
      edificios.push(nuevoEdificio({ id: id || `ctx${edificios.length}`, nombre, pts: o.pts, z0: o.b.z0, z1: id ? o.b.z1 : 7, contexto: !id }))
    }
    const porArea = edificios.filter((b) => !b.contexto).sort((x, y) => Math.abs(areaPoli(x.pts)) - Math.abs(areaPoli(y.pts)))
    const espacios = C.espacios.map((s, i) => {
      const tris = m(s.t), b = m(s.b)
      let cx = 0, cy = 0
      for (let k = 0; k < tris.length; k += 2) (cx += tris[k]), (cy += tris[k + 1])
      cx /= tris.length / 2
      cy /= tris.length / 2
      const bordes = []
      for (let k = 0; k < b.length; k += 4) {
        const x0 = b[k], y0 = b[k + 1], x1 = b[k + 2], y1 = b[k + 3]
        const L = Math.hypot(x1 - x0, y1 - y0) || 1
        let nx = (y1 - y0) / L, ny = -(x1 - x0) / L
        if (enTris((x0 + x1) / 2 + nx * 0.08, (y0 + y1) / 2 + ny * 0.08, tris)) (nx = -nx), (ny = -ny)
        bordes.push([x0, y0, x1, y1, nx, ny])
      }
      return { i, e: s.e, nivel: s.n, z: s.z, h: s.h, cat: s.c, grupo: s.g, area: s.a, cuenta: !!s.k, tris, bordes, cx, cy, b: -1 }
    })
    edificios.forEach((b, i) => (b.i = i))
    // reasigna índices (nuevoEdificio no conoce su índice al crearse)
    for (const s of espacios) {
      const ed = porArea.find((x) => enPoli(s.cx, s.cy, x.pts)) ?? porArea.find((x) => x.id.split(' · ').includes(s.e))
      s.b = ed ? ed.i : -1
      if (ed) ed.esp.push(s.i)
    }
    for (const b of edificios) cerrarEdificio(b, espacios)
    const ctx = {}
    for (const [k, v] of Object.entries(C.contexto || {})) ctx[k] = m(v)
    return { espacios, edificios, contexto: ctx, predio: predio ? predio.pts : null }
  }

  // Simplifica un contorno cerrado: Douglas-Peucker (tolerancia en m) y quita quiebres casi rectos
  function simplificar(pts, tol = 1.2, angMin = 10) {
    const p = []
    for (let i = 0; i < pts.length; i += 2) p.push([pts[i], pts[i + 1]])
    if (p.length <= 4) return pts
    const dp = (a, b) => {
      let mx = 0, k = -1
      const [x0, y0] = p[a], [x1, y1] = p[b]
      const L = Math.hypot(x1 - x0, y1 - y0) || 1
      for (let i = a + 1; i < b; i++) {
        const d = Math.abs((x1 - x0) * (y0 - p[i][1]) - (x0 - p[i][0]) * (y1 - y0)) / L
        if (d > mx) (mx = d), (k = i)
      }
      return mx > tol ? [...dp(a, k).slice(0, -1), ...dp(k, b)] : [a, b]
    }
    // el anillo se parte en el vértice más lejano al primero
    let far = 0, dmax = 0
    for (let i = 1; i < p.length; i++) {
      const d = Math.hypot(p[i][0] - p[0][0], p[i][1] - p[0][1])
      if (d > dmax) (dmax = d), (far = i)
    }
    p.push(p[0])
    const idx = [...dp(0, far).slice(0, -1), ...dp(far, p.length - 1).slice(0, -1)]
    const q = idx.map((i) => p[i])
    // quita vértices donde el contorno casi no gira
    let cambio = true
    while (cambio && q.length > 4) {
      cambio = false
      for (let i = 0; i < q.length; i++) {
        const a = q[(i - 1 + q.length) % q.length], b = q[i], c = q[(i + 1) % q.length]
        let d = Math.abs(Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0])) * (180 / Math.PI)
        if (d > 180) d = 360 - d
        if (d < angMin) {
          q.splice(i, 1)
          cambio = true
          break
        }
      }
    }
    return Float32Array.from(q.flat())
  }

  function nuevoEdificio({ id, nombre, pts: pts0, z0, z1, contexto = false, nuevo = false }) {
    const pts = nuevo ? pts0 : simplificar(pts0)
    let cx = 0, cy = 0
    const n = pts.length / 2
    for (let i = 0; i < n; i++) (cx += pts[2 * i]), (cy += pts[2 * i + 1])
    const ccw = areaPoli(pts) > 0
    const lados = []
    const convexo = []
    for (let i = 0; i < n; i++) {
      const h = (i - 1 + n) % n, j = (i + 1) % n
      const cr = (pts[2 * i] - pts[2 * h]) * (pts[2 * j + 1] - pts[2 * i + 1]) - (pts[2 * i + 1] - pts[2 * h + 1]) * (pts[2 * j] - pts[2 * i])
      convexo.push(ccw ? cr > 0 : cr < 0)
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      const x0 = pts[2 * i], y0 = pts[2 * i + 1], x1 = pts[2 * j], y1 = pts[2 * j + 1]
      const L = Math.hypot(x1 - x0, y1 - y0) || 1
      const s = ccw ? 1 : -1
      lados.push([x0, y0, x1, y1, (s * (y1 - y0)) / L, (-s * (x1 - x0)) / L])
    }
    return { i: -1, id, nombre, clave: norm(nombre || id), alias: [norm(id), norm(nombre)], pts, lados, convexo, z0, z1, cx: cx / n, cy: cy / n, esp: [], contexto, nuevo, niveles: 1, caja: true }
  }

  function cerrarEdificio(b, espacios) {
    if (!b.esp.length) return
    const niveles = new Set(b.esp.map((i) => espacios[i].z))
    b.niveles = niveles.size
    const zs = [...niveles].sort((x, y) => x - y)
    for (const i of b.esp) espacios[i].rango = zs.indexOf(espacios[i].z)
    // la caja de línea gruesa solo si los espacios llenan su contorno; si no (ESTOA), solo la huella
    const lleno = b.esp.reduce((t, i) => t + espacios[i].area, 0) / (Math.abs(areaPoli(b.pts)) * b.niveles)
    // contornos enormes (ESTOA incluye jardines y plazas): solo la huella, sin caja de línea
    b.caja = Math.abs(areaPoli(b.pts)) < 10000
    b.lleno = lleno
    b.z0 = Math.min(...b.esp.map((i) => espacios[i].z))
    b.z1 = Math.max(...b.esp.map((i) => espacios[i].z + espacios[i].h))
  }

  // ───────────────────────── escenario → acciones compiladas ─────────────────────────
  function compilar(G, E, T) {
    const buscar = (ref) => {
      const k = norm(ref)
      const b = G.edificios.find((x) => !x.contexto && (x.clave === k || x.alias.includes(k)))
      if (!b) throw new Error(`Edificio no encontrado en el escenario: «${ref}»`)
      return b
    }
    const lista = (refs) => (refs === 'todos' || refs == null ? G.edificios.filter((b) => !b.contexto && !b.nuevo) : refs.map(buscar))
    // categoría vigente de cada espacio (las acciones «mix» la cambian)
    const catVigente = G.espacios.map((s) => s.cat)
    const acciones = []
    const titulos = []
    let fichaPrev = null
    const ordenFicha = {}

    // primero se construyen los edificios nuevos (para que todo lo demás los encuentre)
    for (const a of E.acciones) if (a.tipo === 'edificioNuevo') construirNuevo(G, a, catVigente)

    for (const a0 of E.acciones) {
      const a = { ...a0, t0: T.pos(a0.en), d: T.dur(a0.dura) }
      a.t1 = a.t0 + a.d
      switch (a.tipo) {
        case 'titulo':
          titulos.push(a)
          break
        case 'colorear':
        case 'resaltar':
        case 'apagar':
        case 'encender':
        case 'etiquetas':
        case 'aparecer':
          a.eds = lista(a.edificios ?? (a.tipo === 'apagar' ? null : a.edificios))
          if (a.tipo === 'apagar') a.dejar = new Set(lista(a.dejar || []).map((b) => b.i))
          if (a.tipo === 'colorear') a.paleta = a.por === 'grupo' ? P.grupos : a.por === 'categoria' ? P.categorias : null
          if (a.tipo === 'resaltar') a.set = a.categorias ? new Set(a.categorias) : null
          if (a.tipo === 'colorear' && a.por === 'categoria') a.cats = catVigente.slice()
          break
        case 'camara': {
          const eds = a.encuadre && a.encuadre !== 'todos' ? lista(a.encuadre) : null
          const extra = [...(a.extra || [])]
          if (a.perimetro) {
            const per = acciones.find((x) => x.tipo === 'perimetro' && x.id === a.perimetro)
            if (!per) throw new Error(`La cámara pide el perímetro «${a.perimetro}», que debe declararse antes en la lista`)
            for (let i = 0; i < per.pts.length; i += 2) extra.push([per.pts[i], per.pts[i + 1]])
          }
          a.objetivo = encuadre(G, eds, extra, a.zona || 'izquierda', a.azimut ?? P.camara.azimut, a.elevacion ?? P.camara.elevacion, a.zoom ?? 1)
          break
        }
        case 'mix': {
          const eds = new Set(lista(a.edificios).map((b) => b.i))
          const cand = G.espacios.filter((s) => eds.has(s.b) && s.cuenta)
          a.cambios = repartir(cand, a.objetivo, a.semilla ?? 7, catVigente)
          for (const [i, c] of a.cambios) catVigente[i] = c
          a.cats = catVigente.slice()
          break
        }
        case 'ficha': {
          const items = datosFicha(G, a, lista, catVigente)
          const key = a.por || 'datos'
          if (!ordenFicha[key]) ordenFicha[key] = items.map((x) => x.k)
          const orden = ordenFicha[key]
          items.sort((x, y) => (orden.indexOf(x.k) + 999) % 999 - (orden.indexOf(y.k) + 999) % 999)
          a.items = items
          a.prev = fichaPrev && !fichaPrev.salida ? fichaPrev : null
          fichaPrev = a
          break
        }
        case 'fichaSale':
          if (fichaPrev) fichaPrev.salida = a.t0
          break
        case 'perimetro': {
          if (a.vertices) a.pts = a.vertices.flat()
          else {
            const pts = []
            for (const b of lista(a.abraza)) for (let i = 0; i < b.pts.length; i += 2) pts.push([b.pts[i], b.pts[i + 1]])
            for (const p of a.extra || []) pts.push(p)
            a.pts = a.forma === 'casco' ? casco(pts, a.margen ?? 12) : trianguloMinimo(pts, a.margen ?? 12)
          }
          break
        }
        case 'lote':
          a.pts = a.rect ? [a.rect[0], a.rect[1], a.rect[2], a.rect[1], a.rect[2], a.rect[3], a.rect[0], a.rect[3]] : a.vertices.flat()
          break
        case 'edificioNuevo':
          a.b = buscar(a.nombre)
          break
        case 'hub':
          a.eds = lista(a.edificios)
          break
        case 'leyenda':
          break
        default:
          throw new Error(`Acción desconocida: ${a.tipo}`)
      }
      acciones.push(a)
    }
    titulos.forEach((a, k) => {
      a.n = k + 1
      a.salida = titulos[k + 1] ? titulos[k + 1].t0 - 2 * T.tiempo : Infinity
    })
    const fin = E.duracion ? T.pos(E.duracion) : Math.max(...acciones.map((a) => a.t1))
    return { acciones, nTitulos: titulos.length, duracion: fin }
  }

  // Triángulo de área mínima que contiene los puntos (por rectas de apoyo), separado «margen» metros
  function trianguloMinimo(pts, margen) {
    const memo = new Map()
    const apoyo = (th) => {
      const k = Math.round(th * 1e6)
      if (memo.has(k)) return memo.get(k)
      const c = Math.cos(th), s = Math.sin(th)
      let h = -Infinity
      for (const [x, y] of pts) h = Math.max(h, x * c + y * s)
      memo.set(k, h + margen)
      return h + margen
    }
    const corte = (t1, t2) => {
      const h1 = apoyo(t1), h2 = apoyo(t2)
      const a = Math.cos(t1), b = Math.sin(t1), c = Math.cos(t2), d = Math.sin(t2)
      const det = a * d - b * c
      return [(h1 * d - b * h2) / det, (a * h2 - h1 * c) / det]
    }
    const area = ([x0, y0], [x1, y1], [x2, y2]) => Math.abs((x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)) / 2
    const R = Math.PI / 180
    let mejor = null, min = Infinity
    const probar = (a1, a2, a3) => {
      if (a2 - a1 >= 180 || a3 - a2 >= 180 || a1 + 360 - a3 >= 180) return
      const v = [corte(a1 * R, a2 * R), corte(a2 * R, a3 * R), corte(a3 * R, a1 * R)]
      const A = area(...v)
      const per = Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]) + Math.hypot(v[1][0] - v[2][0], v[1][1] - v[2][1]) + Math.hypot(v[2][0] - v[0][0], v[2][1] - v[0][1])
      const delgado = (per * per) / (12 * Math.sqrt(3) * A) // 1 = equilátero
      const costo = A * Math.pow(delgado, 2.2)
      if (costo < min) (min = costo), (mejor = [a1, a2, a3, v])
    }
    for (let a1 = 0; a1 < 120; a1 += 3) for (let a2 = a1 + 3; a2 < a1 + 180; a2 += 3) for (let a3 = a2 + 3; a3 < a1 + 360; a3 += 3) probar(a1, a2, a3)
    const [b1, b2, b3] = mejor
    for (let d1 = -3; d1 <= 3; d1 += 0.25) for (let d2 = -3; d2 <= 3; d2 += 0.25) for (let d3 = -3; d3 <= 3; d3 += 0.25) probar(b1 + d1, b2 + d2, b3 + d3)
    return mejor[3].flat()
  }

  // Casco convexo con margen (para perímetros que no son triángulo)
  function casco(pts, margen) {
    const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1])
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    const lo = [], hi = []
    for (const q of p) {
      while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop()
      lo.push(q)
    }
    for (const q of p.reverse()) {
      while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop()
      hi.push(q)
    }
    const h = lo.slice(0, -1).concat(hi.slice(0, -1))
    let cx = 0, cy = 0
    for (const [x, y] of h) (cx += x), (cy += y)
    cx /= h.length
    cy /= h.length
    return h.flatMap(([x, y]) => {
      const L = Math.hypot(x - cx, y - cy) || 1
      return [x + ((x - cx) / L) * margen, y + ((y - cy) / L) * margen]
    })
  }

  // Encuadre: centro y zoom para que los edificios (y puntos extra) quepan en la zona de la pantalla
  function encuadre(G, eds, extra, zona, az, el, zoomExtra) {
    const W = P.lienzo.ancho, H = P.lienzo.alto
    const pts = []
    const lista = eds || G.edificios.filter((b) => !b.nuevo)
    for (const b of lista) for (let i = 0; i < b.pts.length; i += 2) pts.push([b.pts[i], b.pts[i + 1], b.z1 || 0])
    for (const p of extra) pts.push([p[0], p[1], 0])
    if (!eds && G.predio) for (let i = 0; i < G.predio.length; i += 2) pts.push([G.predio[i], G.predio[i + 1], 0])
    const cam = { cx: 0, cy: 0, zoom: 1, az, el }
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
    for (const [x, y, z] of pts) {
      const [u, v] = proyectar(cam, x, y, z, 0, 0)
      x0 = Math.min(x0, u), x1 = Math.max(x1, u), y0 = Math.min(y0, v), y1 = Math.max(y1, v)
    }
    // zona disponible (la ficha vive a la derecha)
    const caja = zona === 'centro' ? [P.margen, 200, W - P.margen, H - 120] : [40, 170, P.ficha.x - 40, H - 110]
    const zoom = Math.min((caja[2] - caja[0]) / (x1 - x0), (caja[3] - caja[1]) / (y1 - y0)) * zoomExtra
    // centro en coordenadas de mundo: se busca el punto del mundo que cae en el centro de la caja
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 // en pantalla con zoom 1 y origen 0
    const r = (az * Math.PI) / 180, se = Math.sin((el * Math.PI) / 180)
    // invertir la proyección en el plano z=0: u = x ca - y sa ; -(v se) = my  → v = -my / se
    const u = mx, v = -my / se
    const ca = Math.cos(r), sa = Math.sin(r)
    const wx = u * ca + v * sa, wy = -u * sa + v * ca
    // desplazar para que el centro de la caja (no el de la pantalla) reciba ese punto
    const dx = ((caja[0] + caja[2]) / 2 - W / 2) / zoom, dy = ((caja[1] + caja[3]) / 2 - H / 2) / zoom
    const vx = -dx, vy = dy / se // desplazamiento en (u, v)
    return { cx: wx + vx * ca + vy * sa, cy: wy - vx * sa + vy * ca, zoom, az, el }
  }

  function proyectar(cam, x, y, z, W = P.lienzo.ancho / 2, H = P.lienzo.alto / 2) {
    const r = (cam.az * Math.PI) / 180, e = (cam.el * Math.PI) / 180
    const ca = Math.cos(r), sa = Math.sin(r)
    const dx = x - cam.cx, dy = y - cam.cy
    const u = dx * ca - dy * sa, v = dx * sa + dy * ca
    return [W + cam.zoom * u, H - cam.zoom * (v * Math.sin(e) + z * P.camara.exagerarZ * Math.cos(e)), v]
  }

  // Reparte categorías nuevas entre espacios existentes hasta acercarse al mix objetivo (por área). Determinista.
  function repartir(cand, objetivo, semilla, catVigente) {
    const rnd = azar(semilla)
    const orden = cand.map((s) => [s, rnd()]).sort((a, b) => a[1] - b[1]).map((x) => x[0])
    const total = cand.reduce((t, s) => t + s.area, 0)
    const meta = Object.fromEntries(Object.entries(objetivo).map(([c, p]) => [c, (p / 100) * total]))
    const lleva = Object.fromEntries(Object.keys(objetivo).map((c) => [c, 0]))
    // 1) los espacios que ya son de una categoría del mix la conservan mientras quepa
    const pendientes = []
    for (const s of orden.sort((a, b) => b.area - a.area)) {
      const c = catVigente[s.i]
      if (c in meta && lleva[c] + s.area <= meta[c] * 1.02) lleva[c] += s.area
      else pendientes.push(s)
    }
    // 2) el resto va a la categoría con más déficit
    const cambios = []
    for (const s of pendientes) {
      let mejor = null, d = -Infinity
      for (const c in meta) if (meta[c] - lleva[c] > d) (d = meta[c] - lleva[c]), (mejor = c)
      lleva[mejor] += s.area
      if (mejor !== catVigente[s.i]) cambios.push([s.i, mejor, rnd()])
    }
    return cambios
  }

  function datosFicha(G, a, lista, catVigente) {
    if (a.datos) return Object.entries(a.datos).map(([k, v]) => ({ k, v, color: a.colores?.[k] ?? P.categorias[k] ?? P.grupos[k] ?? P.neutro }))
    const eds = new Set(lista(a.edificios).map((b) => b.i))
    const m = new Map()
    for (const s of G.espacios) {
      if (!s.cuenta || !eds.has(s.b)) continue
      const k = a.por === 'grupo' ? s.grupo : catVigente[s.i]
      m.set(k, (m.get(k) || 0) + s.area)
    }
    const pal = a.por === 'grupo' ? P.grupos : P.categorias
    return [...m.entries()].sort((x, y) => y[1] - x[1]).map(([k, v]) => ({ k, v, color: pal[k] ?? P.neutro }))
  }

  // Edificio nuevo: huella rectangular girada, niveles con «cuartos» repartidos según su programa.
  function construirNuevo(G, a, catVigente) {
    const [cx, cy] = a.centro, w = a.ancho, d = a.fondo, r = ((a.giro || 0) * Math.PI) / 180
    const ca = Math.cos(r), sa = Math.sin(r)
    const P2 = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca]
    const esq = [P2(-w / 2, -d / 2), P2(w / 2, -d / 2), P2(w / 2, d / 2), P2(-w / 2, d / 2)]
    const hN = a.alturaNivel || 3.5
    const b = nuevoEdificio({ id: a.id || 'nuevo', nombre: a.nombre, pts: Float32Array.from(esq.flat()), z0: 0, z1: hN * a.programa.length, nuevo: true })
    b.i = G.edificios.length
    G.edificios.push(b)
    const rnd = azar(a.semilla ?? 11)
    a.programa.forEach((nivel, k) => {
      // un pasillo central a lo largo; cuartos a ambos lados, anchos proporcionales al programa del nivel
      const total = nivel.reduce((t, x) => t + x.pct, 0)
      const piezas = []
      for (const x of nivel) {
        const n = Math.max(1, Math.round((x.pct / total) * 6))
        for (let j = 0; j < n; j++) piezas.push({ cat: x.cat, pct: x.pct / n })
      }
      // alterna lados para que el color se reparta
      const lados = [[], []]
      piezas.forEach((p, j) => lados[j % 2].push(p))
      const pas = Math.min(3, d * 0.16)
      lados.forEach((fila, lado) => {
        const tot = fila.reduce((t, p) => t + p.pct, 0)
        let u = -w / 2
        for (const p of fila) {
          const du = (p.pct / tot) * w
          const v0 = lado ? pas / 2 : -d / 2, v1 = lado ? d / 2 : -pas / 2
          const q = [P2(u, v0), P2(u + du, v0), P2(u + du, v1), P2(u, v1)]
          const tris = Float32Array.from([...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]])
          const bordes = []
          for (let e = 0; e < 4; e++) {
            const [x0, y0] = q[e], [x1, y1] = q[(e + 1) % 4]
            const L = Math.hypot(x1 - x0, y1 - y0) || 1
            let nx = (y1 - y0) / L, ny = -(x1 - x0) / L
            if (enTris((x0 + x1) / 2 + nx * 0.08, (y0 + y1) / 2 + ny * 0.08, tris)) (nx = -nx), (ny = -ny)
            bordes.push([x0, y0, x1, y1, nx, ny])
          }
          const s = { i: G.espacios.length, e: b.id, nivel: k, rango: k, z: k * hN, h: hN, cat: p.cat, grupo: 'Sin grupo', area: du * (v1 - v0), cuenta: false, tris, bordes, cx: (q[0][0] + q[2][0]) / 2, cy: (q[0][1] + q[2][1]) / 2, b: b.i, nuevo: true }
          G.espacios.push(s)
          catVigente.push(p.cat)
          b.esp.push(s.i)
          u += du
        }
      })
      rnd()
    })
    b.niveles = a.programa.length
    b.caja = true
  }

  // ───────────────────────── estado en el segundo t ─────────────────────────
  function estado(M, t) {
    const { G, C, T } = M
    const ne = G.edificios.length, ns = G.espacios.length
    const S = {
      t,
      cam: { ...M.camara0 },
      ctx: 0,
      sube: new Float32Array(ne),
      on: new Float32Array(ne).fill(1),
      col: new Array(ns),
      dim: new Float32Array(ns),
      etq: new Float32Array(ne),
      color: new Float32Array(ne),
      titulo: null,
      ficha: null,
      resalte: null,
      leyenda: null,
      perims: [],
      lotes: [],
      hub: null,
    }
    const neutro = hex(P.neutro)
    for (let i = 0; i < ns; i++) S.col[i] = G.espacios[i].nuevo ? hex(P.categorias[G.espacios[i].cat] ?? P.neutro) : neutro
    for (const b of G.edificios) if (b.nuevo) S.color[b.i] = 1

    for (const a of C.acciones) {
      if (t < a.t0) continue
      const p = clamp((t - a.t0) / (a.d || 1e-6))
      APLICAR[a.tipo](S, a, p, t, M)
    }
    return S
  }

  const escalon = (a, k, n, t, ventana) => {
    // progreso del elemento k de n, escalonados dentro de la acción; cada uno dura «ventana» de la duración
    const w = ventana ?? Math.min(1, 2.2 / Math.max(1, n))
    const ini = n > 1 ? (k / (n - 1)) * (1 - w) : 0
    return inOut(clamp(((t - a.t0) / (a.d || 1e-6) - ini) / w))
  }

  const APLICAR = {
    titulo(S, a, p, t, M) {
      const entra = out(clamp((t - a.t0) / (1.5 * M.T.tiempo)))
      const sale = t > a.salida ? inOut(clamp((t - a.salida) / (1.5 * M.T.tiempo))) : 0
      S.titulo = { texto: a.texto, n: a.n, total: M.C.nTitulos, entra, sale }
    },
    aparecer(S, a, p, t, M) {
      S.ctx = inOut(clamp(((t - a.t0) / a.d) * 2.2))
      for (const b of M.G.edificios) if (b.contexto) S.sube[b.i] = inOut(clamp(((t - a.t0) / a.d) * 1.6 - 0.25))
      const eds = [...a.eds].sort((x, y) => proyectar(S.cam, y.cx, y.cy, 0)[2] - proyectar(S.cam, x.cx, x.cy, 0)[2])
      eds.forEach((b, k) => (S.sube[b.i] = Math.max(S.sube[b.i], escalon(a, k, eds.length, t, 0.42))))
    },
    etiquetas(S, a, p) {
      const v = a.mostrar === false ? 0 : 1
      for (const b of a.eds) S.etq[b.i] = lerp(S.etq[b.i], v, inOut(p))
    },
    colorear(S, a, p, t, M) {
      const eds = a.eds.filter((b) => S.on[b.i] > 0.01 || a.edificios)
      eds.forEach((b, k) => {
        const q = escalon(a, k, eds.length, t, 0.5)
        if (q <= 0) return
        S.color[b.i] = lerp(S.color[b.i], a.por === 'neutro' ? 0 : 1, q)
        for (const i of b.esp) {
          const s = M.G.espacios[i]
          const c = a.por === 'neutro' ? P.neutro : a.por === 'grupo' ? a.paleta[s.grupo] : a.paleta[a.cats[i]]
          S.col[i] = mixc(S.col[i], hex(c ?? P.neutro), q)
        }
      })
      if (a.por !== 'neutro') S.leyenda = { por: a.por, alfa: inOut(clamp(p * 2 - 0.6)), eds: a.eds }
      else if (S.leyenda) S.leyenda.alfa *= 1 - inOut(p)
    },
    apagar(S, a, p, t) {
      const eds = a.eds.filter((b) => !a.dejar.has(b.i))
      eds.forEach((b, k) => (S.on[b.i] = lerp(S.on[b.i], 0, escalon(a, k, eds.length, t, 0.55))))
    },
    encender(S, a, p, t) {
      a.eds.forEach((b, k) => (S.on[b.i] = lerp(S.on[b.i], 1, escalon(a, k, a.eds.length, t, 0.55))))
    },
    camara(S, a, p) {
      const q = inOut(p)
      for (const k of ['cx', 'cy', 'zoom', 'az', 'el']) S.cam[k] = lerp(S.cam[k], a.objetivo[k], q)
    },
    resaltar(S, a, p, t, M) {
      const q = inOut(p)
      const eds = new Set(a.eds.map((b) => b.i))
      const cats = M.catsEn(t)
      for (const s of M.G.espacios) {
        if (!eds.has(s.b)) continue
        const dentro = !a.set || a.set.has(cats[s.i])
        S.dim[s.i] = lerp(S.dim[s.i], dentro ? 0 : 1, q)
      }
      S.resalte = { set: a.set, q: a.set ? q : 1 - q, prev: S.resalte }
    },
    mix(S, a, p, t, M) {
      for (const [i, c, r] of a.cambios) {
        const q = inOut(clamp(((t - a.t0) / a.d - r * 0.72) / 0.28))
        if (q > 0) S.col[i] = mixc(S.col[i], hex(P.categorias[c] ?? P.neutro), q)
      }
    },
    ficha(S, a, p, t, M) {
      const q = inOut(p)
      const prev = a.prev ? new Map(a.prev.items.map((x) => [x.k, x])) : null
      const keys = new Set([...a.items.map((x) => x.k), ...(prev ? prev.keys() : [])])
      const actual = new Map(a.items.map((x) => [x.k, x]))
      const items = [...keys].map((k) => {
        const n = actual.get(k), o = prev?.get(k)
        return { k, label: (a.etiquetas && a.etiquetas[k]) || k, color: (n || o).color, v: lerp(o ? o.v : 0, n ? n.v : 0, q) }
      })
      items.sort((x, y) => {
        const ix = a.items.findIndex((z) => z.k === x.k), iy = a.items.findIndex((z) => z.k === y.k)
        return (ix < 0 ? 99 : ix) - (iy < 0 ? 99 : iy)
      })
      const entra = a.prev ? 1 : out(clamp((t - a.t0) / (2 * M.T.tiempo)))
      const sale = a.salida != null && t >= a.salida ? inOut(clamp((t - a.salida) / (2 * M.T.tiempo))) : 0
      const tit = a.prev && q < 0.5 ? { titulo: a.prev.titulo, sub: a.prev.sub, pastilla: a.prev.pastilla } : a
      const cambio = a.prev && a.prev.titulo !== a.titulo ? Math.abs(q - 0.5) * 2 : 1
      S.ficha = { titulo: tit.titulo, sub: tit.sub, pastilla: tit.pastilla, unidad: a.unidad || 'm2', items, entra, sale, cambio }
    },
    fichaSale() {},
    perimetro(S, a, p, t, M) {
      S.perims.push({ id: a.id, pts: a.pts, p: inOut(p), grosor: P.linea.perimetro, etiqueta: a.etiqueta })
    },
    lote(S, a, p) {
      S.lotes.push({ pts: a.pts, p: inOut(p), etiqueta: a.etiqueta, lleno: 0 })
    },
    edificioNuevo(S, a, p, t, M) {
      S.sube[a.b.i] = clamp(p)
      S.etq[a.b.i] = inOut(clamp(p * 3 - 2))
      for (const l of S.lotes) l.lleno = Math.max(l.lleno, inOut(clamp(p * 4)))
    },
    hub(S, a, p, t, M) {
      S.hub = { eds: a.eds, p, etiqueta: a.etiqueta || 'HUB', t0: a.t0, d: a.d }
      const q = inOut(clamp((t - a.t0 - 8 * M.T.tiempo) / (1.5 * M.T.tiempo)))
      for (const pr of S.perims) pr.grosor = lerp(P.linea.perimetro, P.linea.perimetro * 1.7, q)
    },
    leyenda(S, a, p) {
      if (a.ocultar && S.leyenda) S.leyenda.alfa *= 1 - inOut(p)
    },
  }

  // ───────────────────────── dibujo ─────────────────────────
  function dibujar(M, ctx, t) {
    const S = estado(M, t)
    const { G } = M
    const W = P.lienzo.ancho, H = P.lienzo.alto
    ctx.save()
    ctx.fillStyle = P.lienzo.fondo
    ctx.fillRect(0, 0, W, H)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    const pr = (x, y, z = 0) => proyectar(S.cam, x, y, z)

    // 1) contexto (calles, banquetas, verde, límite) con barrido de izquierda a derecha
    if (S.ctx > 0) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, W * S.ctx, H)
      ctx.clip()
      for (const capa of ['verde', 'banquetas', 'vialidad', 'edificios', 'limite']) {
        const seg = G.contexto[capa]
        if (!seg) continue
        ctx.strokeStyle = P.contexto[capa]
        ctx.lineWidth = P.linea.contexto * (capa === 'limite' ? 1.6 : 1)
        ctx.beginPath()
        for (let i = 0; i < seg.length; i += 4) {
          const a = pr(seg[i], seg[i + 1]), b = pr(seg[i + 2], seg[i + 3])
          ctx.moveTo(a[0], a[1])
          ctx.lineTo(b[0], b[1])
        }
        ctx.stroke()
      }
      ctx.restore()
    }

    // 2) lotes y perímetros en el piso (los edificios los tapan)
    for (const l of S.lotes) dibujarLote(ctx, l, pr)
    for (const p of S.perims) dibujarPerimetro(ctx, p, pr, false)

    // 3) edificios de atrás hacia adelante
    const orden = G.edificios.filter((b) => S.sube[b.i] > 0).map((b) => [b, pr(b.cx, b.cy)[2]]).sort((x, y) => y[1] - x[1])
    for (const [b] of orden) dibujarEdificio(ctx, M, S, b, pr)

    // 4) sobre todo: perímetro con etiqueta, HUB, etiquetas de edificios
    for (const p of S.perims) dibujarPerimetro(ctx, p, pr, true)
    const etq = colocarEtiquetas(ctx, M, S, pr, orden)
    if (S.hub) dibujarHub(ctx, M, S, pr, etq)
    for (const e of etq) dibujarEtiqueta(ctx, e, S)

    // 5) capa de interfaz
    dibujarTitulo(ctx, M, S)
    if (S.ficha) dibujarFicha(ctx, M, S)
    if (S.leyenda && S.leyenda.alfa > 0.01) dibujarLeyenda(ctx, M, S)
    ctx.restore()
    return S
  }

  function dibujarEdificio(ctx, M, S, b, pr) {
    const G = M.G
    const sube = S.sube[b.i]
    const on = b.contexto ? 0 : S.on[b.i]
    const nN = Math.max(1, b.niveles)
    const tinta = hex(P.tinta), gris = hex(P.tinta3)
    // huella en el piso
    ctx.fillStyle = rgb(mixc(BLANCO, hex(P.huella), (0.5 + 0.5 * on) * clamp(sube * 3)))
    poli(ctx, b.pts, (x, y) => pr(x, y, b.contexto ? 0 : b.z0))
    ctx.fill()

    if (b.contexto) {
      // volumen de contexto: caja blanca de línea gris
      solido(ctx, b, 0, b.z1 * sube, pr, S.cam, P.tinta3, P.linea.apagado, 1)
      return
    }
    // vidrio: 0 = sólido blanco (sin datos o apagado), 1 = se ven los espacios con su color
    const vidrio = b.caja ? on * S.color[b.i] : 1
    // espacios por nivel, de abajo hacia arriba y de atrás hacia adelante
    const esp = b.esp.map((i) => G.espacios[i])
    esp.sort((x, y) => x.z - y.z || pr(y.cx, y.cy)[2] - pr(x.cx, x.cy)[2])
    const r = (S.cam.az * Math.PI) / 180, ca = Math.cos(r), sa = Math.sin(r)
    for (const s of vidrio > 0.01 ? esp : []) {
      const k = s.rango ?? 0
      const f = clamp(sube * nN - k) // este nivel crece de 0 a 1
      if (f <= 0) continue
      const z0 = s.z, z1 = s.z + Math.max(0.05, (s.h - 0.45) * inOut(f))
      let c = S.col[s.i]
      if (S.dim[s.i] > 0) c = mixc(c, BLANCO, S.dim[s.i] * 0.8)
      c = mixc(BLANCO, c, on)
      // muros visibles
      for (const [x0, y0, x1, y1, nx, ny] of s.bordes) {
        const nv = nx * sa + ny * ca
        if (nv >= -0.02) continue
        const nu = nx * ca - ny * sa
        const luz = lerp(0.97, 0.86 + 0.07 * nu, on * (1 - S.dim[s.i] * 0.6))
        const a = pr(x0, y0, z0), bb = pr(x1, y1, z0), cc = pr(x1, y1, z1), d = pr(x0, y0, z1)
        ctx.fillStyle = rgb([c[0] * luz, c[1] * luz, c[2] * luz])
        ctx.beginPath()
        ctx.moveTo(a[0], a[1]), ctx.lineTo(bb[0], bb[1]), ctx.lineTo(cc[0], cc[1]), ctx.lineTo(d[0], d[1])
        ctx.closePath()
        ctx.fill()
      }
      // tapa
      ctx.fillStyle = rgb(c)
      ctx.beginPath()
      for (let i = 0; i < s.tris.length; i += 6) {
        const a = pr(s.tris[i], s.tris[i + 1], z1), bb = pr(s.tris[i + 2], s.tris[i + 3], z1), cc = pr(s.tris[i + 4], s.tris[i + 5], z1)
        ctx.moveTo(a[0], a[1]), ctx.lineTo(bb[0], bb[1]), ctx.lineTo(cc[0], cc[1]), ctx.closePath()
      }
      ctx.fill()
      // bordes de la tapa
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'
      ctx.lineWidth = P.linea.espacio * clamp(S.cam.zoom / 4, 0.7, 1.3)
      ctx.beginPath()
      for (const [x0, y0, x1, y1] of s.bordes) {
        const a = pr(x0, y0, z1), bb = pr(x1, y1, z1)
        ctx.moveTo(a[0], a[1]), ctx.lineTo(bb[0], bb[1])
      }
      ctx.stroke()
    }
    // la línea gruesa: la envolvente del edificio
    const zTop = b.z0 + (b.z1 - b.z0) * clamp(sube)
    const col = rgb(mixc(gris, tinta, on))
    const ancho = lerp(P.linea.apagado, P.linea.envolvente, on)
    if (b.caja) {
      if (vidrio < 0.99) solido(ctx, b, b.z0, zTop, pr, S.cam, col, ancho, 1 - vidrio)
      // vidrio: los muros velan un poco los espacios de atrás y tapan sus propias líneas ocultas
      if (vidrio > 0.01) solido(ctx, b, b.z0, zTop, pr, S.cam, col, ancho, vidrio, 0.38)
    } else {
      ctx.strokeStyle = col
      ctx.lineWidth = ancho
      poli(ctx, b.pts, (x, y) => pr(x, y, b.z0))
      ctx.stroke()
    }
  }

  // Caja de línea: base visible, aristas verticales de la silueta y la tapa completa. relleno = muros opacos.
  function cajaLinea(ctx, b, z0, z1, pr, color, ancho, cam, relleno) {
    const r = (cam.az * Math.PI) / 180, ca = Math.cos(r), sa = Math.sin(r)
    const vis = b.lados.map(([, , , , nx, ny]) => nx * sa + ny * ca < 0)
    if (relleno) {
      ctx.fillStyle = relleno
      b.lados.forEach(([x0, y0, x1, y1], k) => {
        if (!vis[k]) return
        const a = pr(x0, y0, z0), bb = pr(x1, y1, z0), c = pr(x1, y1, z1), d = pr(x0, y0, z1)
        ctx.beginPath()
        ctx.moveTo(a[0], a[1]), ctx.lineTo(bb[0], bb[1]), ctx.lineTo(c[0], c[1]), ctx.lineTo(d[0], d[1])
        ctx.closePath()
        ctx.fill()
      })
      ctx.fillStyle = '#FFFFFF'
      poli(ctx, b.pts, (x, y) => pr(x, y, z1))
      ctx.fill()
    }
    ctx.strokeStyle = color
    ctx.lineWidth = ancho
    ctx.beginPath()
    const n = b.lados.length
    b.lados.forEach(([x0, y0, x1, y1], k) => {
      if (vis[k]) {
        const a = pr(x0, y0, z0), bb = pr(x1, y1, z0)
        ctx.moveTo(a[0], a[1]), ctx.lineTo(bb[0], bb[1])
      }
      // vértice de silueta: entre un lado visible y uno oculto (o entre lados visibles con quiebre fuerte)
      const prev = (k - 1 + n) % n
      if (b.convexo[k] && (vis[k] !== vis[prev] || (vis[k] && vis[prev] && esquina(b.lados[prev], b.lados[k])))) {
        const a = pr(x0, y0, z0), c = pr(x0, y0, z1)
        ctx.moveTo(a[0], a[1]), ctx.lineTo(c[0], c[1])
      }
    })
    ctx.stroke()
    ctx.beginPath()
    poli(ctx, b.pts, (x, y) => pr(x, y, z1))
    ctx.stroke()
  }
  const esquina = (l1, l2) => l1[4] * l2[4] + l1[5] * l2[5] < 0.85

  // Sólido blanco con línea: muros visibles de atrás hacia adelante (cada uno tapa las líneas que quedan detrás),
  // aristas verticales solo en quiebres reales, y la tapa al final. Así no hay líneas ocultas a la vista.
  function solido(ctx, b, z0, z1, pr, cam, color, ancho, alfa, velo = 1) {
    if (z1 - z0 < 0.01 || alfa <= 0) return
    const r = (cam.az * Math.PI) / 180, ca = Math.cos(r), sa = Math.sin(r)
    const n = b.lados.length
    const vis = b.lados.map(([, , , , nx, ny]) => nx * sa + ny * ca < 0)
    const muros = []
    b.lados.forEach((l, k) => {
      if (!vis[k]) return
      const [x0, y0, x1, y1, nx, ny] = l
      muros.push([k, pr((x0 + x1) / 2, (y0 + y1) / 2)[2], nx * ca - ny * sa])
    })
    muros.sort((m1, m2) => m2[1] - m1[1])
    ctx.save()
    ctx.globalAlpha = alfa
    ctx.strokeStyle = color
    ctx.lineWidth = ancho
    for (const [k, , nu] of muros) {
      const [x0, y0, x1, y1] = b.lados[k]
      const a = pr(x0, y0, z0), bb = pr(x1, y1, z0), c = pr(x1, y1, z1), d = pr(x0, y0, z1)
      const luz = 0.955 + 0.035 * nu
      ctx.fillStyle = rgb([255 * luz, 255 * luz, 255 * luz], velo)
      ctx.beginPath()
      ctx.moveTo(a[0], a[1]), ctx.lineTo(bb[0], bb[1]), ctx.lineTo(c[0], c[1]), ctx.lineTo(d[0], d[1])
      ctx.closePath()
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(a[0], a[1]), ctx.lineTo(bb[0], bb[1])
      const prev = (k - 1 + n) % n, next = (k + 1) % n
      if (!vis[prev] || esquina(b.lados[prev], b.lados[k])) ctx.moveTo(a[0], a[1]), ctx.lineTo(d[0], d[1])
      if (!vis[next] || esquina(b.lados[k], b.lados[next])) ctx.moveTo(bb[0], bb[1]), ctx.lineTo(c[0], c[1])
      ctx.stroke()
    }
    ctx.fillStyle = '#FFFFFF'
    poli(ctx, b.pts, (x, y) => pr(x, y, z1))
    if (velo >= 1) ctx.fill()
    ctx.stroke()
    ctx.restore()
  }

  function poli(ctx, pts, f) {
    ctx.beginPath()
    for (let i = 0; i < pts.length; i += 2) {
      const [x, y] = f(pts[i], pts[i + 1])
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
    }
    ctx.closePath()
  }

  // trazo parcial de una polilínea cerrada (draw-on): p de 0 a 1
  function trazoParcial(ctx, xy, p, cerrar = true) {
    const segs = []
    let L = 0
    const n = xy.length
    for (let i = 0; i < (cerrar ? n : n - 1); i++) {
      const a = xy[i], b = xy[(i + 1) % n]
      const l = Math.hypot(b[0] - a[0], b[1] - a[1])
      segs.push([a, b, l])
      L += l
    }
    let rest = L * p
    ctx.beginPath()
    ctx.moveTo(xy[0][0], xy[0][1])
    for (const [a, b, l] of segs) {
      if (rest <= 0) break
      const f = Math.min(1, rest / l)
      ctx.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f))
      rest -= l
    }
  }

  function dibujarLote(ctx, l, pr) {
    const xy = []
    for (let i = 0; i < l.pts.length; i += 2) xy.push(pr(l.pts[i], l.pts[i + 1]))
    ctx.save()
    ctx.globalAlpha = clamp(l.p * 1.5) * (1 - 0.35 * l.lleno)
    ctx.fillStyle = 'rgba(29,29,31,0.045)'
    if (l.p >= 0.99) {
      ctx.beginPath()
      xy.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])))
      ctx.closePath()
      ctx.fill()
    }
    ctx.setLineDash([10, 8])
    ctx.strokeStyle = P.lote
    ctx.lineWidth = 2.2
    trazoParcial(ctx, xy, l.p)
    ctx.stroke()
    ctx.setLineDash([])
    if (l.etiqueta) {
      const cx = xy.reduce((t, p) => t + p[0], 0) / xy.length, cy = xy.reduce((t, p) => t + p[1], 0) / xy.length
      ctx.globalAlpha = clamp(l.p * 2 - 1) * (1 - l.lleno)
      texto(ctx, l.etiqueta.toUpperCase(), cx, cy + 6, { tam: 16, peso: 650, color: P.tinta2, alin: 'center', tracking: 2 })
    }
    ctx.restore()
  }

  function dibujarPerimetro(ctx, p, pr, encima) {
    const xy = []
    for (let i = 0; i < p.pts.length; i += 2) xy.push(pr(p.pts[i], p.pts[i + 1]))
    ctx.save()
    if (!encima) {
      ctx.strokeStyle = P.acento
      ctx.lineWidth = p.grosor
      trazoParcial(ctx, xy, p.p)
      ctx.stroke()
      // vértices
      xy.forEach((v, i) => {
        const q = clamp(p.p * xy.length - i)
        if (q <= 0) return
        ctx.fillStyle = '#FFFFFF'
        ctx.beginPath()
        ctx.arc(v[0], v[1], 7 * q, 0, Math.PI * 2)
        ctx.fill()
        ctx.lineWidth = 3
        ctx.stroke()
      })
    } else {
      // por encima de los edificios: el mismo trazo, tenue, para que el triángulo se lea completo
      ctx.globalAlpha = 0.28
      ctx.strokeStyle = P.acento
      ctx.lineWidth = p.grosor * 0.6
      ctx.setLineDash([2, 9])
      trazoParcial(ctx, xy, p.p)
      ctx.stroke()
    }
    ctx.restore()
  }

  // Etiquetas de edificio: se colocan de arriba hacia abajo sin encimarse (la línea guía crece si hace falta).
  // Con el HUB activo, cada edificio del HUB lleva su nodo en la punta de la guía y el nombre pasa a su derecha.
  function colocarEtiquetas(ctx, M, S, pr, orden) {
    const T = P.texto.edificio
    const vistos = new Map()
    for (const [b] of orden) {
      if (!b.nombre || S.etq[b.i] * S.on[b.i] < 0.01) continue
      const prev = vistos.get(b.nombre)
      if (!prev || Math.abs(areaPoli(b.pts)) > Math.abs(areaPoli(prev.pts))) vistos.set(b.nombre, b)
    }
    const hubEds = S.hub ? new Set(S.hub.eds.map((b) => b.i)) : new Set()
    const lista = [...vistos.values()].map((b) => {
      const [x, y] = pr(b.cx, b.cy, b.z1 * clamp(S.sube[b.i]))
      return { b, x, y, w: medir(ctx, b.nombre, T) + 20, a: S.etq[b.i] * S.on[b.i], nodo: hubEds.has(b.i) ? nodoQ(M, S, b) : 0 }
    })
    lista.sort((p, q) => p.y - q.y)
    const puestas = []
    for (const e of lista) {
      // guía corta; si choca, primero se corre el nombre de lado y solo después se alarga la guía
      let L = 20, dx = 0
      const choca = (x, yy) => puestas.some((o) => Math.abs(o.x + o.dx - x) < (o.w + e.w) / 2 + 8 && Math.abs(o.yy - yy) < 36)
      buscar: for (const l of [20, 44, 68]) for (const d of [0, 1, -1]) {
        const desp = d * (e.w / 2 + 12)
        if (!choca(e.x + desp, e.y - l - 16)) {
          L = l
          dx = desp
          break buscar
        }
      }
      e.L = L
      e.dx = dx
      e.yy = e.y - L - 16
      puestas.push(e)
    }
    return puestas
  }

  function nodoQ(M, S, b) {
    const h = S.hub, k = h.eds.findIndex((x) => x.i === b.i)
    return out(clamp((S.t - h.t0 - 2 * M.T.tiempo - k * 0.25 * M.T.tiempo) / M.T.tiempo))
  }

  function dibujarEtiqueta(ctx, e, S) {
    const { b, x, y, a, L, nodo } = e
    const on = S.on[b.i]
    ctx.save()
    ctx.globalAlpha = a
    const T = P.texto.edificio
    ctx.strokeStyle = P.tinta3
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(x, y - 4)
    const conNodo = nodo > 0.01
    ctx.lineTo(x, e.yy + (e.dx || conNodo ? 0 : 16))
    if (e.dx && !conNodo) ctx.lineTo(x + e.dx - Math.sign(e.dx) * (e.w / 2), e.yy)
    ctx.stroke()
    ctx.fillStyle = ctx.strokeStyle
    ctx.beginPath()
    ctx.arc(x, y - 3, 3, 0, Math.PI * 2)
    ctx.fill()
    const yy = e.yy + 18 * (1 - a)
    const px = lerp(x + e.dx, x + 26 + e.w / 2, out(nodo)) // con nodo, el nombre se corre a la derecha
    ctx.fillStyle = 'rgba(255,255,255,0.92)'
    redondo(ctx, px - e.w / 2, yy - 16, e.w, 32, 8)
    ctx.fill()
    texto(ctx, b.nombre, px, yy + 7, { ...T, color: on > 0.5 ? P.tinta : P.tinta2, alin: 'center' })
    if (nodo > 0) {
      ctx.fillStyle = '#FFFFFF'
      ctx.strokeStyle = P.tinta
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.arc(x, yy, 15 * nodo, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = P.tinta
      ctx.beginPath()
      ctx.arc(x, yy, 6 * nodo, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  // Flechas del HUB entre todos los nodos (todas las parejas), una tras otra; luego la etiqueta HUB
  function dibujarHub(ctx, M, S, pr, etq) {
    const h = S.hub, bt = M.T.tiempo
    const tt = S.t - h.t0
    const nodos = h.eds.map((b) => etq.find((e) => e.b.i === b.i)).filter(Boolean).map((e) => [e.x, e.yy])
    let gx = 0, gy = 0
    for (const [x, y] of nodos) (gx += x), (gy += y)
    gx /= nodos.length || 1
    gy /= nodos.length || 1
    const pares = []
    for (let i = 0; i < nodos.length; i++) for (let j = i + 1; j < nodos.length; j++) pares.push([nodos[i], nodos[j]])
    const ini = 4 * bt, ventana = 5.5 * bt
    pares.forEach(([A, B], k) => {
      const q = inOut(clamp((tt - ini - (k / pares.length) * ventana) / (1.6 * bt)))
      if (q > 0) flechaCurva(ctx, A, B, q, [gx, gy])
    })
    const per = S.perims[0]
    if (!per) return
    const q = out(clamp((tt - 8 * bt) / (1.5 * bt)))
    if (q <= 0) return
    let cx = 0, cy = 0
    const n = per.pts.length / 2
    for (let i = 0; i < per.pts.length; i += 2) (cx += per.pts[i]), (cy += per.pts[i + 1])
    const [x, y] = pr(cx / n, cy / n, 0)
    ctx.save()
    ctx.globalAlpha = q
    const w = 168, hh = 72
    const yy = y + 20 * (1 - q)
    ctx.fillStyle = P.tinta
    redondo(ctx, x - w / 2, yy - hh / 2, w, hh, hh / 2)
    ctx.fill()
    texto(ctx, h.etiqueta, x, yy + 15, { tam: 44, peso: 750, color: '#FFFFFF', alin: 'center', tracking: 4 })
    ctx.restore()
  }

  // Flecha curva de doble punta; se curva hacia afuera del centro del grupo para que no se crucen en el medio
  function flechaCurva(ctx, A, B, q, centro) {
    const [x0, y0] = A, [x1, y1] = B
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1
    let nx = -dy / L, ny = dx / L
    if ((mx - centro[0]) * nx + (my - centro[1]) * ny < 0) (nx = -nx), (ny = -ny)
    const cx = mx + nx * L * 0.14, cy = my + ny * L * 0.14
    // recortar los extremos para no tapar los nodos
    const pt = (u) => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1]
    const u0 = 22 / L, u1 = 1 - 22 / L
    const N = 40
    ctx.save()
    ctx.strokeStyle = P.acento
    ctx.lineWidth = P.linea.flecha * 0.8
    ctx.beginPath()
    for (let i = 0; i <= N; i++) {
      const u = u0 + (u1 - u0) * (i / N) * q
      const [x, y] = pt(u)
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
    }
    ctx.stroke()
    const punta = (u, du) => {
      const [x, y] = pt(u), [xa, ya] = pt(u - du)
      const ang = Math.atan2(y - ya, x - xa)
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x - 15 * Math.cos(ang - 0.45), y - 15 * Math.sin(ang - 0.45))
      ctx.lineTo(x - 15 * Math.cos(ang + 0.45), y - 15 * Math.sin(ang + 0.45))
      ctx.closePath()
      ctx.fillStyle = P.acento
      ctx.fill()
    }
    if (q > 0.2) punta(u0 + (u1 - u0) * q, 0.02)
    if (q > 0.98) punta(u0, -0.02)
    ctx.restore()
  }

  // ───────────────────────── interfaz: título, ficha, leyenda ─────────────────────────
  function dibujarTitulo(ctx, M, S) {
    const m = P.margen
    const st = P.texto.sobretitulo
    const n = S.titulo ? S.titulo.n : 0
    texto(ctx, `${M.E.sobretitulo || 'UDEM'}`.toUpperCase(), m, m + 4, st)
    if (n) {
      const w = medir(ctx, `${M.E.sobretitulo || 'UDEM'}`.toUpperCase(), st)
      texto(ctx, `  ·  ${String(n).padStart(2, '0')} / ${String(S.titulo.total).padStart(2, '0')}`, m + w, m + 4, { ...st, color: P.tinta3 })
    }
    if (!S.titulo) return
    const { texto: tx, entra, sale } = S.titulo
    ctx.save()
    ctx.globalAlpha = entra * (1 - sale)
    texto(ctx, tx, m, m + 74 + 16 * (1 - entra) - 10 * sale, P.texto.titulo)
    // regla corta bajo el título
    ctx.fillStyle = P.tinta
    ctx.fillRect(m, m + 100, 56 * entra, 4)
    ctx.restore()
  }

  function dibujarFicha(ctx, M, S) {
    const F = S.ficha, Fp = P.ficha
    const alfa = F.entra * (1 - F.sale)
    if (alfa <= 0.005) return
    ctx.save()
    ctx.globalAlpha = alfa
    const x = Fp.x + 30 * (1 - F.entra) + 30 * F.sale, y = Fp.y
    ctx.fillStyle = '#FFFFFF'
    redondo(ctx, x, y, Fp.ancho, Fp.alto, Fp.radio)
    ctx.fill()
    ctx.strokeStyle = P.tinta
    ctx.lineWidth = Fp.borde
    ctx.stroke()
    const total = F.items.reduce((t, i) => t + i.v, 0)
    ctx.save()
    ctx.globalAlpha = alfa * F.cambio
    texto(ctx, F.titulo, x + 28, y + 48, P.texto.fichaTitulo)
    const sub = F.unidad === 'pct' ? F.sub || '' : `${fmt.format(total)} m²${F.sub ? ' · ' + F.sub : ''}`
    texto(ctx, sub, x + 28, y + 78, { tam: 18, peso: 450, color: P.tinta2 })
    if (F.pastilla) {
      const w = medir(ctx, F.pastilla.toUpperCase(), { tam: 14, peso: 700, tracking: 1.6 }) + 26
      ctx.fillStyle = P.tinta
      redondo(ctx, x + Fp.ancho - 28 - w, y + 26, w, 30, 15)
      ctx.fill()
      texto(ctx, F.pastilla.toUpperCase(), x + Fp.ancho - 28 - w / 2, y + 46, { tam: 14, peso: 700, color: '#FFFFFF', alin: 'center', tracking: 1.6 })
    }
    ctx.restore()
    // treemap
    const caja = [x + 24, y + 100, Fp.ancho - 48, Fp.alto - 124]
    const celdas = squarify(F.items.filter((i) => i.v > 0.5), caja)
    const res = S.resalte
    for (const c of celdas) {
      const it = c.item
      let col = hex(it.color)
      let tenue = 0
      if (res && res.set) tenue = res.set.has(it.k) ? 0 : res.q
      col = mixc(col, BLANCO, tenue * 0.78)
      ctx.fillStyle = rgb(col)
      const g = 3
      redondo(ctx, c.x + g, c.y + g, c.w - 2 * g, c.h - 2 * g, 8)
      ctx.fill()
      // etiqueta en pastilla blanca
      const pct = total ? (100 * it.v) / total : 0
      const l1 = it.label
      const l2 = F.unidad === 'pct' ? `${fmt.format(pct)} %` : `${fmt.format(it.v)} m² · ${fmt.format(pct)} %`
      const T1 = { ...P.texto.celda, color: P.tinta }, T2 = { ...P.texto.celdaCifra, color: P.tinta2 }
      const w = Math.max(medir(ctx, l1, T1), medir(ctx, l2, T2)) + 22
      if (c.w - 2 * g > w + 10 && c.h - 2 * g > 66) {
        ctx.save()
        ctx.globalAlpha = alfa * (1 - tenue * 0.55)
        ctx.fillStyle = 'rgba(255,255,255,0.94)'
        redondo(ctx, c.x + 12, c.y + 12, w, 56, 7)
        ctx.fill()
        texto(ctx, l1, c.x + 23, c.y + 36, T1)
        texto(ctx, l2, c.x + 23, c.y + 58, T2)
        ctx.restore()
      } else if (c.w - 2 * g > 64 && c.h - 2 * g > 34) {
        const s = `${fmt.format(pct)} %`
        ctx.save()
        ctx.globalAlpha = alfa * (1 - tenue * 0.55)
        ctx.fillStyle = 'rgba(255,255,255,0.94)'
        const ww = medir(ctx, s, T2) + 14
        redondo(ctx, c.x + 9, c.y + 9, ww, 26, 6)
        ctx.fill()
        texto(ctx, s, c.x + 16, c.y + 28, T2)
        ctx.restore()
      }
    }
    ctx.restore()
  }

  function dibujarLeyenda(ctx, M, S) {
    const L = S.leyenda
    const pal = L.por === 'grupo' ? P.grupos : P.categorias
    // solo las claves que existen en los edificios encendidos
    const vis = new Set()
    const cats = M.catsEn(S.t)
    for (const s of M.G.espacios) {
      if (s.b < 0 || S.on[s.b] < 0.5 || s.nuevo || !s.cuenta) continue
      vis.add(L.por === 'grupo' ? s.grupo : cats[s.i])
    }
    const claves = Object.keys(pal).filter((k) => vis.has(k))
    ctx.save()
    ctx.globalAlpha = L.alfa
    let x = P.margen
    const y = P.lienzo.alto - 64
    const T = P.texto.leyenda
    const res = S.resalte
    for (const k of claves) {
      const tenue = res && res.set ? (res.set.has(k) ? 0 : res.q) : 0
      ctx.globalAlpha = L.alfa * (1 - tenue * 0.6)
      ctx.fillStyle = pal[k]
      redondo(ctx, x, y - 16, 20, 20, 5)
      ctx.fill()
      texto(ctx, k, x + 30, y + 1, T)
      x += 30 + medir(ctx, k, T) + 34
    }
    ctx.restore()
  }

  // Treemap «squarified» que respeta el orden dado (para que las celdas no salten al animar)
  function squarify(items, [x, y, w, h]) {
    const total = items.reduce((t, i) => t + i.v, 0)
    if (!total) return []
    const area = w * h
    const vals = items.map((i) => ({ item: i, a: (i.v / total) * area }))
    const res = []
    let fila = []
    const peor = (f, lado) => {
      const s = f.reduce((t, r) => t + r.a, 0)
      let mx = 0, mn = Infinity
      for (const r of f) (mx = Math.max(mx, r.a)), (mn = Math.min(mn, r.a))
      return Math.max((lado * lado * mx) / (s * s), (s * s) / (lado * lado * mn))
    }
    const colocar = (f) => {
      const s = f.reduce((t, r) => t + r.a, 0)
      if (w >= h) {
        const ww = s / h
        let yy = y
        for (const r of f) {
          const hh = r.a / ww
          res.push({ item: r.item, x, y: yy, w: ww, h: hh })
          yy += hh
        }
        x += ww
        w -= ww
      } else {
        const hh = s / w
        let xx = x
        for (const r of f) {
          const ww = r.a / hh
          res.push({ item: r.item, x: xx, y, w: ww, h: hh })
          xx += ww
        }
        y += hh
        h -= hh
      }
    }
    for (const r of vals) {
      const lado = Math.min(w, h)
      if (!fila.length || peor([...fila, r], lado) <= peor(fila, lado)) fila.push(r)
      else {
        colocar(fila)
        fila = [r]
      }
    }
    if (fila.length) colocar(fila)
    return res
  }

  function fuente(T) {
    return `${T.peso || 500} ${T.tam}px ${P.fuente}`
  }
  function texto(ctx, s, x, y, T) {
    ctx.font = fuente(T)
    ctx.fillStyle = T.color || P.tinta
    ctx.textAlign = T.alin || 'left'
    ctx.letterSpacing = `${T.tracking || 0}px`
    if (T.halo) {
      // halo blanco: el texto se lee limpio aunque pase sobre las líneas del contexto
      ctx.save()
      ctx.strokeStyle = '#FFFFFF'
      ctx.lineWidth = T.halo
      ctx.lineJoin = 'round'
      ctx.strokeText(s, x, y)
      ctx.restore()
    }
    ctx.fillText(s, x, y)
    ctx.letterSpacing = '0px'
  }
  function medir(ctx, s, T) {
    ctx.font = fuente(T)
    ctx.letterSpacing = `${T.tracking || 0}px`
    const w = ctx.measureText(s).width
    ctx.letterSpacing = '0px'
    return w
  }
  function redondo(ctx, x, y, w, h, r) {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
  }

  // ───────────────────────── API ─────────────────────────
  function crear(campus, escenario) {
    const T = tempo(escenario.bpm || 96)
    const G = prepararCampus(campus)
    const M = { G, E: escenario, T }
    M.C = compilar(G, escenario, T)
    M.camara0 = encuadre(G, null, [], 'centro', P.camara.azimut, P.camara.elevacion, 1)
    // categoría vigente en el segundo t (después de cada «mix» terminado o en curso)
    const base = G.espacios.map((s) => s.cat)
    M.catsEn = (t) => {
      let c = base
      for (const a of M.C.acciones) if ((a.tipo === 'mix' || a.tipo === 'colorear') && a.cats && t >= a.t0) c = a.cats
      return c
    }
    return {
      duracion: M.C.duracion,
      tempo: T,
      dibujar: (ctx, t) => dibujar(M, ctx, t),
      estado: (t) => estado(M, t),
      M,
    }
  }

  window.Motor = { crear, tempo, version: '1.0.0' }
})()
