# UGC Ad Studio

Generador de anuncios verticales (720×1280, 24 s) con el formato "reacción + videoclip IA",
obtenido por ingeniería inversa de un reel promocional de una app de música con IA.

Abre `index.html` en el navegador, sube tus clips y exporta un `.webm`.

## Estructura del formato

| Tiempo   | Escena          | Contenido |
|----------|-----------------|-----------|
| 0–3 s    | Gancho dividido | Arriba: selfie con reacción de asombro. Abajo: videoclip IA de la misma persona cantando. Franja blanca central con 2 líneas en mayúsculas negras. |
| 3–9,5 s  | Demo de la app  | Fondo azul marino, logo, tarjetas "Subir foto" + "Subir canción" que se llenan, pastilla de paso, spinner sobre vista borrosa, revelado con subtítulo de letra. |
| 9,5–20 s | Reacción larga  | Vuelve la pantalla dividida mientras suena el estribillo; marca de agua tenue que cambia de posición. |
| 20–24 s  | Cierre          | Ícono con onda de audio, nombre, CTA verde, botón "Descargar" con cursor, insignias de tiendas. |

## Pipeline completo

1. Foto de la persona + canción (propia o con licencia).
2. Modelo foto+audio→video con lip-sync para el clip de abajo (fuera de esta herramienta).
3. Grabar la reacción real en selfie vertical.
4. Componer aquí y exportar.
