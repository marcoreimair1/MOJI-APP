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
  node pdf.js; osascript -l JavaScript pdf_bild.js $PWD/arbeit/blatt.pdf $PWD/arbeit/schirm/a4.png 2574 >/dev/null
  kill $S
}
bilder() {                         # 2 · 3D rechnen, je Format 582 Bilder; fertige Bilder bleiben liegen
  # Blender hoert selten einmal ohne Fehler auf: ein weiterer Lauf holt dann nur die fehlenden Bilder
  for F in quer hoch; do for versuch in 1 2 3 4; do
    [ $(ls arbeit/$F 2>/dev/null | wc -l) -ge 582 ] && break
    $BL -b --factory-startup -P szene.py -- $F 0 581 1 arbeit/$F 12 75 | grep -E "BILD|Error|Traceback" || true
  done; [ $(ls arbeit/$F | wc -l) -ge 582 ] || { echo "$F unvollstaendig"; exit 1; }; done
  PORTRAET=1 $BL -b --factory-startup -P szene.py -- quer 0 0 1 arbeit/moji >/dev/null
}
schnitt() {                        # 3 · Hintergrund darunter, Film, Standbilder
  python3 setzen.py arbeit/quer arbeit/quer-fertig 1920 1080; python3 setzen.py arbeit/hoch arbeit/hoch-fertig 1080 1920
  for F in quer hoch; do
    ffmpeg -v error -y -framerate 30 -i arbeit/$F-fertig/%04d.jpg -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
      -c:v libx264 -preset slow -crf 21 -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart ../website/film-$F.mp4
    python3 -c "from PIL import Image; Image.open('arbeit/$F-fertig/0000.jpg').save('../website/film-$F.webp',quality=82,method=6)"
  done
  python3 teilen.py
}
case "$1" in aufnahme) aufnahme;; bilder) bilder;; schnitt) schnitt;; alles) aufnahme; bilder; schnitt;; *) sed -n 2p "$0";; esac
