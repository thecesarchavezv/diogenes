# Estilo de referencia: reel «Americano vs. Long Black» (Notas de Café)

Fuente: reel de Facebook de «Notas de Café», analizado cuadro a cuadro (dic. 2026).
Formato: vertical 1080×1920, 30 fps, 12.9 s, una sola toma sin cortes.

## Fórmula narrativa (≈13 s)
1. **Proceso A** (0–3 s): se ve la acción paso a paso (agua sobre espresso) con etiquetas.
2. **Revelación A** (3–4 s): el nombre aparece escrito a mano en grande: «AMERICANO».
3. **Proceso B, inverso** (4–6.5 s): el mismo objeto, con el orden al revés (espresso sobre agua).
4. **Revelación B + detalle clave** (6.5–9 s): «LONG BLACK» y una flecha señala la diferencia («crema ✓»).
5. **Comparación + pregunta** (9–11 s): los dos resultados lado a lado, con etiquetas, y «¿cuál pides?» escrito a mano.
6. **Cierre de marca** (11–13 s): se dibuja un corazón y aparece «Notas de Café.»

Es un solo contraste A/B, explicado con un objeto que se transforma frente a la cámara fija, con una pregunta para comentar y la marca al final.

## Look
- **Fondo:** casi negro y cálido (#030201 → café #2A1A0E), con un brillo ámbar desenfocado (bokeh) arriba y viñeta fuerte.
- **Superficie:** mesa oscura brillante; el objeto se refleja abajo, tenue.
- **Marco decorativo:** focos Edison colgantes en las esquinas superiores, en línea blanca tipo gis, con un halo ámbar suave.
- **Objeto principal:** vaso centrado, ilustración semi-realista (degradados, borde de luz, reflejo vertical) y vapor en tres ondas que se mueven siempre.
- **Paleta:** negro y cafés, ámbar #C8862E, naranja de títulos #F2A33A, blanco gis #EDE6DA, azul de selección #3B6FE0 y verde para la palomita.

## Tipografía y texto
- **Subtítulos tipo karaoke** arriba (≈10 % de la altura), en sans blanca. La palabra que se dice va en negrita blanca y las anteriores en gris.
- **Palabra clave «seleccionada»:** recuadro azul con manijas, como texto seleccionado en un editor.
- **Títulos a mano** en naranja, tipo plumón, con trazos de brillo que salen alrededor al aparecer.
- **Etiquetas a mano** en blanco («espresso», «agua», «crema»), con flechas curvas que se dibujan y una palomita verde.

## Movimiento
- Cámara fija. Todo pasa en el objeto: chorros que caen en curva, niveles de líquido que suben, el vaso que se desliza para dejar sitio a la comparación.
- Las anotaciones se dibujan trazo a trazo y el texto entra palabra por palabra, en sincronía con la voz.
- Nada de transiciones vistosas: una sola escena que evoluciona.

## Audio
- Solo voz en off: frases cortas con pausas de 0.3–0.5 s y sin música de fondo perceptible.
- Guion: «Si al espresso le echas agua caliente encima, americano. Pero si echas el espresso sobre el agua, es un long black, y la crema se queda arriba. ¿Tú cuál pides? Síguenos: Notas de Café.»

## Cómo replicarlo en Remotion
- Fondo, focos y vapor en SVG o CSS; vaso y líquidos en SVG con degradados; reflejo con el objeto invertido y opacidad baja.
- Fuente manuscrita (p. ej. *Gochi Hand* o *Caveat*) revelada con clip-path, y flechas con `strokeDashoffset`.
- Subtítulos karaoke sincronizados con los tiempos de la voz, más el recuadro de selección azul en la palabra clave.
- Llevar el tema nuevo a la misma estructura: **A → nombre**, **B (inverso) → nombre + detalle**, **comparación + pregunta**, **marca**.
