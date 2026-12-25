"""Vorschaubild fuer geteilte Links: ein Bild aus dem Film, 1200 x 630, dazu die Wortmarke.
iOS schneidet daraus die Mitte (630 x 630) aus: die Wortmarke bleibt darum links von 285."""
from PIL import Image
i = Image.open('arbeit/quer-fertig/0178.jpg').convert('RGB'); h = round(1920*630/1200)
i = i.crop((0, (1080-h)//2, 1920, (1080-h)//2+h)).resize((1200, 630), Image.LANCZOS)
w = Image.open('../website/moji-wort.png').convert('RGBA'); w = w.resize((220, round(220*w.height/w.width)), Image.LANCZOS)
i.paste(w, (44, (630-w.height)//2), w); i.save('../website/teilen.jpg', quality=88)
