// ESCENARIO 2 — PLANTILLA. Funciona tal cual (campus → grupos → núcleo → categorías) para que veas la estructura.
// Cámbiale el sobretítulo, los edificios y las acciones según tu guion. Catálogo completo en README.md.
//
// Rejilla: 96 BPM, 4/4 → 1 compás = 2.5 s, 1 tiempo = 0.625 s. Posiciones: 'c9' (compás 9), 'c9.3' (tiempo 3),
// 'c9.3y' (medio tiempo después). Duraciones: '2t' (tiempos), '1c' (compases) o segundos.
// Regla: cada escena empieza en el tiempo 1 de su compás; en los tiempos 1–2 sale lo anterior y en el 3 entra el
// título nuevo. Una idea por escena, ~3 compases cada una.
;(function () {
  // TODO: los edificios de tu escenario (nombres exactos de la tabla en README.md)
  const SELECCION = ['Biblioteca', 'CCU', 'Edificio 2']

  window.ESCENARIO = {
    id: 'escenario-2',
    nombres: { Social: 'Socialización' }, // igual que el escenario 1: no lo cambies, así los 3 videos hablan igual
    sobretitulo: 'UDEM · Escenario 2',
    bpm: 96,
    duracion: 'c16', // TODO: ajusta al final de tu última escena

    acciones: [
      // ── 1 · Campus (c1–c3) ─────────────────────────────────────────────
      { tipo: 'aparecer', en: 'c1.1', dura: '8t' },
      { tipo: 'titulo', en: 'c2.1', texto: 'Campus UDEM hoy', paso: 'Campus' },
      { tipo: 'etiquetas', en: 'c3.1', dura: '2t' },

      // ── 2 · Grupos (c4–c7) ─────────────────────────────────────────────
      { tipo: 'titulo', en: 'c4.3', texto: 'Quién usa el espacio', paso: 'Grupos' },
      { tipo: 'camara', en: 'c4.1', dura: '6t', encuadre: 'todos', zona: 'izquierda' },
      { tipo: 'colorear', en: 'c4.3', dura: '6t', por: 'grupo' },
      { tipo: 'ficha', en: 'c6.1', dura: '4t', por: 'grupo', titulo: 'Área por grupo', sub: 'todo el campus' },

      // ── 3 · Selección (c8–c10) ─────────────────────────────────────────
      { tipo: 'apagar', en: 'c8.1', dura: '2t', dejar: SELECCION },
      { tipo: 'titulo', en: 'c8.3', texto: 'TODO: título de 3–6 palabras', paso: 'Selección' },
      { tipo: 'perimetro', id: 'zona', en: 'c9.1', dura: '4t', abraza: SELECCION, forma: 'casco', margen: 14 },
      { tipo: 'camara', en: 'c8.3', dura: '6t', encuadre: SELECCION, perimetro: 'zona', zoom: 0.96 },
      { tipo: 'ficha', en: 'c10.1', dura: '3t', por: 'grupo', edificios: SELECCION, titulo: 'Área por grupo', sub: `${SELECCION.length} edificios` },

      // ── 4 · Categorías (c11–c15) ───────────────────────────────────────
      { tipo: 'titulo', en: 'c11.3', texto: 'Qué tipo de espacio hay', paso: 'Categorías' },
      { tipo: 'colorear', en: 'c11.1', dura: '4t', por: 'categoria', edificios: SELECCION },
      { tipo: 'ficha', en: 'c11.1', dura: '4t', por: 'categoria', edificios: SELECCION, titulo: 'Área por categoría', sub: `${SELECCION.length} edificios` },
      { tipo: 'resaltar', en: 'c13.1', dura: '2t', edificios: SELECCION, categorias: ['Colaboración'] },
      { tipo: 'resaltar', en: 'c14.3', dura: '2t', edificios: SELECCION, categorias: null },

      // TODO: sigue con tus escenas (mix, edificioNuevo, hub…) copiando del escenario-1.js
    ],
  }
})()
