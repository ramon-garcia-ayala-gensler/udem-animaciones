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
    envolvente: 2.8, // contorno de cada edificio: la «línea gruesa» del dibujo
    espacio: 1.1, // divisiones entre espacios
    apagado: 1.4, // contorno de edificios apagados
    contexto: 0.9, // calles, banquetas, predio
    perimetro: 5, // triángulo / HUB
    flecha: 3.5,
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
  acento: '#1D1D1F', // perímetro, nodos y flechas del HUB (tinta: el color se reserva para datos)
  lote: '#1D1D1F',

  fuente: "'Inter', system-ui, sans-serif",
  texto: {
    sobretitulo: { tam: 20, peso: 600, color: '#6E6E73', tracking: 2.4, halo: 8 }, // «UDEM · ESCENARIO 1»
    titulo: { tam: 60, peso: 650, color: '#1D1D1F', tracking: -1.2, halo: 14 },
    edificio: { tam: 21, peso: 600, color: '#1D1D1F' },
    fichaTitulo: { tam: 24, peso: 650, color: '#1D1D1F' },
    celda: { tam: 19, peso: 600 },
    celdaCifra: { tam: 17, peso: 450 },
    leyenda: { tam: 19, peso: 500, color: '#1D1D1F', halo: 8 },
  },

  // Composición (px a 1080p)
  margen: 88,
  ficha: { x: 1300, y: 250, ancho: 532, alto: 560, radio: 18, borde: 2.4 },

  // Cámara axonométrica
  camara: { azimut: -28, elevacion: 38, exagerarZ: 1.6 },
}
