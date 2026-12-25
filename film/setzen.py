"""setzen.py <rohbilder> <ausgabe> <breite> <hoehe> [teile] — Hintergrund unterlegen, auf Endmass bringen"""
import sys, os
from multiprocessing import Pool
from PIL import Image
import grund
Q, Z, B, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
os.makedirs(Z, exist_ok=True)
def eins(n):
    z = f'{Z}/{n[:-4]}.jpg'
    if os.path.exists(z): return
    im = grund.auflegen(Image.open(f'{Q}/{n}').convert('RGBA'), int(n[:-4]))
    if im.size != (B, H): im = im.resize((B, H), Image.LANCZOS)
    im.save(z, quality=96, subsampling=0)
if __name__ == '__main__':
    n = sorted(x for x in os.listdir(Q) if x.endswith('.png'))
    with Pool(int(sys.argv[5]) if len(sys.argv) > 5 else 3) as p: list(p.imap_unordered(eins, n, 8))
    print(len(n), 'Bilder')
