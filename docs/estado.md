# Estado — UDEM · Animaciones de escenarios

Tres animaciones cortas (una por escenario) sobre el campus UDEM, con el modelo 3D y los datos del
[UDEM-Scenario-Dashboard](C:\dev\UDEM-Scenario-Dashboard). Este repo produce la **animación 1**, que fija el estilo y
la plantilla. Las otras dos las hace otra persona desde la app de Claude (sin terminal).

Skill: `teaser-motion-video` (método: escalera de menos a más, rejilla por compases). Rama: `feat/video`.

## Etapa actual

**Peldaño 3 — Piel y motor**: `docs/estilo/index.html` (4 cuadros clave + hoja de elementos), **esperando aprobación**.
El motor ya anima los 7 pasos completos (`kit/index.html?e=escenario-1`).

Siguiente paso exacto: con la piel aprobada, peldaño 8 (animación): exportar el MP4 720p/1080p30 desde el kit,
revisión de transiciones (`ritmo.md` §7) con hojas de contacto, y armar el kit portátil (LEEME, prompt para claude.ai,
zip) + repo público.

## Decisiones

| Tema | Decisión | Fecha |
|---|---|---|
| Motor | **Un motor HTML para todo**: canvas 2D determinista `render(t)`, scripts clásicos (abre con doble clic, sin Node), exporta MP4 desde el navegador. Mismo motor para el máster. Sin Remotion. | 2026-12-14 |
| Uso y audio | Slide de PowerPoint, **sin audio**. La rejilla (96 BPM) es invisible: solo ordena las transiciones. Sin pista guía .wav ni voz. | 2026-12-14 |
| Formato | 16:9, 1920×1080, fondo blanco limpio. | 2026-12-14 |
| Duración | ~60 s (25 compases × 2.5 s = 62.5 s), unos 7 s por paso. | 2026-12-14 |
| Triángulo | Abraza el lote del edificio nuevo **desde el paso 4** (lote punteado «disponible»); el paso 7 lo llena. | 2026-12-14 |
| Grupos | Como el treemap del dashboard: por el campo «CD Directivo» de cada espacio → Administrativos, Profesores, Compartidos (ambos), Sin grupo, Por validar, Honorarios. Cifras reales de la base. | 2026-12-14 |
| Cierre | Termina en el HUB, **sin logo** (excepción explícita del usuario: la slide ya lleva marca). | 2026-12-14 |
| Textos | Título corto por paso (3–6 palabras) + ficha/treemap con cifras. | 2026-12-14 |
| Repo | GitHub **público** en la cuenta personal (`ramon-garcia-ayala-gensler`). Publicado 2026-12-14: https://github.com/ramon-garcia-ayala-gensler/udem-animaciones (main + feat/video; release v1.0 con el zip). Datos sin personas ni .xlsx. | 2026-12-14 |
| Cifras de escenario | Los mixes de los pasos 6 y 7 se rotulan «Escenario»; el reparto por espacio es aleatorio con semilla fija (siempre igual). | 2026-12-14 |
| Estilo | «Dibujo 3D, línea gruesa» + **estilo de la app** (UDEM-Scenario-Dashboard): sólidos blancos con línea sin líneas ocultas, vidrio cuando llevan datos, divisiones blancas; interfaz con tokens del dashboard (tarjeta Stats con KPI + treemap + tabla, control segmentado de pasos, rótulos en mayúsculas). Pedido: «más limpio», «usa el estilo de la app». | 2026-12-14 |

## Estructura

- `kit/` — lo que se comparte (repo/zip): `index.html` (reproductor + exportar MP4), `motor/motor.js` (no se edita),
  `motor/piel.js` (estilo común), `escenarios/escenario-N.js` (lo único que se edita por animación),
  `datos/campus.js` (horneado), `fuentes/`, `lib/mp4-muxer.js` (MIT).
- `scripts/hornear.ts` — datos del dashboard → `kit/datos/campus.js` (con `prepare` y `DEFAULTS` del dashboard).
- `scripts/cuadros.mjs` — stills con Chrome sin interfaz (`node scripts/cuadros.mjs escenario-1 c3.4,c7.2 out/x --1080`).

## Bitácora

