// Cuadros fijos del kit para revisar: node scripts/cuadros.mjs [escenario] [t1,t2,…|c4.3,…] [salida] [--hoja]
// Abre kit/index.html en Chromium sin interfaz, dibuja cada segundo pedido y guarda PNG (960×540 por defecto).
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const [esc = 'escenario-1', lista = '1,5,12,20,30,41,49,60', salida = 'out/cuadros'] = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const grande = process.argv.includes('--1080')
fs.mkdirSync(salida, { recursive: true })
const url = pathToFileURL(path.resolve('kit/index.html')).href + `?e=${esc}&ui=0`
const nav = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch({ channel: 'msedge' })).catch(() => chromium.launch()) // en la nube: npx playwright install chromium
const pag = await nav.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: grande ? 1 : 0.5 })
const errores = []
pag.on('pageerror', (e) => errores.push(e.message))
pag.on('console', (m) => m.type() === 'error' && errores.push(m.text()))
await pag.goto(url)
await pag.waitForFunction(() => window.LISTO === true || document.querySelector('.error'), null, { timeout: 30000 })
const err = await pag.$eval('#aviso', (e) => (e.className === 'error' ? e.textContent : ''))
if (err) {
  console.error(err)
  process.exit(1)
}
const T = await pag.evaluate(() => ({ c: ANIM.tempo.compas, b: ANIM.tempo.tiempo, d: ANIM.duracion }))
const seg = (s) => {
  const m = /^c(\d+)(?:\.(\d)(y)?)?$/.exec(s)
  if (!m) return +s
  return (m[1] - 1) * T.c + ((m[2] ? +m[2] : 1) - 1) * T.b + (m[3] ? T.b / 2 : 0)
}
const rutas = []
for (const s of lista.split(',')) {
  const t = Math.min(seg(s), T.d - 0.001)
  await pag.evaluate((t) => window.renderAt(t), t)
  const f = path.join(salida, `${esc}_${String(s).replace('.', '_')}.png`)
  await (await pag.$('#lienzo')).screenshot({ path: f })
  rutas.push(f)
}
await nav.close()
if (errores.length) console.error('Errores en la página:\n' + errores.join('\n'))
console.log(`duración ${T.d.toFixed(2)} s\n` + rutas.join('\n'))
