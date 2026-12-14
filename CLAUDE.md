# UDEM · Animaciones — instrucciones para Claude (Claude Code, también en la web)

Este repo hace los videos de escenarios del campus UDEM. **Cada video es un solo archivo**:
`kit/escenarios/escenario-N.js`. El motor (`kit/motor/`), la piel (estilo) y los datos (`kit/datos/`) son comunes a
los 3 videos y ya están aprobados: **no los modifiques**. Lee `README.md` (catálogo de acciones, rejilla, edificios)
y `kit/escenarios/escenario-1.js` (la referencia terminada) antes de escribir nada.

La persona con la que trabajas probablemente usa Claude en la web y **no tiene una copia local**: todo lo revisa en
el navegador (GitHub Pages o el enlace de vista previa de la rama). Háblale en español, sin jerga técnica.

## Flujo

1. Pide (o lee) el guion. Propón una **tabla de escenas por compases** (escena · compases · qué pasa · título de 3–6
   palabras · paso de 1 palabra), ~3 compases por escena, 45–65 s en total. Espera su aprobación.
2. Escribe el escenario completo en `kit/escenarios/escenario-N.js` con la forma de `escenario-1.js`
   (`id`, `sobretitulo: 'UDEM · Escenario N'`, `bpm: 96`, mismos `nombres`).
3. **Valida siempre** (no necesita navegador ni `npm install`):
   `node scripts/validar.mjs escenario-N` → debe decir «compila», «se dibuja completo sin errores» y sin avisos.
4. Haz commit, push de tu rama y abre un **pull request a `main`** (`gh pr create`). Dile a la persona que lo
   fusione con el botón verde «Merge» del PR: un minuto después lo ve publicado en GitHub Pages en
   `https://<dueño>.github.io/udem-animaciones/kit/index.html?e=escenario-N` (dueño de `git remote -v`).
   Ahí revisa la animación y exporta el MP4 con el botón «Exportar MP4 1080p» (Chrome o Edge).
   Cada escenario es su propio archivo, así que los PR de distintas personas no chocan. Para cada ronda de cambios,
   repite: commit → PR (o push a la misma rama del PR abierto) → fusionar → recargar la página.
5. Si quieres verla tú: `npm install && npx playwright install chromium`, luego
   `node scripts/cuadros.mjs escenario-N "c3.4,c9.1,c15.3" out/cuadros` y abre los PNG.
   Para revisar que nada salte entre cuadros: `node scripts/transiciones.mjs escenario-N` (debe dar 0 picos).
6. Borrador de video en la nube: `node scripts/video.mjs escenario-N --720` (usa WebCodecs o, si no hay, ffmpeg:
   `apt-get install -y ffmpeg`). El MP4 sale en `out/video/` (ignorado por git); si la persona lo quiere, súbelo a la
   rama en `videos/` o adjúntalo a un release con `gh release`.

## Reglas que no se rompen

- Solo acciones del catálogo de `README.md` y nombres exactos de edificios y categorías (con acentos).
- Cada escena empieza en el tiempo 1 de un compás; en los tiempos 1–2 sale lo anterior; en el 3 entra el `titulo`.
- `perimetro` y `lote` se declaran **antes** que la `camara` que los usa. Con ficha visible, `zona: 'izquierda'`.
- Cifras de propuesta siempre con `pastilla: 'Escenario'`; cifras de lo existente nunca a mano (usa `ficha` con
  `por` y `edificios`). El `programa` de un `edificioNuevo` suma 100 %.
- Para ubicar un lote o edificio nuevo, la persona hace clic en el dibujo de la vista previa y te pasa `[x, y]`.
- Sin logo, fondo blanco, títulos sin punto final. 1920×1080, 30 fps.
- No toques `kit/motor/`, `kit/datos/`, `kit/index.html` salvo que la persona lo pida explícitamente y entienda que
  cambia el estilo de los 3 videos.
- `scripts/hornear.ts` necesita el repo privado del dashboard: no lo corras.