- 2026-12-14 · Brainstorm y dos rondas de preguntas. Datos: `references/Campus_Space_Explorer/explorer/data.json`
  (786 espacios con huella, cota, altura, edificio y categoría; 1,684 personas con grupo Administrativo/Profesor) y
  `_entrada/` del dashboard (campus.3dm, contexto.json, colaboradores.xlsx).
- 2026-12-14 · Guion v2 aprobado. Sin pista guía .wav (sin audio): la rejilla vive en el motor.
- 2026-12-14 · Grupos: el treemap del dashboard agrupa por «CD Directivo» del espacio (no por personas ubicadas):
  Administrativos 7,874 · Profesores 2,051 · Sin grupo 1,688 · Compartidos 442 · Por validar 385 · Honorarios 11 m²
  (de 12,450 m²). Difiere de la captura del usuario (7,347 / 2,224 / 1,601 / 822): otra versión de la base.
- 2026-12-14 · Motor canvas 2D: axonometría (az −28°, el 38°, z × 1.6), orden del pintor por edificio/nivel/profundidad,
  caja de línea gruesa por edificio (no en contornos > 10,000 m² como ESTOA), triángulo mínimo calculado (penaliza
  triángulos delgados), etiquetas sin encimarse, HUB con nodos en la punta de la guía. Edificio nuevo 58 × 20 m,
  4 niveles, en el lote [-193,-164,-59,-121] (medido de la captura).
- 2026-12-14 · Usuario: «mayor limpieza de líneas» → contornos simplificados (DP 1.2 m), sólidos blancos por orden del
  pintor (sin líneas ocultas), vidrio para los coloreados, divisiones blancas, guías cortas, contexto tenue.
- 2026-12-14 · Usuario: «más limpio, usa el estilo de la app» → interfaz con tokens del dashboard (tarjeta Stats,
  control segmentado de pasos, etiquetas con halo sin pastilla, botón negro para HUB/Escenario), líneas más finas.
- 2026-12-14 · Usuario: «sin líneas gruesas, edificios ghosted» → cascarones fantasma (muros blancos al 30 %, línea
  1.1 px #8E8E93; apagados 55 % y #D1D1D6), espacios siempre visibles; perímetro 2.4 px, flechas 2 px.
- 2026-12-14 · Usuario: «mejora overall el diseño» → auditoría con hoja de contacto (16 cuadros). Cambios:
  encuadre con aire (el triángulo ya no toca orillas); viñeta radial que apaga el contexto hacia las orillas;
  sombra de contacto bajo cada volumen; triángulo con velo 3 % y vértices chicos; HUB rediseñado: nodos sobre los
  techos, aristas rectas finas de doble punta entre todas las parejas, pulsos que viajan por ellas, y la pastilla
  HUB rotula la zona en espacio libre (ya no tapa nombres).
- 2026-12-14 · Usuario: «unifica los nombres como en el guion» → `ESCENARIO.nombres` renombra en todo el video
  (fichas, tabla, leyenda): Social → «Socialización». «Trabajo individual» se queda en todo el video (nombre del paso 5
  y del dashboard; el guion dice «oficinas» en 6–7). Se quitó el renombre por ficha (TI→Oficinas).
- 2026-12-14 · Revisión de transiciones (scripts/transiciones.mjs, 1875 cuadros a 30 fps): se corrigieron saltos
  del resaltado en la ficha, reacomodo del treemap (ahora viaja entre mosaico de salida y de llegada), filas que
  saltaban, unidad m²→% y negritas del paso. Resultado: 0 picos. Borrador 720p30 exportado con WebCodecs
  (out/video/escenario-1_720p30_borrador.mp4, 22 MB).
- 2026-12-14 · Paquete para el equipo: out/UDEM-Animaciones-kit.zip (LEEME.md con catálogo y edificios,
  INSTRUCCIONES-CLAUDE.md para Proyecto de claude.ai, plantillas escenario-2/3, clic → coordenadas en el reproductor,
  borrador de referencia). Probado descomprimido: los 3 escenarios cargan sin errores.
  Repo público publicado con release v1.0 (zip). **Siguiente:** retroalimentación del borrador 720p → máster 1080p
  (solo con autorización explícita).
