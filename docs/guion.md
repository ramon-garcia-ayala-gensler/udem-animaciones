# Guion v2 por compases — Animación 1 · «Un núcleo que se vuelve HUB»

**Rejilla:** 96 BPM, 4/4 → compás = 2.5 s, tiempo = 0.625 s. **25 compases = 62.5 s.** Sin audio: la rejilla
ordena los cortes y las entradas, no suena. Notación: `c9.2` = compás 9, tiempo 2; `c9.2y` = medio tiempo después.

Cada escena empieza con su **compás de transición**: en los tiempos 1–2 sale lo anterior, escalonado (primero el
título, luego las capas), y en el tiempo 3 entra lo nuevo. Nunca se vacía la pantalla.

Composición fija: campus en axonométrico al centro-izquierda; **ficha** (treemap) a la derecha, en una tarjeta
blanca con borde de línea; **título** arriba a la izquierda. Cámara: una sola curva suave por escena, nunca rebota.

| # | Escena | Compases | Seg. | Título en pantalla | Qué pasa (posiciones) |
|---|---|---|---|---|---|
| 1 | Campus | c1–c3 | 0.0–7.5 | **Campus UDEM hoy** | c1.1 el contexto (calles, banquetas, predio) se dibuja en línea fina, de izquierda a derecha. c1.3 los edificios suben piso por piso, en gris claro con contorno grueso, escalonados por edificio (c1.3–c2.4). c3.1 título y nombres de edificio (ESTOA, Rectoría, CRGS, 4, 5 y 6…). c3 se sostiene. |
| 2 | Grupos y ficha | c4–c7 | 7.5–17.5 | **Quién usa el espacio** | c4.1–c4.2 sale el título anterior. c4.3 barrido de color por grupo, edificio por edificio (c4.3–c5.4): Administrativos, Profesores, Compartidos, Sin grupo. c5.3 leyenda. c6.1 entra la ficha: treemap «Área por grupo» con m² y % (cifras reales). c6.3 las cifras cuentan hasta su valor. c7 se sostiene. *(Fusiona los pasos 2 y 3 del brief.)* |
| 3 | Núcleo | c8–c10 | 17.5–25.0 | **Un núcleo de 4 edificios** | c8.1 se apagan los demás edificios (pasan a contorno gris, sin relleno), escalonado en 2 tiempos. c8.3–c9.4 la cámara se acerca al núcleo con una sola curva. c9.1 el triángulo se dibuja (draw-on) abrazando Edificio 4, Edificio 5 y 6, CRGS, Rectoría **y el lote vacío** (punteado, «Disponible»). c10.1 el treemap se reacomoda al área de los 4 edificios. |
| 4 | Categorías | c11–c15 | 25.0–37.5 | **Qué tipo de espacio hay** | c11.1 los 4 edificios cambian a color por categoría (barrido), el treemap pasa a «Área por categoría». c12.1 resalta **Trabajo individual** (el resto se atenúa) y su cifra en la ficha. c13.1 **Colaboración**. c14.1 **Social y Bienestar**. c15.1 **todo lo demás** (Atención, Soporte, Especializado…) y todo se enciende de nuevo. |
| 5 | Nuevo mix | c16–c18 | 37.5–45.0 | **Escenario: nuevo mix** | c16.1 rótulo «Escenario» (pastilla). c16.3–c17.4 los espacios existentes cambian de tipo en oleada aleatoria (semilla fija) hasta el mix: **55 % oficinas · 20 % colaboración · 15 % socialización · 5 % soporte · 5 % bienestar**. El treemap anima a esas proporciones en paralelo. c18 se sostiene. |
| 6 | Edificio nuevo | c19–c21 | 45.0–52.5 | **Un edificio nuevo** | c19.1 el lote punteado se ilumina. c19.3–c20.4 el edificio sube piso por piso con sus interiores ya en color: **38 % socialización · 38 % colaboración · 19 % oficinas (arriba) · 5 % soporte**. c20.1 ficha propia del edificio nuevo (mini-treemap). Queda dentro del triángulo. c21 se sostiene. |
| 7 | HUB | c22–c25 | 52.5–62.5 | **El núcleo como HUB** | c22.1 sale la ficha; la cámara se aleja un poco (c22.1–c22.4). c22.3 aparece un nodo (círculo) sobre cada uno de los 5 edificios. c23.1–c24.2 flechas curvas entre nodos, una tras otra, en ambos sentidos. c24.1 el triángulo se engrosa y aparece la etiqueta **HUB** en su centro. c25 se sostiene en el cuadro final (sin logo). |

## Cifras

- Escenas 2–4: **reales**, calculadas de la base del dashboard al hornear los datos (no se escriben a mano).
- Escenas 5–6: **escenario** (proporciones del brief). Se rotulan «Escenario». «Oficinas» = categoría *Trabajo
  individual*; «socialización» = *Social*.

## Cambios frente al brief

- Pasos 2 y 3 en una sola escena (el treemap entra cuando ya se ven los colores): ahorra un compás de transición.
- El triángulo incluye el lote vacío desde la escena 3 (decisión del brainstorm).
- Escena 4: «socialización y bienestar» se resaltan juntas, como en el brief.
