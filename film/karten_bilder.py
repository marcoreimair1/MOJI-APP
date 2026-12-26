"""Aus den Standbildern der App (karten-aufnahme.js) werden Schirme mit Statusleiste und kleine Texturen fuer karten.py."""
import json, os
import numpy as np
from PIL import Image, ImageDraw
from schirm import leiste
K = 'arbeit/karten/'
def auf(p): return Image.open(K+p+'.png').convert('RGB')
def schirme():
    for k, n in (('sicher', 'a'), ('plan', 'abc'), ('urlaub', 'abc'), ('buero', 'ab'), ('team', 'a')):
        for x in n:
            i = auf(f'{k}/{x}'); i = leiste(i, (244, 240, 250), (150, 140, 165)) if k == 'sicher' else leiste(i)
            i.save(f'{K}{k}/{x}-s.png')
def zelle(i, r, rand=1.0):
    x, y, w, h = r; return i.crop([round(v*3) for v in (x-w/2-rand, y-h/2-rand, x+w/2+rand, y+h/2+rand)]).resize((264, 280), Image.LANCZOS)
def zellen():
    for k, x in (('plan', 'b'), ('plan', 'c'), ('urlaub', 'a')):
        i = auf(f'{k}/{x}'); os.makedirs(f'{K}{k}/z{x}', exist_ok=True)
        for d, r in json.load(open(f'{K}{k}/orte.json'))['zellen'].items():
            z = zelle(i, r, 0)
            if k == 'urlaub':                     # golden: das Feld aus der App, mit Gold vervielfacht
                z = Image.fromarray((np.asarray(z, np.float32)*np.array([1, .80, .34], np.float32)).clip(0, 255).astype(np.uint8))
            z.save(f'{K}{k}/z{x}/{d}.png')
def gesichter():
    for n in (14, 18, 80, 82, 98):               # wie in der App: das untere Quadrat des Bildes
        i = Image.open(f'../av-{n}.webp').convert('RGB'); i.crop((0, i.height-i.width, i.width, i.height)).resize((768, 768), Image.LANCZOS).save(f'{K}team/av-{n}.png')
# Teile des Blattes: Name -> Kasten auf 910 x 1287
TEILE = {'summe': (612, 50, 858, 234), 'balken': (56, 243, 858, 340), 'w1': (34, 375, 858, 434), 'w2': (34, 435, 858, 585), 'w3': (34, 587, 858, 737),
         'w4': (34, 739, 858, 888), 'w5': (34, 890, 858, 1040), 'unterschrift': (58, 1108, 462, 1232)}
def blatt():
    i = auf('blatt/a4'); f = i.width/910; g = i.copy(); d = ImageDraw.Draw(g)
    for n, b in TEILE.items():
        b = [round(v*f) for v in b]; i.crop(b).save(f'{K}blatt/t-{n}.png'); d.rounded_rectangle(b, 18, fill=(206, 184, 238))
    g.save(K+'blatt/grund.png'); i.crop((0, 0, i.width, round(i.width/1.5))).save(K+'blatt/brief.png')      # was aus dem Umschlag schaut
if __name__ == '__main__': schirme(); zellen(); gesichter(); blatt(); print('Texturen fertig')
