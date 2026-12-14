// Hornea los datos del UDEM-Scenario-Dashboard a kit/datos/campus.js (un script clásico: window.CAMPUS = {...}).
// Usa los mismos lectores y reglas del dashboard (prepare + DEFAULTS), así las cifras coinciden con él.
// Solo sale lo necesario para dibujar: huellas, cotas, edificio, nivel, categoría y grupo por espacio. Sin personas.
// Uso: node scripts/hornear.ts [carpeta del dashboard]   (por defecto C:/dev/UDEM-Scenario-Dashboard)
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const DASH = process.argv[2] ?? 'C:/dev/UDEM-Scenario-Dashboard'
const imp = (p: string) => import(pathToFileURL(path.join(DASH, 'src', p)).href)
const { ENTRADA, leerParte, dataset } = await imp('io/load.ts')
const { prepare, buildingsOf } = await imp('engine/prepare.ts')
const { DEFAULTS } = await imp('engine/params.ts')

const partes: Record<string, unknown> = {}
for (const f of ['modelo', 'bases', 'colaboradores']) {
  const b = fs.readFileSync(path.join(DASH, '_entrada', ENTRADA[f]))
  Object.assign(partes, await leerParte(f, ENTRADA[f], b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)))
}
const ctxFile = path.join(DASH, '_entrada', 'contexto.json')
if (fs.existsSync(ctxFile)) partes.contexto = JSON.parse(fs.readFileSync(ctxFile, 'utf8'))
const d = dataset(partes)
const pr = prepare(d, DEFAULTS)

// nombres de pantalla (el dashboard usa letras y números como clave)
const NOMBRE: Record<string, string> = { '11': 'Rectoría', A: 'ESTOA', B: 'CCU', C: 'CRGS', '8': 'Biblioteca', Residencias: 'Residencias' }
const nombre = (e: string) => NOMBRE[e] ?? `Edificio ${e}`

const dm = (n: number) => Math.round(n * 10) // decímetros enteros
// Grupo del espacio por su campo «CD Directivo» (como el treemap «Todos los grupos» del dashboard):
// Administrativo* → Administrativos · Profesor* → Profesores · ambos → Compartidos · No aplica → Sin grupo
const grupoDe = (s: any) => {
  const cd = String(s.cdDirectivo ?? '')
  const adm = /Administrativo/.test(cd)
  const prof = /Profesor/.test(cd)
  if (adm && prof) return 'Compartidos'
  if (adm) return 'Administrativos'
  if (prof) return 'Profesores'
  if (/Por validar/.test(cd)) return 'Por validar'
  if (/Honorarios/.test(cd)) return 'Honorarios'
  return 'Sin grupo'
}

const espacios = pr.spaces
  .filter((s: any) => s.tris.length)
  .map((s: any) => ({
    e: s.edificio,
    n: s.rank,
    z: Math.round(s.z0 * 100) / 100,
    h: Math.round(s.h * 100) / 100,
    c: s.categoria,
    g: grupoDe(s),
    a: Math.round(s.area * 10) / 10,
    k: s.cuentaArea ? 1 : 0,
    t: s.tris.map(dm),
    b: s.edges.map(dm),
  }))

const edificios = buildingsOf(d, pr.spaces)
  .filter((b: any) => b.outline)
  .map((b: any) => ({ id: b.nombre, nombre: b.nombre.split(/\s*[,y·]\s*/).map(nombre).join(' · '), z0: b.z0, z1: b.z1, p: b.outline.pts.map(dm) }))

const ctx = d.contexto
  ? Object.fromEntries(Object.entries(d.contexto).map(([k, v]) => [k, Array.from(v as Float32Array, dm)]))
  : {}

// resumen de control (para la ficha y para verificar contra el dashboard)
const suma = (xs: any[], key: (s: any) => string) => {
  const m: Record<string, number> = {}
  for (const s of xs) if (s.k) m[key(s)] = Math.round(((m[key(s)] ?? 0) + s.a) * 10) / 10
  return m
}
const control = {
  espacios: espacios.length,
  areaProgramada: Math.round(espacios.filter((s) => s.k).reduce((t, s) => t + s.a, 0)),
  porGrupo: suma(espacios, (s) => s.g),
  porCategoria: suma(espacios, (s) => s.c),
  porEdificio: suma(espacios, (s) => s.e),
}

const out = { formato: 'udem-campus/1', unidad: 'dm (huellas y contexto) · m (z, h) · m² (a)', nombres: NOMBRE, edificios, espacios, contexto: ctx, control }
const js = `// Generado por scripts/hornear.ts desde UDEM-Scenario-Dashboard. No editar a mano.\nwindow.CAMPUS = ${JSON.stringify(out)};\n`
fs.mkdirSync('kit/datos', { recursive: true })
fs.writeFileSync('kit/datos/campus.js', js)
console.log(`campus.js ${(js.length / 1e6).toFixed(2)} MB · ${espacios.length} espacios · ${edificios.length} edificios`)
console.log(JSON.stringify(control, null, 1))
