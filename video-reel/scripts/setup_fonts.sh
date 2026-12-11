#!/usr/bin/env bash
# Descarga las 5 tipografías (licencia OFL) desde npm/fontsource y las convierte a TTF.
# Se usa npm porque Google Fonts no siempre es accesible desde el entorno en la nube.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p fonts work/fonts_dl
pip install -q fonttools >/dev/null 2>&1 || true
cd work/fonts_dl
for spec in luckiest-guy:400 fredoka:700 bangers:400 chewy:400 lilita-one:400; do
  name=${spec%%:*}; weight=${spec##*:}
  [ -f "../../fonts/${name}-latin-${weight}.ttf" ] && continue
  npm pack "@fontsource/${name}" --silent >/dev/null
  rm -rf "$name" && mkdir "$name" && tar xzf fontsource-${name}-*.tgz -C "$name" --strip-components=1
  python3 -I -c "
from fontTools.ttLib import TTFont; import sys
t = TTFont(sys.argv[1]); t.flavor = None; t.save(sys.argv[2])" \
    "$name/files/${name}-latin-${weight}-normal.woff" "../../fonts/${name}-latin-${weight}.ttf"
done
ls ../../fonts
