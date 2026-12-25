#!/bin/zsh
# MOJI-Produktfilm neu bauen. Aufruf:  ./film.sh alles   oder einzeln: aufnahme | bilder | schnitt
set -e
cd "$(dirname "$0")"
BL=/Applications/Blender.app/Contents/MacOS/Blender
aufnahme() {                       # 1 · die echte App abfilmen (Chrome, kuenstliche Uhr)
  mkdir -p arbeit/schirm; python3 kopie.py
  node server.js arbeit/app 8791 & S=$!; trap "kill $S 2>/dev/null" EXIT; sleep 1
  node aufnahme.js tippen; node aufnahme.js unterschreiben; node aufnahme.js fertig
  python3 schirm.py
  node pdf.js; sips -s format png --resampleHeight 2574 arbeit/blatt.pdf --out arbeit/schirm/a4.png >/dev/null
  python3 -c "from PIL import Image; p='arbeit/schirm/a4.png'; i=Image.open(p).convert('RGBA'); w=Image.new('RGBA',i.size,'white'); w.alpha_composite(i); w.convert('RGB').save(p)"
  kill $S
}
bilder() {                         # 2 · 3D rechnen, je Format 582 Bilder; fertige Bilder bleiben liegen
  for F in quer hoch; do $BL -b --factory-startup -P szene.py -- $F 0 581 1 arbeit/$F 12 75 | grep -E "Error|Traceback" || true; done
  PORTRAET=1 $BL -b --factory-startup -P szene.py -- quer 0 0 1 arbeit/moji >/dev/null
}
schnitt() {                        # 3 · Hintergrund darunter, Film, Standbilder, MOJI
  python3 setzen.py arbeit/quer arbeit/quer-fertig 1920 1080; python3 setzen.py arbeit/hoch arbeit/hoch-fertig 1080 1920
  for F in quer hoch; do
    ffmpeg -v error -y -framerate 30 -i arbeit/$F-fertig/%04d.jpg -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
      -c:v libx264 -preset slow -crf 21 -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart ../website/film-$F.mp4
    python3 -c "from PIL import Image; Image.open('arbeit/$F-fertig/0000.jpg').save('../website/film-$F.webp',quality=82,method=6)"
  done
  python3 -c "from PIL import Image; Image.open('arbeit/moji/moji.png').resize((800,700),Image.LANCZOS).save('../website/moji-3d.webp',quality=90,method=6)"
  python3 teilen.py
}
case "$1" in aufnahme) aufnahme;; bilder) bilder;; schnitt) schnitt;; alles) aufnahme; bilder; schnitt;; *) sed -n 2p "$0";; esac
