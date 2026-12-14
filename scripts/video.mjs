// Exporta el MP4 sin abrir el navegador a mano (mismo exportador WebCodecs del kit):
//   node scripts/video.mjs [escenario] [--720 | --1080] [--fps 30] [--ffmpeg]
// Si el navegador no codifica H.264 (algunos Chromium de la nube), arma el MP4 con ffmpeg (o fuérzalo con --ffmpeg).
// Borrador: --720 (1280×720, 4 Mbps). Máster: --1080 (1920×1080, 12 Mbps a 30 fps). Sale a out/video/.
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { spawn } from 'node:child_process'

const args = process.argv.slice(2)
const esc = args.find((a) => !a.startsWith('--') && isNaN(+a)) || 'escenario-1'
const borrador = !args.includes('--1080')
const fps = +(args[args.indexOf('--fps') + 1] || 30) || 30
const op = borrador ? { ancho: 1280, alto: 720, bitrate: 4e6 } : {}
const url = pathToFileURL(path.resolve('kit/index.html')).href + `?e=${esc}&ui=0`
const nav = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch({ channel: 'msedge' })).catch(() => chromium.launch()) // en la nube: npx playwright install chromium
const pag = await nav.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5 })
const errores = []
pag.on('pageerror', (e) => errores.push(e.message))
await pag.goto(url)
await pag.waitForFunction(() => window.LISTO === true, null, { timeout: 30000 })
const t0 = Date.now()
fs.mkdirSync('out/video', { recursive: true })
const archivo = path.join('out/video', `${esc}_${borrador ? '720p' : '1080p'}${fps}${borrador ? '_borrador' : ''}.mp4`)
const ancho = op.ancho || 1920, alto = op.alto || 1080
const webcodecs = !args.includes('--ffmpeg') && (await pag.evaluate(async ([w, h]) => {
  if (!('VideoEncoder' in window)) return false
  const r = await VideoEncoder.isConfigSupported({ codec: w > 1280 ? 'avc1.640032' : 'avc1.64001f', width: w, height: h }).catch(() => ({}))
  return !!r.supported
}, [ancho, alto]))
if (webcodecs) {
  const b64 = await pag.evaluate(async ([fps, op]) => {
    const blob = await window.exportarMP4(fps, op)
    const buf = new Uint8Array(await blob.arrayBuffer())
    let s = ''
    for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000))
    return btoa(s)
  }, [fps, op])
  fs.writeFileSync(archivo, Buffer.from(b64, 'base64'))
} else {
  console.log('WebCodecs H.264 no disponible: armando el MP4 con ffmpeg…')
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', borrador ? '23' : '16', '-preset', 'medium', '-movflags', '+faststart', archivo], { stdio: ['pipe', 'inherit', 'inherit'] })
  const fin = new Promise((ok, mal) => (ff.on('close', (c) => (c ? mal(new Error('ffmpeg salió con ' + c)) : ok())), ff.on('error', () => mal(new Error('No hay ffmpeg. Instálalo (apt-get install -y ffmpeg) o exporta desde la página web con el botón «Exportar MP4».')))))
  const N = await pag.evaluate(() => Math.round(ANIM.duracion * 30))
  const total = Math.round((N / 30) * fps)
  for (let f = 0; f < total; f++) {
    const d = await pag.evaluate(([t, w, h]) => {
      window.renderAt(t)
      const src = document.getElementById('lienzo')
      let c = src
      if (w !== src.width) {
        c = window.__chico || (window.__chico = Object.assign(document.createElement('canvas'), { width: w, height: h }))
        c.getContext('2d').drawImage(src, 0, 0, w, h)
      }
      return c.toDataURL('image/jpeg', 0.95).split(',')[1]
    }, [f / fps, ancho, alto])
    if (!ff.stdin.write(Buffer.from(d, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r))
    if (f % 150 === 0) process.stdout.write(`  ${Math.round((100 * f) / total)} %\r`)
  }
  ff.stdin.end()
  await fin
}
await nav.close()
if (errores.length) console.error('Errores:\n' + errores.join('\n'))
console.log(`${archivo} · ${(fs.statSync(archivo).size / 1e6).toFixed(1)} MB · ${((Date.now() - t0) / 1000).toFixed(0)} s`)
