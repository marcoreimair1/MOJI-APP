"""bogen.py <ordner> <ziel> <von> <bis> <schritt> <spalten> <breite>"""
import sys,os; from PIL import Image, ImageDraw; from grund import auflegen
d,z=sys.argv[1:3]; v,b,s,sp,w=map(int,sys.argv[3:8]); ims=[]
for g in range(v,b,s):
    p=f'{d}/{g:04d}.png'
    if not os.path.exists(p): continue
    i=Image.open(p).convert('RGBA'); i=i.resize((w,int(i.height*w/i.width)),Image.LANCZOS); i=auflegen(i,g); ImageDraw.Draw(i).text((6,4),str(g),fill=(60,20,90)); ims.append(i)
h=ims[0].height; B=Image.new('RGB',(sp*w,-(-len(ims)//sp)*h),'white')
for k,i in enumerate(ims): B.paste(i,((k%sp)*w,(k//sp)*h))
B.save(z,quality=86)
