# HANDOFF: reel de Diógenes (música + texto animado)

> Para la próxima sesión: lee este archivo primero. Todo lo necesario está en [`video-reel/`](video-reel/).

## Objetivo

Convertir un video vertical de 20 s, donde Diógenes (un golden retriever animado) se presenta, en un reel
estilo Instagram/TikTok para niños de 6 años. Debe tener:

- música alegre que no tape la voz,
- texto grande y animado sincronizado con la narración, con "Diógenes" resaltado,
- la voz original intacta.

**Narración** (20 s):
> ¡Hola pequeños exploradores! Soy Diógenes. ¿Les gustan las aventuras? A mí me encantan. Un día conocí a
> una niña con unas botas amarillas y pasó algo increíble. ¿Quieren descubrirlo? Busquen mis aventuras en
> libros para colorear y en ebook. ¡Nos vemos pronto!

## Hecho

| Versión | Música | Estado |
|---|---|---|
| v1 | `musica_suave_v1.mp3`: piano y guitarra suaves (ElevenLabs Music v2.5) | Descartada: "muy pasiva", y al principio estaba muy baja |
| A | `musica_A_techno.mp3`: pop electrónico a 120 BPM (ElevenLabs Music v2) | **Elegida por César** |
| B | `musica_B_electrohouse.mp3`: electro-house a 124 BPM | Descartada |
| Texto v2 | Texto animado con los tiempos corregidos, sobre la música A | Último aprobado en cuanto a tiempos |
| Electro pop | `musica_electropop.mp3`: 130 BPM en Fa mayor, **sintetizada con código** (`electropop.py`), sin IA | **Pendiente de opinión de César** |

## Cómo rehacer todo (unos 30 s)

```bash
cd video-reel
scripts/build.sh                                   # música A + texto -> out/diogenes_reel.mp4
scripts/build.sh assets/musica_electropop.mp3 out/electropop.mp4
TARGET_DB=-21 scripts/build.sh                     # música 3 dB más fuerte
scripts/build.sh assets/musica_A_techno.mp3 out/sin_texto.mp4 --sin-texto
python3 scripts/textfx.py preview 2.9 11.6         # PNG del texto en esos segundos -> work/
python3 scripts/electropop.py assets/x.wav         # vuelve a sintetizar la pista electro pop
```

Requisitos: `ffmpeg`, Python con `Pillow` y `numpy`, y además `scipy` para `electropop.py` y `fonttools` para
las tipografías. `setup_fonts.sh` descarga las tipografías solo, vía npm.

## Archivos clave

- `video-reel/assets/diogenes_original.mp4`: el video original (576×1008, 24 fps, 20.04 s, voz en AAC).
- `video-reel/scripts/build.sh`: arma el reel completo en 5 pasos comentados, incluida la prueba de nulidad.
- `video-reel/scripts/textfx.py`: el texto animado.
  - La lista `GA` contiene los grupos de palabras con el **segundo exacto** en que entra cada una. Para
    corregir la sincronía, edita esos números.
  - `STYLES` define tipografías, colores y contornos. `sprite_state()` define las animaciones (pop, slide,
    drop, spin), la flotación y la salida.
  - Decoraciones: `swoosh` (trazo debajo de la palabra), `sparkle` (destellos), `burst` (explosión de cómic)
    y `hero` (el tratamiento de "DIÓGENES").
- `video-reel/scripts/electropop.py`: el sintetizador.
  - Progresión de acordes `prog` (Fa–Do–Rem–Sib) y estribillo `hookA`/`hookB` como (tiempo, nota MIDI,
    duración).
  - Bombo, palmas, platillos y bajo, más un "pump" que hace latir toda la música con el bombo.

## Lo que se aprendió (conceptos para estudiar)

1. **Ducking (sidechain):** la música baja sola cuando entra la voz. Un ducking fuerte "bombea" y se come
   sílabas: en v1 "increíble" se escuchaba "increble". La solución fue un ducking suave
   (`ratio=2`, `attack=150 ms`, `release=900 ms`).
