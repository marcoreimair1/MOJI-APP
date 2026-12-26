"""karten_setzen.py <karte> [bilder…] — Farbgrund unterlegen, quer (Rechner) und hoch (Handy) zuschneiden.
Gerechnet wird nur einmal, quadratisch und freigestellt; quer steht das Bild rechts, hoch steht es unten."""
import os, sys
import numpy as np
from multiprocessing import Pool
from PIL import Image
from scipy.ndimage import maximum_filter, minimum_filter
from grund import kante, hexz
K = 'arbeit/karten/'
# Grundton, dann Farbwolken: Farbe, Mitte x, y, Reichweite x, y — dieselben Werte wie im Storyboard
GRUND = {'sicher': ('#150A24', [('#3B1470', 0, 0, .60, .90), ('#5A1C94', 1, 1, .60, .80)]), 'plan': ('#F0E6FD', [('#CFE3FF', 0, 0, .60, .90), ('#DDC1FB', 1, 1, .70, .90)]),
         'urlaub': ('#FFF1DA', [('#FFE9C2', 0, 0, .60, .90), ('#FFCF87', 1, 1, .70, .90)]), 'blatt': ('#F1EDFA', [('#DCE9FF', 0, 0, .60, .90), ('#EBCDF7', 1, .2, .70, .90), ('#CFEFD0', .8, 1, .60, .60)]),
         'buero': ('#DFF7E6', [('#D5F6B4', 0, 1, .60, .90), ('#9DEBC8', 1, 0, .70, .90)]), 'team': ('#EBD5F9', [('#F4D3FB', 0, 0, .60, .90), ('#C9A0FA', 1, 1, .70, .90)])}
SCHATTEN = {'urlaub': (150, 88, 20), 'buero': (30, 110, 90)}
FORM = {'quer': (1888, 1080, 808, 0), 'hoch': (1080, 1720, 0, 640)}       # Breite, Hoehe, wo das Quadrat sitzt
def farbe(karte, w, h):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); x /= w; y /= h
    ton, wolken = GRUND[karte]; B = np.ones((h, w, 3), np.float32)*hexz(ton)
    for f, cx, cy, rx, ry in wolken[::-1]:
        k = np.clip(1-np.sqrt(((x-cx)/rx)**2+((y-cy)/ry)**2)/.73, 0, 1); k = (k*k*(3-2*k))[..., None]; B = B*(1-k)+hexz(f)*k
    return B
RNG = np.random.default_rng(3); KORN = {f: RNG.uniform(-.9, .9, (v[1], v[0], 1)).astype(np.float32) for f, v in FORM.items()}; _g = {}
def eins(a):
    karte, n = a; im = Image.open(f'{K}{karte}/roh/{n}').convert('RGBA')
    if im.size != (1080, 1080): im = im.resize((1080, 1080), Image.LANCZOS)
    v = np.asarray(im, np.float32); al = v[..., 3]/255; P = v[..., :3]*al[..., None]; hell = P.max(-1); al = np.maximum(kante(al, hell), hell/255)
    if karte == 'sicher': c, sch = al, np.zeros_like(al)
    else:
        s = np.where(al < .93, al, 1.); s = np.minimum(minimum_filter(s, 9, mode='nearest'), .6)
        c = np.clip((al-s)/(1-s), 0, 1); c *= np.clip(np.maximum(hell/6, (c-.5)/.3), 0, 1)
        c = np.maximum(c, np.minimum(al, hell/np.maximum(maximum_filter(hell, 31, mode='nearest'), 60)))      # Bewegungsunschaerfe: der Schatten ist schwarz, alles Helle gehoert zum Gegenstand
        sch = np.clip((al-c)/np.maximum(1-c, 1e-3), 0, 1)
    r = np.clip(np.arange(1080, dtype=np.float32)/150, 0, 1); r = r*r*(3-2*r); sch = sch*r[None, :]*r[:, None]      # Schatten laeuft links und oben aus
    # hoch hoert das gerechnete Quadrat mitten in der Karte auf: was dort hinausragt, laeuft weich aus
    o = np.clip(np.arange(1080, dtype=np.float32)/{'sicher': 150}.get(karte, 40), 0, 1); o = (o*o*(3-2*o))[:, None]
    for f, (w, h, x, y) in FORM.items():
        if f == 'hoch': P, c, sch = P*o[..., None], c*o, sch*o
        if (karte, f) not in _g: _g[karte, f] = farbe(karte, w, h)
        B = _g[karte, f].copy(); t = B[y:y+1080, x:x+1080]; d = sch[..., None]*.50
        t[:] = P+(1-c[..., None])*((1-d)*t+d*np.array(SCHATTEN.get(karte, (86, 40, 140)), np.float32))
        z = f'{K}{karte}/{f}'; Image.fromarray(np.clip(B+KORN[f], 0, 255).astype(np.uint8)).save(f'{z}/{n[:-4]}.jpg', quality=96, subsampling=0)
if __name__ == '__main__':
    karte = sys.argv[1]; n = sorted(x for x in os.listdir(f'{K}{karte}/roh') if x.endswith('.png'))
    for f in FORM: os.makedirs(f'{K}{karte}/{f}', exist_ok=True)
    with Pool(4) as p: list(p.imap_unordered(eins, [(karte, x) for x in n], 4))
    print(karte, len(n), 'Bilder')
