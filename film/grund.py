"""Hintergrund: die Farbwolken der App, langsam wandernd und nahtlos; Schatten violett statt grau."""
import numpy as np; from PIL import Image; from scipy.ndimage import uniform_filter as mittel, minimum_filter
ENDE=582
hexz=lambda h: np.array([int(h[i:i+2],16) for i in (1,3,5)],dtype=np.float32)
WOLKEN=[('#BFDBFF',.10,.02,.62,.95,0),('#F0CCF8',.92,.06,.58,.95,1.7),('#D3B4F8',.80,1.0,.66,.85,3.1),('#C9F2A6',.03,.98,.46,.85,4.2),('#E6D2FB',.50,.50,.55,.55,5.3)]
_c={}
def grund(w,h,g):
    """klein gerechnet und hochgezogen: ist ohnehin nur Verlauf"""
    W,H=(160,90) if w>=h else (90,160)
    y,x=np.mgrid[0:H,0:W].astype(np.float32); x/=W; y/=H; a=w/h
    B=np.ones((H,W,3),np.float32)*hexz('#F4F1FA'); t=2*np.pi*g/ENDE
    for f,cx,cy,r,s,p in WOLKEN:
        cx=cx+.05*np.sin(t+p); cy=cy+.05*np.cos(t+p*1.3); dx=(x-cx)*(a if a>1 else 1); dy=(y-cy)*(1 if a>1 else 1/a); k=np.exp(-(dx*dx+dy*dy)/(r*r*(1.0 if a>1 else .9)))*s
        B=B*(1-k[...,None])+hexz(f)*k[...,None]
    B=np.stack([np.asarray(Image.fromarray(np.ascontiguousarray(B[...,i],dtype=np.float32)).resize((w,h),Image.BICUBIC)) for i in range(3)],-1)
    return B
RNG=np.random.default_rng(3)
def kante(al,P,r=2,eps=30.):
    """Deckkraft glaetten. Blender entrauscht nur die Farbe, die Deckkraft bleibt an der Kante koernig.
    Die Farbe weiss dort aber genau, wie weit das Telefon reicht: gefuehrter Filter mit P als Vorlage."""
    f=lambda x: mittel(x,2*r+1,mode='nearest')
    mp,ma=f(P),f(al); a=(f(P*al)-mp*ma)/(f(P*P)-mp*mp+eps); b=ma-a*mp
    return np.clip(f(a)*P+f(b),0,1)
def auflegen(im,g):
    a=np.asarray(im,dtype=np.float32); al=a[...,3]/255; P=a[...,:3]*al[...,None]; hell=P.max(-1)
    al=np.maximum(kante(al,hell),hell/255)
    s=np.where(al<.93,al,1.); s=np.minimum(minimum_filter(s,9,mode='nearest'),.6)      # Schatten gleich daneben
    c=np.clip((al-s)/(1-s),0,1); c*=np.clip(np.maximum(hell/6,(c-.5)/.3),0,1)          # was wirklich Gegenstand ist
    sch=np.clip((al-c)/np.maximum(1-c,1e-3),0,1)[...,None]; c=c[...,None]               # was davon Schatten auf dem Boden ist
    boden=(1-sch*.55)*grund(im.width,im.height,g)+sch*.55*np.array([86,40,140],np.float32)
    o=P+(1-c)*boden
    o+=RNG.uniform(-.8,.8,o.shape[:2]+(1,))                                          # gegen Streifen im Verlauf
    return Image.fromarray(np.clip(o,0,255).astype(np.uint8))
