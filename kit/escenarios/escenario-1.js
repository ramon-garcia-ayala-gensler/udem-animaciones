// ESCENARIO 1 — «Un núcleo que se vuelve HUB». Es la plantilla de los escenarios 2 y 3: cópialo y cambia las acciones.
//
// Rejilla: 96 BPM, 4/4 → 1 compás = 2.5 s, 1 tiempo = 0.625 s. Posiciones: 'c9' (compás 9), 'c9.3' (tiempo 3),
// 'c9.3y' (medio tiempo después). Duraciones: '2t' (tiempos), '1c' (compases) o segundos.
// Regla de transiciones: cada escena empieza en el tiempo 1 de su compás; en los tiempos 1–2 sale lo anterior y en
// el 3 entra el título nuevo. Ver LEEME.md para el catálogo de acciones.
//
// Edificios por nombre: 'Edificio 4', 'Edificio 5 y 6', 'CRGS', 'Rectoría', 'ESTOA', 'CCU', 'Biblioteca',
// 'Edificio 2', 'Edificio 3', 'Edificio 9', 'Residencias', o el nombre de un edificio nuevo.
;(function () {
  const NUCLEO = ['Edificio 4', 'Edificio 5 y 6', 'CRGS', 'Rectoría']
  // Lote del edificio nuevo, al suroeste de CRGS (metros, coordenadas del modelo): [x0, y0, x1, y1]
  const LOTE = [-193, -164, -59, -121]
  const loteEsquinas = [[LOTE[0], LOTE[1]], [LOTE[2], LOTE[1]], [LOTE[2], LOTE[3]], [LOTE[0], LOTE[3]]]
  const ETIQUETAS_MIX = { 'Trabajo individual': 'Oficinas', Social: 'Socialización' }

  window.ESCENARIO = {
    id: 'escenario-1',
    sobretitulo: 'UDEM · Escenario 1',
    bpm: 96,
    duracion: 'c26', // termina al inicio del compás 26 → 25 compases = 62.5 s

    acciones: [
      // ── 1 · Campus (c1–c3) ─────────────────────────────────────────────
      { tipo: 'aparecer', en: 'c1.1', dura: '8t' },
      { tipo: 'titulo', en: 'c2.1', texto: 'Campus UDEM hoy', paso: 'Campus' },
      { tipo: 'etiquetas', en: 'c3.1', dura: '2t' },

      // ── 2 · Grupos y ficha (c4–c7) ─────────────────────────────────────
      { tipo: 'titulo', en: 'c4.3', texto: 'Quién usa el espacio', paso: 'Grupos' },
      { tipo: 'camara', en: 'c4.1', dura: '6t', encuadre: 'todos', zona: 'izquierda' },
      { tipo: 'colorear', en: 'c4.3', dura: '6t', por: 'grupo' },
      { tipo: 'ficha', en: 'c6.1', dura: '4t', por: 'grupo', titulo: 'Área por grupo', sub: 'todo el campus' },

      // ── 3 · Núcleo (c8–c10) ────────────────────────────────────────────
      { tipo: 'apagar', en: 'c8.1', dura: '2t', dejar: NUCLEO },
      { tipo: 'titulo', en: 'c8.3', texto: 'Un núcleo de 4 edificios', paso: 'Núcleo' },
      { tipo: 'lote', id: 'lote', en: 'c9.1', dura: '2t', rect: LOTE, etiqueta: 'Disponible' },
      { tipo: 'perimetro', id: 'nucleo', en: 'c9.1', dura: '4t', abraza: NUCLEO, extra: loteEsquinas, margen: 14 },
      { tipo: 'camara', en: 'c8.3', dura: '6t', encuadre: NUCLEO, perimetro: 'nucleo', zoom: 0.96 },
      { tipo: 'ficha', en: 'c10.1', dura: '3t', por: 'grupo', edificios: NUCLEO, titulo: 'Área por grupo', sub: '4 edificios' },

      // ── 4 · Categorías (c11–c15) ───────────────────────────────────────
      { tipo: 'titulo', en: 'c11.3', texto: 'Qué tipo de espacio hay', paso: 'Categorías' },
      { tipo: 'colorear', en: 'c11.1', dura: '4t', por: 'categoria', edificios: NUCLEO },
      { tipo: 'ficha', en: 'c11.1', dura: '4t', por: 'categoria', edificios: NUCLEO, titulo: 'Área por categoría', sub: '4 edificios' },
      { tipo: 'resaltar', en: 'c12.1', dura: '2t', edificios: NUCLEO, categorias: ['Trabajo individual'] },
      { tipo: 'resaltar', en: 'c13.1', dura: '2t', edificios: NUCLEO, categorias: ['Colaboración'] },
      { tipo: 'resaltar', en: 'c14.1', dura: '2t', edificios: NUCLEO, categorias: ['Social', 'Bienestar'] },
      { tipo: 'resaltar', en: 'c15.1', dura: '2t', edificios: NUCLEO, categorias: ['Atención', 'Soporte', 'Especializado', 'Por validar'] },
      { tipo: 'resaltar', en: 'c15.3', dura: '2t', edificios: NUCLEO, categorias: null },

      // ── 5 · Nuevo mix (c16–c18) ────────────────────────────────────────
      { tipo: 'titulo', en: 'c16.3', texto: 'Escenario: nuevo mix', paso: 'Mix' },
      {
        tipo: 'mix', en: 'c16.3', dura: '6t', edificios: NUCLEO, semilla: 7,
        objetivo: { 'Trabajo individual': 55, Colaboración: 20, Social: 15, Soporte: 5, Bienestar: 5 },
      },
      {
        tipo: 'ficha', en: 'c16.3', dura: '6t', por: 'categoria', edificios: NUCLEO,
        titulo: 'Mix propuesto', sub: '4 edificios existentes', pastilla: 'Escenario', etiquetas: ETIQUETAS_MIX,
      },

      // ── 6 · Edificio nuevo (c19–c21) ───────────────────────────────────
      { tipo: 'titulo', en: 'c19.3', texto: 'Un edificio nuevo', paso: 'Nuevo' },
      {
        tipo: 'edificioNuevo', en: 'c19.3', dura: '6t', nombre: 'Edificio nuevo',
        centro: [-124, -142], ancho: 58, fondo: 20, giro: 0, alturaNivel: 3.5,
        // de abajo hacia arriba; % del edificio completo → 38 % social · 38 % colaboración · 19 % oficinas · 5 % soporte
        programa: [
          [{ cat: 'Social', pct: 22 }, { cat: 'Soporte', pct: 3 }],
          [{ cat: 'Social', pct: 16 }, { cat: 'Colaboración', pct: 9 }],
          [{ cat: 'Colaboración', pct: 25 }],
          [{ cat: 'Trabajo individual', pct: 19 }, { cat: 'Colaboración', pct: 4 }, { cat: 'Soporte', pct: 2 }],
        ],
      },
      {
        tipo: 'ficha', en: 'c20.1', dura: '3t', titulo: 'Edificio nuevo', sub: 'programa propuesto', pastilla: 'Escenario',
        unidad: 'pct', kpi: '4 niveles', etiquetas: ETIQUETAS_MIX,
        datos: { Social: 38, Colaboración: 38, 'Trabajo individual': 19, Soporte: 5 },
      },

      // ── 7 · HUB (c22–c25) ──────────────────────────────────────────────
      { tipo: 'fichaSale', en: 'c22.1' },
      { tipo: 'leyenda', en: 'c22.1', dura: '2t', ocultar: true },
      { tipo: 'titulo', en: 'c22.3', texto: 'El núcleo como HUB', paso: 'HUB' },
      { tipo: 'camara', en: 'c22.1', dura: '4t', encuadre: [...NUCLEO, 'Edificio nuevo'], perimetro: 'nucleo', zona: 'centro', zoom: 0.92 },
      { tipo: 'hub', en: 'c22.1', dura: '3c', edificios: [...NUCLEO, 'Edificio nuevo'], etiqueta: 'HUB' },
    ],
  }
})()
