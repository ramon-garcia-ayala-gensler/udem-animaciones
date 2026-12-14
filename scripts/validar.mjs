// Valida un escenario SIN navegador ni dependencias (sirve en cualquier sesión en la nube):
//   node scripts/validar.mjs escenario-2
// Carga el modelo, el motor y el escenario en Node, compila las acciones y reporta errores, duración, escenas y
// avisos de ritmo (títulos muy juntos, acciones que terminan después del final, nombres desconocidos).
import fs from 'node:fs'
import vm from 'node:vm'

const esc = process.argv[2] || 'escenario-1'
const w = {}
w.window = w
const ctx = vm.createContext(w)
const cargar = (f) => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f })
try {
  for (const f of ['kit/datos/campus.js', 'kit/motor/piel.js', 'kit/motor/motor.js', `kit/escenarios/${esc}.js`]) cargar(f)
} catch (e) {
  console.error(`✗ Error de sintaxis o de carga: ${e.message}`)
  process.exit(1)
}
let A
try {
  A = w.Motor.crear(w.CAMPUS, w.ESCENARIO)
} catch (e) {
  console.error(`✗ ${e.message}`)
  process.exit(1)
}
const { M } = A
const T = A.tempo
const et = (t) => {
  const c = Math.floor(t / T.compas + 1e-6)
  return `c${c + 1}.${(((t - c * T.compas) / T.tiempo) + 1).toFixed(1).replace('.0', '')}`
}
const avisos = []
const tit = M.C.acciones.filter((a) => a.tipo === 'titulo')
for (let i = 1; i < tit.length; i++) {
  if (tit[i].t0 - tit[i - 1].t0 < 2 * T.compas - 1e-6) avisos.push(`títulos «${tit[i - 1].texto}» y «${tit[i].texto}» a menos de 2 compases`)
}
for (const a of M.C.acciones) {
  if (a.t1 > A.duracion + 1e-6 && a.tipo !== 'hub') avisos.push(`${a.tipo} en ${a.en} termina después del final (${et(A.duracion)})`)
  if (a.tipo === 'titulo' && a.texto && a.texto.split(/\s+/).length > 6) avisos.push(`título largo (${a.texto.split(/\s+/).length} palabras): «${a.texto}»`)
  if (a.tipo === 'titulo' && /TODO/.test(a.texto)) avisos.push(`título pendiente en ${a.en}: «${a.texto}»`)
}
if (!M.C.acciones.some((a) => a.tipo === 'aparecer')) avisos.push('falta «aparecer» (nada se dibuja al inicio)')
// los edificios nuevos: su programa debe sumar 100 %
for (const a of M.E.acciones.filter((a) => a.tipo === 'edificioNuevo')) {
  const suma = a.programa.flat().reduce((t, x) => t + x.pct, 0)
  if (Math.abs(suma - 100) > 0.5) avisos.push(`edificioNuevo «${a.nombre}»: el programa suma ${suma} %, no 100 %`)
}
console.log(`✓ ${esc} compila · ${A.duracion.toFixed(1)} s (${(A.duracion / T.compas).toFixed(0)} compases) · ${M.C.acciones.length} acciones`)
console.log('Escenas:')
for (const a of tit) console.log(`  ${a.en.padEnd(6)} ${String(a.paso || '').padEnd(12)} ${a.texto}`)
if (avisos.length) {
  console.log('Avisos:')
  for (const x of avisos) console.log('  ! ' + x)
} else console.log('Sin avisos.')
// dibuja cada segundo en un lienzo simulado para atrapar errores de ejecución
const nada = () => {}
const lienzo = new Proxy({}, {
  get: (o, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop: nada }) : k in o ? o[k] : nada),
  set: (o, k, v) => ((o[k] = v), true),
})
try {
  for (let t = 0; t < A.duracion; t += 0.5) A.dibujar(lienzo, t)
  console.log('✓ se dibuja completo sin errores')
} catch (e) {
  console.error(`✗ error al dibujar: ${e.message}`)
  process.exit(1)
}
