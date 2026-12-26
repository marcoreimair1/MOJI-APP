#!/bin/zsh
# ./karten.sh aufnahme | bilder [karte…] | schnitt [karte…] — die sechs Karten unter dem Film, siehe LIESMICH.md
cd "$(dirname "$0")"; ALLE=(sicher plan urlaub blatt buero team); was=$1; shift; K=(${@:-$ALLE})
BLENDER=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}; export PORT=${PORT:-8797}
case $was in
aufnahme)
  python3 kopie.py; node server.js arbeit/app $PORT >/dev/null & SP=$!; sleep .5; mkdir -p arbeit/karten/blatt
  for k in sicher plan urlaub buero team; do node karten-aufnahme.js $k || exit 1; done
  TAGE='{"2027-10-04":{"t":"urlaub","s":"full"},"2027-10-05":{"t":"urlaub","s":"full"},"2027-10-14":{"t":"zeit","za":1.5},"2027-10-20":{"t":"krank","s":"full"}}' PDF=arbeit/karten/blatt/blatt.pdf node pdf.js; kill $SP
  osascript -l JavaScript pdf_bild.js $PWD/arbeit/karten/blatt/blatt.pdf $PWD/arbeit/karten/blatt/a4.png 2574 >/dev/null
  python3 karten_bilder.py;;
bilder)
  # halb geschriebene Bilder nach einem Abbruch wegraeumen
  python3 -c "import glob,os; from PIL import Image
for p in glob.glob('arbeit/karten/*/roh/*.png'):
    try: Image.open(p).load()
    except Exception: print('halb:',p); os.remove(p)"
  for k in $K; do for versuch in 1 2 3; do      # fertige Bilder bleiben liegen, ein zweiter Lauf holt nur die fehlenden
    [ $(ls arbeit/karten/$k/roh 2>/dev/null | wc -l) -ge 150 ] && break
    $BLENDER -b -P karten.py -- $k arbeit/karten/$k/roh ${PROBEN:-14} ${PROZENT:-82} | grep -E "BILD|Traceback|Error"; done; done;;
schnitt)
  # Standbild je Karte: der Moment, der auch stehend etwas erzaehlt
  typeset -A STAND=(sicher 0104 plan 0115 urlaub 0096 blatt 0075 buero 0032 team 0078); mkdir -p ../website/karten
  for k in $K; do python3 karten_setzen.py $k
    python3 -c "import sys; from PIL import Image
for f,b in (('quer',1600),('hoch',864)): i=Image.open(f'arbeit/karten/$k/{f}/$STAND[$k].jpg'); i.resize((b,round(i.height*b/i.width)),Image.LANCZOS).save(f'../website/karten/$k-{f}.webp',quality=82,method=6)"
    for f in quer hoch; do
      [ $f = quer ] && m=1600:-2 || m=864:-2
      ffmpeg -v error -y -framerate 30 -i arbeit/karten/$k/$f/%04d.jpg -vf "scale=${m}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
        -c:v libx264 -preset slow -crf 22 -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -an ../website/karten/$k-$f.mp4; done; done;;
esac
