#!/usr/bin/env bash
# Arma el reel completo: voz original intacta + música con "ducking" suave + texto animado.
#
#   scripts/build.sh [pista_de_musica] [salida.mp4] [--sin-texto]
#
# Ejemplos:
#   scripts/build.sh                                       # música A (techno, la elegida)
#   scripts/build.sh assets/musica_electropop.wav out/prueba_electropop.mp4
#
# Requisitos: ffmpeg, python3 con Pillow, numpy (y scipy solo para electropop.py).
set -euo pipefail
cd "$(dirname "$0")/.."

MUSIC=${1:-assets/musica_A_techno.mp3}
OUT=${2:-out/diogenes_reel.mp4}
TEXT=1; [ "${3:-}" = "--sin-texto" ] && TEXT=0
SRC=assets/diogenes_original.mp4
TARGET_DB=${TARGET_DB:--24}   # nivel medio de la música antes del ducking (más alto = más fuerte). La v2 aprobada usó -25.
mkdir -p work out "$(dirname "$OUT")"

[ -f fonts/fredoka-latin-700.ttf ] || scripts/setup_fonts.sh

# 1) Voz original, decodificada sin tocar (float 32)
ffmpeg -v error -y -i "$SRC" -vn -c:a pcm_f32le work/voz.wav

# 2) Pista de música: nivelada, agudos un poco suavizados, ducking suave guiado por la voz
MEAN=$(ffmpeg -hide_banner -i "$MUSIC" -af volumedetect -f null - 2>&1 | awk '/mean_volume/{print $5}')
GAIN=$(python3 -c "print(round($TARGET_DB-($MEAN),1))")
echo "música: nivel medio ${MEAN} dB -> ganancia ${GAIN} dB"
ffmpeg -v error -y -i work/voz.wav -i "$MUSIC" -filter_complex "\
[1:a]asetpts=PTS-STARTPTS,aresample=44100,aformat=sample_fmts=flt:channel_layouts=stereo,apad,atrim=0:20.06,\
highshelf=f=5000:g=-3,volume=${GAIN}dB,afade=t=in:d=0.3,afade=t=out:st=18.5:d=1.56[m];\
[m][0:a]sidechaincompress=threshold=0.05:ratio=2:attack=150:release=900[out]" \
  -map "[out]" -c:a pcm_f32le work/stem.wav

# 3) Mezcla: voz + música, SIN normalizar ni limitar (la voz no se altera)
ffmpeg -v error -y -i work/voz.wav -i work/stem.wav \
  -filter_complex "[0:a][1:a]amix=inputs=2:duration=first:normalize=0[out]" -map "[out]" -c:a pcm_f32le work/mezcla.wav

# 4) Prueba de nulidad: mezcla - música - voz debe dar ~ -90 dB (voz idéntica)
ffmpeg -hide_banner -i work/mezcla.wav -i work/stem.wav -i work/voz.wav -filter_complex \
  "[1:a]volume=-1[n];[0:a][n]amix=inputs=2:normalize=0[r];[2:a]volume=-1[v];[r][v]amix=inputs=2:normalize=0,volumedetect" \
  -f null - 2>&1 | awk '/max_volume/{print "residuo de voz (debe ser ~ -90 dB):", $5, "dB"}'

# 5) Video: texto animado (Pillow -> frames RGBA) encima del original + audio mezclado
if [ $TEXT = 1 ]; then
  python3 scripts/textfx.py | ffmpeg -v error -y -i "$SRC" -i work/mezcla.wav \
    -f rawvideo -pix_fmt rgba -s 576x1008 -r 24 -i - \
    -filter_complex "[0:v][2:v]overlay=0:0:format=auto,format=yuv420p[v]" \
    -map "[v]" -map 1:a -c:v libx264 -preset slow -crf 17 -c:a aac -b:a 320k -shortest -movflags +faststart "$OUT"
else
  ffmpeg -v error -y -i "$SRC" -i work/mezcla.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest "$OUT"
fi
echo "listo: $OUT ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT") s)"
