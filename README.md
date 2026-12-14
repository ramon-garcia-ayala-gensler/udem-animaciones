# UDEM · Animaciones de escenarios — kit

Kit para hacer los videos de escenarios del campus UDEM con **un solo estilo**: dibujo axonométrico del campus
(volúmenes fantasma con los espacios de color adentro), ficha de datos con el estilo del UDEM-Scenario-Dashboard y
pasos animados a ritmo (96 BPM). El escenario 1 está terminado y es la referencia; los escenarios 2 y 3 parten de
una plantilla.

**No hace falta instalar nada.** Todo corre en Chrome o Edge desde el archivo.

## 0. En línea (lo más fácil)

**https://ramon-garcia-ayala-gensler.github.io/udem-animaciones/** — abre cualquier escenario, revísalo y exporta el
MP4 1080p con el botón del reproductor, todo en el navegador (Chrome o Edge).

Descarga del kit completo en zip: [Releases](https://github.com/ramon-garcia-ayala-gensler/udem-animaciones/releases).

## Hacer tu escenario con Claude Code en la web (claude.ai/code)

No necesitas nada en tu computadora:

1. Pide acceso de colaborador a este repo (o haz un *fork* con tu cuenta de GitHub).
2. En **claude.ai/code** abre una sesión nueva sobre este repo. Claude lee `CLAUDE.md` y sabe cómo trabajar.
3. Escríbele, por ejemplo: *«Haz el escenario 2 con este guion: …»* (pega tu guion o súbelo).
4. Claude propone la tabla de escenas, escribe `kit/escenarios/escenario-2.js`, lo valida y abre un *pull request*.
   Fusiónalo con el botón verde «Merge» y, un minuto después, ábrelo en
   `https://ramon-garcia-ayala-gensler.github.io/udem-animaciones/kit/index.html?e=escenario-2` (recarga la página).
5. Dale tus comentarios con el compás que ves abajo del reproductor (p. ej. «en c12.3 el título se encima»).
6. Cuando te guste, exporta el MP4 con el botón del reproductor y fusiona la rama a `main` (pull request).

¿Usas el chat de claude.ai en lugar de Claude Code? Ve la sección 2.

## 1. Ver y exportar un video desde el zip (sin instalar nada)

1. Descomprime el zip.
2. Abre `kit/index.html` con doble clic (Chrome o Edge). (O usa la versión en línea de la sección 0.)
3. Elige el escenario arriba. Espacio = reproducir/pausar · ← → = un tiempo atrás/adelante · barra = ir a cualquier punto.
4. **Exportar MP4 1080p**: el video se arma cuadro por cuadro en el navegador y se descarga solo (≈1–3 min).
   Sale idéntico cada vez.
5. **Clic sobre el dibujo** → abajo aparecen las coordenadas del piso en metros, p. ej. `[-124, -142]`. Úsalas para
   ubicar lotes, perímetros y edificios nuevos.

## 2. Hacer tu escenario con la app de Claude (claude.ai)

1. Crea un **Proyecto** en claude.ai y sube como conocimiento del proyecto:
   - `README.md` (este archivo)
   - `INSTRUCCIONES-CLAUDE.md`
   - `kit/escenarios/escenario-1.js` (la referencia terminada)
   - `kit/escenarios/escenario-2.js` (la plantilla)
   - Las imágenes de `docs/estilo/` (cómo se ve)
   - Tu guion, en cualquier formato.
2. Pega en las instrucciones del proyecto el contenido de `INSTRUCCIONES-CLAUDE.md`.
3. Pídele: *«Escribe el escenario-2.js para este guion»*. Claude te devuelve el archivo completo.
4. Guárdalo como `kit/escenarios/escenario-2.js` (reemplaza la plantilla), abre `kit/index.html`, elige
   «Escenario 2» y revisa.
5. Si algo no te gusta, dile a Claude qué ves y en qué segundo (el reproductor muestra el compás, p. ej. `c9.3`).
   Si sale un error en rojo, pégaselo tal cual.

## 3. La rejilla (tiempos)

- 96 BPM, 4/4: **1 compás = 2.5 s**, **1 tiempo = 0.625 s**.
- Posiciones: `'c9'` = compás 9; `'c9.3'` = compás 9, tiempo 3; `'c9.3y'` = medio tiempo después.
- Duraciones: `'2t'` = 2 tiempos, `'1c'` = 1 compás, o un número en segundos.
- **Regla de transiciones**: cada escena arranca en el tiempo 1 de su compás. En los tiempos 1–2 sale lo anterior
  (se apaga, se mueve la cámara) y en el tiempo 3 entra el **título** nuevo. Unos 3 compases por escena (~7 s).
- El título anterior sale solo, 2 tiempos antes de que entre el siguiente.

## 4. Catálogo de acciones

Cada acción es un objeto en `acciones: [...]` con `tipo`, `en` (cuándo) y casi siempre `dura` (cuánto).
`edificios` es una lista de nombres (sección 5); si se omite, aplica a todos.

| tipo | qué hace | campos |
|---|---|---|
| `aparecer` | dibuja el campus: plano de contexto y volúmenes que crecen | `dura` |
| `titulo` | título de la escena y paso del control segmentado de arriba | `texto` (3–6 palabras), `paso` (1 palabra) |
| `etiquetas` | muestra (u oculta) los nombres de edificio | `edificios?`, `mostrar: false` para ocultar |
| `camara` | mueve la cámara para encuadrar | `encuadre: 'todos'` o lista; `perimetro: 'id'` (que quepa); `zona: 'izquierda'` (deja lugar a la ficha) o `'centro'`; `zoom` (0.9–1); `azimut`, `elevacion` opcionales |
| `colorear` | colorea los espacios | `por: 'grupo'` \| `'categoria'` \| `'neutro'`; `edificios?` |
| `apagar` | apaga edificios (quedan fantasma gris) | `dejar: [...]` (los que siguen encendidos) o `edificios` |
| `encender` | vuelve a encender | `edificios` |
| `resaltar` | resalta categorías; el resto se atenúa (3D y ficha) | `edificios`, `categorias: [...]`; `null` = quita el resaltado |
| `ficha` | tarjeta de datos: KPI + treemap + tabla. Si ya hay una, se transforma | `por: 'grupo'`/`'categoria'` y `edificios?` (calcula áreas reales) **o** `datos: {Categoría: valor}`; `titulo`, `sub`, `pastilla: 'Escenario'` (cifras propuestas), `unidad: 'pct'` + `kpi: '4 niveles'` |
| `fichaSale` | retira la ficha | — |
| `leyenda` | `ocultar: true` retira la leyenda flotante | `dura` |
| `lote` | lote punteado en el piso | `id`, `rect: [x0, y0, x1, y1]` o `vertices`, `etiqueta` |
| `perimetro` | perímetro que se traza solo | `id`, `abraza: [...]`, `extra: [[x,y],…]`, `forma: 'triangulo'` (por omisión) \| `'casco'`, `margen` (m); o `vertices` |
| `mix` | reasigna categorías en edificios existentes hacia un mix objetivo (por área, determinista) | `edificios`, `objetivo: {Categoría: %}`, `semilla` |
| `edificioNuevo` | levanta un edificio inventado, nivel por nivel | `nombre`, `centro: [x, y]`, `ancho`, `fondo` (m), `giro` (°), `alturaNivel`, `programa`: lista de niveles de abajo hacia arriba, cada uno `[{cat, pct}, …]` (% del edificio total) |
| `hub` | nodos sobre los techos unidos todos con todos, pulsos y etiqueta HUB | `edificios`, `etiqueta`, `dura: '3c'` |

Categorías (claves exactas): `Trabajo individual`, `Colaboración`, `Social` (se muestra «Socialización»),
`Bienestar`, `Soporte`, `Atención`, `Especializado`, `Por validar`.
Grupos: `Administrativos`, `Profesores`, `Compartidos`, `Sin grupo`, `Por validar`, `Honorarios`.

## 5. Edificios

Coordenadas en metros (x al este, y al norte), centro de la huella.

| Nombre exacto | Centro x, y | Altura | Niveles | Espacios |
|---|---|---|---|---|
| Rectoría | 103, 71 | 18 m | 7 | 167 |
| CCU | 123, -181 | 11 m | 3 | 44 |
| Edificio 4 | 15, -46 | 14 m | 3 | 40 |
| CRGS | -126, -40 | 21 m | 5 | 36 |
| ESTOA | -110, 145 | 11 m | 5 | 176 |
| Biblioteca | 162, -96 | 7 m | 3 | 28 |
| Edificio 5 y 6 | 66, -77 | 14 m | 4 | 258 |
| Residencias | -95, -204 | 4 m | 1 | 1 |
| Edificio 3 | 48, -27 | 14 m | 2 | 6 |
| Edificio 2 | 147, -35 | 4 m | 1 | 3 |
| Edificio 9 | -22, -125 | 7 m | 2 | 20 |

El lote libre que usa el escenario 1 va de `[-193, -164]` a `[-59, -121]` (al suroeste de CRGS).
Área programada total: 12,450 m² (787 espacios). Los datos vienen del UDEM-Scenario-Dashboard (sin datos de
personas).

## 6. Reglas de estilo (para que los 3 videos se vean iguales)

- **No toques** `kit/motor/` ni `kit/datos/`: el estilo vive ahí. Cada video solo cambia su `escenario-N.js`.
- Fondo blanco, sin logo. Títulos de 3–6 palabras en español, sin punto final.
- Cifras de propuesta (mix, edificio nuevo) siempre con `pastilla: 'Escenario'`. No inventes cifras de lo
  existente: las fichas con `por` las calculan del modelo.
- Usa los mismos nombres de paso cuando la escena sea la misma (Campus, Grupos, Núcleo, Categorías, Mix, Nuevo, HUB).
- 16:9, 1920×1080, 30 fps. Duración ~45–65 s.

## 7. Estructura

```
kit/index.html              reproductor + exportador MP4 (doble clic)
kit/escenarios/escenario-N.js  ← lo único que cambia cada video
kit/motor/motor.js          motor de dibujo y animación (no tocar)
kit/motor/piel.js           colores, grosores, tipografía (no tocar)
kit/datos/campus.js         modelo 3D y datos del campus (horneado del dashboard)
kit/lib/, kit/fuentes/      mp4-muxer (MIT) e Inter
docs/estilo/index.html      hoja de estilo con 4 cuadros clave
docs/guion.md               guion del escenario 1 por compases (ejemplo)
CLAUDE.md                   instrucciones para Claude Code (local o en la web)
scripts/                    validar (sin dependencias), cuadros, video, transiciones
```

Validar un escenario sin navegador ni instalación: `node scripts/validar.mjs escenario-2`.

Con Node (opcional): `npm install && npx playwright install chromium` y luego `node scripts/video.mjs escenario-2 --720` (borrador) o `--1080`,
`node scripts/cuadros.mjs escenario-2 "c3.4,c9.1"` (cuadros fijos), `node scripts/transiciones.mjs escenario-2`
(revisa que nada salte entre cuadros).
