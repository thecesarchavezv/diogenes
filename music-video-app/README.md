# Tonada: prototipo de app de canciones y videoclips con IA

Réplica funcional del producto central de apps tipo "Donna AI Song & Music Maker":
idea (texto, letra o imagen) → canción completa con voz → videoclip donde **tu foto canta** la canción.

```
node server.mjs          # http://localhost:3000, sin dependencias (Node 18+)
cp .env.example .env     # añade claves para pasar de modo demo a modelos reales
```

| Paso | Endpoint | Proveedor real | Sin clave (demo) |
|---|---|---|---|
| Letra, título y estilo | `POST /api/lyrics` | Claude (Messages API, admite imagen para "Imagen → Canción") | Plantilla local |
| Canción completa | `POST /api/song` | ElevenLabs Music (`/v1/music`) | Melodía sintetizada WAV |
| Videoclip | `POST /api/video` + `GET /api/video/:id` | fal.ai, modelo foto+audio→video con lip-sync (cola asíncrona) | Foto animada + audio |

`ffmpeg` (opcional) recorta el fragmento de la canción que se envía al modelo de video.

## Pantallas
Crear (Descripción / Letra / Imagen, género, ánimo, opciones avanzadas: voz, estudio/en vivo, idioma, duración,
"Inspírame") → progreso → canción (portada, reproductor, letra editable, descarga) → videoclip (foto, fragmento,
generación con sondeo) → Biblioteca (localStorage).

## Falta para producto
Cuentas y pagos (suscripción semanal + créditos), almacenamiento en la nube, extender canción, separación de stems,
clonación de voz propia (con consentimiento), feed social, notificaciones push, apps nativas.
Ver el informe de ingeniería inversa para el detalle.
