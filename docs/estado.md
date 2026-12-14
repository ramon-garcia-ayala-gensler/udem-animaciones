# Estado — UDEM · Animaciones de escenarios

Tres animaciones cortas (una por escenario) sobre el campus UDEM, con el modelo 3D y los datos del
[UDEM-Scenario-Dashboard](C:\dev\UDEM-Scenario-Dashboard). Este repo produce la **animación 1**, que fija el estilo y
la plantilla. Las otras dos las hace otra persona desde la app de Claude (sin terminal).

Skill: `teaser-motion-video` (método: escalera de menos a más, rejilla por compases). Rama: `feat/video`.

## Etapa actual

**Peldaño 1 — Guion por compases**: `docs/guion.md` escrito, **esperando aprobación**.

Siguiente paso exacto: con el guion aprobado, pasar al peldaño 3 (piel y assets): hornear los datos del dashboard
a `datos/campus.js`, escribir el motor HTML (`motor/`) y `docs/estilo/index.html` con 4 cuadros clave.

## Decisiones

| Tema | Decisión | Fecha |
|---|---|---|
| Motor | **Un motor HTML para todo**: canvas 2D determinista `render(t)`, scripts clásicos (abre con doble clic, sin Node), exporta MP4 desde el navegador. Mismo motor para el máster. Sin Remotion. | 2026-12-14 |
| Uso y audio | Slide de PowerPoint, **sin audio**. La rejilla (96 BPM) es invisible: solo ordena las transiciones. Sin pista guía .wav ni voz. | 2026-12-14 |
| Formato | 16:9, 1920×1080, fondo blanco limpio. | 2026-12-14 |
| Duración | ~60 s (25 compases × 2.5 s = 62.5 s), unos 7 s por paso. | 2026-12-14 |
| Triángulo | Abraza el lote del edificio nuevo **desde el paso 4** (lote punteado «disponible»); el paso 7 lo llena. | 2026-12-14 |
| Grupos | Como el treemap del dashboard: cada espacio según quién lo ocupa → Administrativos, Profesores, Compartidos (ambos), Sin grupo. Cifras reales de la base. | 2026-12-14 |
| Cierre | Termina en el HUB, **sin logo** (excepción explícita del usuario: la slide ya lleva marca). | 2026-12-14 |
| Textos | Título corto por paso (3–6 palabras) + ficha/treemap con cifras. | 2026-12-14 |
| Repo | GitHub **público** en la cuenta personal (`ramon-garcia-ayala-gensler`). Pendiente confirmar el contenido de datos antes de publicar (sin personas ni .xlsx). | 2026-12-14 |
| Cifras de escenario | Los mixes de los pasos 6 y 7 se rotulan «Escenario»; el reparto por espacio es aleatorio con semilla fija (siempre igual). | 2026-12-14 |
| Estilo | «Dibujo 3D, línea gruesa»: axonométrico, contorno oscuro grueso, rellenos planos, fondo blanco. Referencia de oficio: CAT-TRACSA (orden del pintor). | 2026-12-14 |

## Bitácora

- 2026-12-14 · Brainstorm y dos rondas de preguntas. Datos: `references/Campus_Space_Explorer/explorer/data.json`
  (786 espacios con huella, cota, altura, edificio y categoría; 1,684 personas con grupo Administrativo/Profesor) y
  `_entrada/` del dashboard (campus.3dm, contexto.json, colaboradores.xlsx).
