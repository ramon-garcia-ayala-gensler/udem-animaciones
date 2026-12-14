// Revisión de transiciones (ritmo.md §7): dibuja TODOS los cuadros a 30 fps y mide cuánto cambia la imagen entre
// un cuadro y el siguiente (diferencia media por píxel en una miniatura de 240×135, 0–255). Un pico aislado delata
// algo que aparece, desaparece o salta. Escribe out/transiciones/<esc>.json y lista los picos con su compás.
//   node scripts/transiciones.mjs [escenario] [umbral=2.5]
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const [esc = 'escenario-1', umbral = '2.5'] = process.argv.slice(2)
const url = pathToFileURL(path.resolve('kit/index.html')).href + `?e=${esc}&ui=0`
const nav = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch({ channel: 'msedge' })).catch(() => chromium.launch()) // en la nube: npx playwright install chromium
const pag = await nav.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5 })
await pag.goto(url)
await pag.waitForFunction(() => window.LISTO === true, null, { timeout: 30000 })
const r = await pag.evaluate(() => {
  const fps = 30, D = ANIM.duracion, N = Math.round(D * fps)
  const src = document.getElementById('lienzo')
  const mini = document.createElement('canvas')
  mini.width = 240
  mini.height = 135
  const m = mini.getContext('2d', { willReadFrequently: true })
  let prev = null
  const dif = []
  for (let f = 0; f < N; f++) {
    window.renderAt(f / fps)
    m.drawImage(src, 0, 0, 240, 135)
    const d = m.getImageData(0, 0, 240, 135).data
    if (prev) {
      let s = 0
      for (let i = 0; i < d.length; i += 4) s += Math.abs(d[i] - prev[i]) + Math.abs(d[i + 1] - prev[i + 1]) + Math.abs(d[i + 2] - prev[i + 2])
      dif.push(+(s / (240 * 135 * 3)).toFixed(3))
    } else dif.push(0)
    prev = d
  }
  return { fps, dif, compas: ANIM.tempo.compas, tiempo: ANIM.tempo.tiempo }
})
await nav.close()
fs.mkdirSync('out/transiciones', { recursive: true })
fs.writeFileSync(`out/transiciones/${esc}.json`, JSON.stringify(r))
const etiqueta = (t) => {
  const c = Math.floor(t / r.compas), b = (t - c * r.compas) / r.tiempo
  return `c${c + 1}.${(b + 1).toFixed(2)}`
}
// pico = cuadro que cambia mucho más que sus vecinos (salto), o que pasa el umbral absoluto
const picos = []
r.dif.forEach((v, f) => {
  const vec = [r.dif[f - 2], r.dif[f - 1], r.dif[f + 1], r.dif[f + 2]].filter((x) => x != null)
  const med = vec.sort((a, b) => a - b)[Math.floor(vec.length / 2)] || 0
  if (v > +umbral || (v > 0.6 && v > 3 * med)) picos.push({ f, t: +(f / r.fps).toFixed(2), en: etiqueta(f / r.fps), dif: v, vecinos: +med.toFixed(3) })
})
const max = Math.max(...r.dif)
console.log(`${r.dif.length} cuadros · cambio máx ${max.toFixed(2)} · media ${(r.dif.reduce((a, b) => a + b, 0) / r.dif.length).toFixed(3)}`)
console.log(picos.length ? 'Picos:\n' + picos.map((p) => `  ${p.en}  (${p.t}s)  dif ${p.dif}  vecinos ${p.vecinos}`).join('\n') : 'Sin picos.')
