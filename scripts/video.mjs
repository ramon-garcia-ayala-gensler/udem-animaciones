// Exporta el MP4 sin abrir el navegador a mano (mismo exportador WebCodecs del kit):
//   node scripts/video.mjs [escenario] [--720 | --1080] [--fps 30]
// Borrador: --720 (1280×720, 4 Mbps). Máster: --1080 (1920×1080, 12 Mbps a 30 fps). Sale a out/video/.
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const args = process.argv.slice(2)
const esc = args.find((a) => !a.startsWith('--') && isNaN(+a)) || 'escenario-1'
const borrador = !args.includes('--1080')
const fps = +(args[args.indexOf('--fps') + 1] || 30) || 30
const op = borrador ? { ancho: 1280, alto: 720, bitrate: 4e6 } : {}
const url = pathToFileURL(path.resolve('kit/index.html')).href + `?e=${esc}&ui=0`
const nav = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch({ channel: 'msedge' }))
const pag = await nav.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5 })
const errores = []
pag.on('pageerror', (e) => errores.push(e.message))
await pag.goto(url)
await pag.waitForFunction(() => window.LISTO === true, null, { timeout: 30000 })
const t0 = Date.now()
const b64 = await pag.evaluate(async ([fps, op]) => {
  const blob = await window.exportarMP4(fps, op)
  const buf = new Uint8Array(await blob.arrayBuffer())
  let s = ''
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000))
  return btoa(s)
}, [fps, op])
await nav.close()
fs.mkdirSync('out/video', { recursive: true })
const archivo = path.join('out/video', `${esc}_${borrador ? '720p' : '1080p'}${fps}${borrador ? '_borrador' : ''}.mp4`)
fs.writeFileSync(archivo, Buffer.from(b64, 'base64'))
if (errores.length) console.error('Errores:\n' + errores.join('\n'))
console.log(`${archivo} · ${(fs.statSync(archivo).size / 1e6).toFixed(1)} MB · ${((Date.now() - t0) / 1000).toFixed(0)} s`)
