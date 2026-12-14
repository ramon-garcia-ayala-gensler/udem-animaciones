// PIEL — el estilo visual compartido de las 3 animaciones UDEM. Cambiar aquí cambia las tres.
// Regla: fondo blanco limpio, dibujo axonométrico con línea gruesa, rellenos planos, tipografía Inter.
// Los colores de datos son los del UDEM-Scenario-Dashboard (modo claro), para que el video y el tablero se lean igual.
window.PIEL = {
  lienzo: { ancho: 1920, alto: 1080, fondo: '#FFFFFF' },

  tinta: '#1D1D1F', // líneas gruesas y títulos (15.5:1 sobre blanco)
  tinta2: '#6E6E73', // textos secundarios (4.7:1)
  tinta3: '#AEAEB2', // líneas apagadas, decoración
  papel: '#FFFFFF',
  huella: '#F2F2F0', // piso de los edificios
  neutro: '#E9E9E6', // relleno de espacios sin dato de color
  apagado: '#FFFFFF', // relleno de un edificio apagado (queda solo su línea gris)

  // grosores en px a 1080p (se escalan con el lienzo)
  linea: {
    envolvente: 1.1, // contorno de cada edificio: la «línea gruesa» del dibujo
    espacio: 1.1, // divisiones entre espacios
    apagado: 1, // contorno de edificios apagados
    contexto: 0.9, // calles, banquetas, predio
    perimetro: 2.4, // triángulo / HUB
    flecha: 2,
  },

  contexto: {
    vialidad: '#E2E2DE',
    banquetas: '#EEEEEA',
    verde: '#DDEBD5',
    limite: '#CFCFCA',
    edificios: '#E6E6E2',
  },

  // Categoría de espacio (= dashboard --cat-*)
  categorias: {
    'Trabajo individual': '#257DE0',
    Atención: '#F47230',
    Colaboración: '#00B894',
    Social: '#F2A600',
    Bienestar: '#EE7FAC',
    Especializado: '#008A17',
    Soporte: '#6A4CE2',
    'Por validar': '#C7C7CC',
    'Fuera de análisis': '#8E8E93',
  },
  // Grupo (CD Directivo del espacio), tonos del treemap del dashboard adaptados a fondo blanco
  grupos: {
    Administrativos: '#8CC63F',
    Profesores: '#D93B3B',
    Compartidos: '#9E9EA3',
    'Sin grupo': '#5E5E63',
    'Por validar': '#C7C7CC',
    Honorarios: '#B04FCB',
  },
  // Edificios fantasma: muros translúcidos con línea fina gris; los espacios se ven adentro
  fantasma: { linea: '#8E8E93', lineaApagado: '#D1D1D6', velo: 0.3, veloApagado: 0.55 },
  acento: '#1D1D1F', // perímetro, nodos y flechas del HUB (tinta: el color se reserva para datos)
  lote: '#1D1D1F',

  relleno: '#E8E8ED', // --fill de la app: fondo del control segmentado

  fuente: "'Inter', system-ui, sans-serif",
  // Escala de la app (tokens.css) llevada a 1080p (~×1.4): label 13→18, body 15→20, title 28→46
  texto: {
    sobretitulo: { tam: 17, peso: 600, color: '#6E6E73', tracking: 1.8, halo: 8 }, // «UDEM · ESCENARIO 1»
    titulo: { tam: 46, peso: 600, color: '#1D1D1F', tracking: -0.9, halo: 14 },
    segmento: { tam: 16, peso: 500, color: '#636366' }, // --ink-segment
    edificio: { tam: 19, peso: 600, color: '#1D1D1F' },
    rotulo: { tam: 15, peso: 600, color: '#6E6E73', tracking: 1.5 }, // «ÁREA POR GRUPO» (como «STATS»)
    rotuloChico: { tam: 13, peso: 600, color: '#6E6E73', tracking: 1.2 },
    kpi: { tam: 46, peso: 500, color: '#1D1D1F', tracking: -1 }, // «12,450»
    kpiUnidad: { tam: 22, peso: 500, color: '#6E6E73' }, // «m²»
    cuerpo2: { tam: 17, peso: 450, color: '#6E6E73' },
    fila: { tam: 17, peso: 450, color: '#1D1D1F' },
    celda: { tam: 15, peso: 600, color: '#1D1D1F' },
    celdaCifra: { tam: 14, peso: 450, color: '#515154' }, // --ink-on-glass
    leyenda: { tam: 16, peso: 500, color: '#1D1D1F' },
  },

  // Composición (px a 1080p)
  margen: 88,
  ui: {
    titulo: { y: 152 }, // línea base del título
    segmento: { y: 66, alto: 44, pad: 18 },
    ficha: { x: 1336, y: 176, ancho: 496, treemap: 290, fila: 34, filas: 8 },
  },

  // Cámara axonométrica
  camara: { azimut: -28, elevacion: 38, exagerarZ: 1.6 },
}
