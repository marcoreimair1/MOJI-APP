"""Kapitel zu einer Bildfolge zusammensetzen, Uebergaenge ueberblenden"""
from PIL import Image; import os, shutil
from concurrent.futures import ThreadPoolExecutor
S='arbeit/schirm'; Z=S+'/film'; 
K1,K2,K3,ENDE=45,215,402,582
def q(k,f): return f'{S}/{k}/{f+1:04d}.jpg'
def bild(g):
    if g<K1: return q('tippen',0),None,0
    if g<K2: return q('tippen',min(149,g-K1)),None,0
    if g<K3:
        f=g-K2; return (q('unterschreiben',f),q('tippen',149),1-(f+1)/7) if f<6 else (q('unterschreiben',f),None,0)
    f=g-K3
    if f<5: return q('fertig',f),q('unterschreiben',186),1-(f+1)/6
    if f>=146: 
        u=min(1,(f-145)/16); return q('fertig',min(164,f)),q('tippen',0),u
    return q('fertig',min(164,f)),None,0
from PIL import ImageDraw, ImageFont, ImageFilter
OBEN=141; SF=ImageFont.truetype('/System/Library/Fonts/SFNS.ttf',50)
try: SF.set_variation_by_axes([100,50,400,650])
except Exception: pass
def leiste(i,c=(25,11,36),grau=(120,110,130)):
    """Statusleiste ueber die Web-App setzen; Grund aus der obersten Bildzeile, damit keine Naht entsteht"""
    k=i.crop((0,0,1170,3)).resize((40,1),Image.BOX).resize((1170,OBEN),Image.BICUBIC); B=Image.new('RGB',(1170,2532)); B.paste(k,(0,0)); B.paste(i,(0,OBEN)); d=ImageDraw.Draw(B)
    d.text((170,82),'10:30',font=SF,fill=c,anchor='mm')
    for n in range(4): d.rounded_rectangle((900+n*15,96-10-n*7,910+n*15,98),3,fill=c)
    for n,r in enumerate((30,20,9)): d.pieslice((993-r,100-r,993+r,100+r),225,315,fill=c if n!=1 else k.getpixel((993,80)))
    d.rounded_rectangle((1036,68,1094,98),9,outline=grau,width=3); d.rounded_rectangle((1041,73,1089,93),5,fill=c); d.rounded_rectangle((1097,78,1101,88),2,fill=grau)
    return B
def mach(g):
    a,b,u=bild(g); z=f'{Z}/{g+1:04d}.jpg'
    i=Image.open(a).convert('RGB')
    if b is not None: i=Image.blend(i,Image.open(b).convert('RGB'),u)
    leiste(i).save(z,quality=94)
if __name__=='__main__':
    shutil.rmtree(Z,ignore_errors=True); os.makedirs(Z)
    with ThreadPoolExecutor(6) as p: list(p.map(mach,range(ENDE)))
    print(len(os.listdir(Z)))

    import numpy as np
    z=Image.open(S+'/zelle.png').convert('RGB'); q=np.asarray(z,dtype=np.float32)*np.array([1,.945,.80],np.float32); Image.fromarray(q.astype(np.uint8)).save(S+'/zelle_gold.png')