2. **Nunca procesar la voz:** se mezcla con `amix normalize=0` y sin limitador, y luego se hace la
   **prueba de nulidad**: mezcla − música − voz original. Si el resultado está alrededor de −90 dB, la voz
   es idéntica a la original.
3. **Niveles en dB:** la voz tiene un promedio de −18 dB. La música quedó entre 10 y 12 dB por debajo de la
   voz en las pausas, y más baja mientras hay narración. A 16 dB por debajo, César la sintió "casi
   inaudible".
4. **Sincronizar sin transcripción:** se detectan las pausas con el filtro `silencedetect` de ffmpeg y una
   curva de energía, y luego se reparten las frases por sílabas.
   - El primer intento salió **desfasado un tramo completo**. Se detectó porque, con la asignación correcta,
     la velocidad del narrador da constante, unas 5.5 sílabas por segundo, en todas las frases.
   - Esa velocidad sirve de control: si una frase sale a 8–10 sílabas por segundo, está mal asignada.
5. **Análisis de una referencia musical:** tempo (BPM) por autocorrelación del flujo espectral, tonalidad
   por cromagrama y reparto de energía por bandas. La referencia de César (una canción infantil
   "Oh, oh, Lily") dio:
   - unos 131 BPM, en Fa mayor;
   - alrededor del 75% de la energía en graves (menos de 150 Hz), poquísimos agudos y una melodía sostenida
     en los medios.
6. **Estilo reel:**
   - Grupos de 2 o 3 palabras, cada uno visible hasta que entra el siguiente. Si se quitan muy rápido, se
     siente "acelerado".
   - Entradas de unos 0.3 s con rebote.
   - Contorno grueso con sombra.
   - Texto en el tercio inferior, sin tapar la cara y dejando libre la franja de botones de la app
     (abajo y a la derecha).

## Limitaciones del entorno (para no repetir errores)

- **Higgsfield** (generación de música con IA): quedan **0.59 créditos**.
  - ElevenLabs Music v2 de 20 s cuesta 1.28 créditos; la v2.5 cuesta 2.91.
  - `batch_size` no entregó varias pistas: hay que pedirlas una por una. Pedir dos a la vez dio un error de
    límite de frecuencia (429).
- **Descargar resultados de Higgsfield:** el host `d8j0ntlcm91z4.cloudfront.net` solo está permitido en el
  entorno en la nube **"diogenes"**, no en "Default". Hay que cambiar la sesión a ese entorno.
- **Transcripción:** enviar el audio a Whisper (OpenAI) fue bloqueado por el sistema de permisos, y los
  modelos locales no se pueden descargar porque HuggingFace está bloqueado. Lo práctico es pedirle a César
  el texto.
- **Tipografías:** se instalan vía npm (`@fontsource/*`), porque Google Fonts no es accesible.

## Pendiente

1. César debe escuchar `electropop.mp3` y decidir entre:
   - quedarse con la música A,
   - ajustar la pista sintetizada (melodía, volumen, tempo),
   - o recargar Higgsfield para generar una versión con IA usando el prompt de abajo.
2. Confirmar la sincronía del texto en la v2, palabra por palabra, y ajustar los tiempos en `GA` si hace
   falta.
3. Idea opcional: convertir `build.sh` + `textfx.py` en una plantilla reutilizable para los siguientes
   videos de Diógenes. Lo único que cambia por video es la lista `GA`.

**Prompt listo para Higgsfield** (`elevenlabs_music_v2` o `v2_5`, `force_instrumental: true`,
`duration: 20`):
> Catchy kids electro-pop instrumental, 130 BPM, F major, I–V–vi–IV progression. Punchy four-on-the-floor
> kick, claps on 2 and 4, bouncy octave synth bass with sidechain pumping, offbeat chord stabs, and a
> sing-along marimba/pluck hook in the mid range. Joyful, makes kids want to jump and dance. No vocals, no
> shrill high leads; leave space for a narrator. Quick intro, clean ending.

## Preguntas abiertas

- ¿El reel final lleva un cierre con logo, portada del libro o enlace? Todavía no se ha pedido.
- ¿Se publicará en ambos formatos (Instagram y TikTok) con los mismos márgenes de seguridad?
