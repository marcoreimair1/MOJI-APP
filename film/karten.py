"""Die sechs Karten unter dem Film. blender -b -P karten.py -- <karte> <ausgabe> [samples] [prozent]
Bilder waehlen: BILDER="0 40 80" (sonst alle). Telefon und MOJI kommen aus szene.py, damit sie ueberall gleich aussehen."""
import bpy, json, math, os, re, sys, time
from mathutils import Vector, Matrix, Euler
A = sys.argv[sys.argv.index('--')+1:]
KARTE, AUS = A[0], A[1]
SAMPLES = int(A[2]) if len(A) > 2 else 40
PROZENT = int(A[3]) if len(A) > 3 else 100
W = os.path.dirname(os.path.abspath(__file__)); Q = os.path.join(W, 'arbeit', 'karten')
N = 150                                   # 5 Sekunden, laeuft nahtlos im Kreis
DUNKEL = KARTE == 'sicher'

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.frame_start, S.frame_end = 0, N-1; S.render.fps = 30
teile = re.split(r'^# ─+ (.+)$', open(W+'/szene.py', encoding='utf8').read(), flags=re.M)
teile = dict(zip(teile[1::2], teile[2::2]))
def nimm(name, bis=None):
    c = teile[name]; exec(compile(c[:c.index(bis)] if bis else c, 'szene.py/'+name, 'exec'), globals())
nimm('Hilfen')
MIT_TELEFON, MIT_MOJI = KARTE != 'blatt', KARTE in ('sicher', 'urlaub', 'buero')
if MIT_TELEFON: nimm('Telefon', '# Schirm:')
else: TEL = leer('Telefon'); schwarz = mat('Rand', '#07040C', .12, 0, 1)
if MIT_MOJI: nimm('MOJI')

# ───────── Hilfen fuer die Karten
def setz(o, g, **k):
    for n, v in k.items(): setattr(o, n, v); o.keyframe_insert(n, frame=g)
def rampe(g, a, b): return glatt((g-a)/(b-a))
def bild(name, datei, emi=.5, rau=.45, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']
    t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(datei); t.interpolation = 'Cubic'; t.extension = 'EXTEND'
    d = n.nodes.new('ShaderNodeMixRGB'); d.blend_type = 'MULTIPLY'; d.inputs[0].default_value = 1; d.inputs[2].default_value = (.62, .62, .62, 1)
    n.links.new(t.outputs[0], d.inputs[1]); n.links.new(d.outputs[0], b.inputs['Base Color']); n.links.new(t.outputs[0], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = emi; b.inputs['Roughness'].default_value = rau; b.inputs['Specular IOR Level'].default_value = .15
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .04
    return m
def schirm(folge):
    """folge: [(datei, von, bis)] — der erste Schirm liegt immer da, die weiteren blenden ueber und wieder weg"""
    m = bild('Schirm', f'{Q}/{KARTE}/{folge[0][0]}-s.png', .56, .5, .35); n = m.node_tree; b = n.nodes['Principled BSDF']
    b.inputs['Specular IOR Level'].default_value = 0; b.inputs['Coat Roughness'].default_value = .02
    t0 = [x for x in n.nodes if x.type == 'TEX_IMAGE'][0]; d = [x for x in n.nodes if x.type == 'MIX_RGB'][0]; aus = t0.outputs[0]
    if DUNKEL: b.inputs['Emission Strength'].default_value = .95
    for datei, a, e in folge[1:]:
        t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{Q}/{KARTE}/{datei}-s.png'); t.interpolation = 'Cubic'
        x = n.nodes.new('ShaderNodeMixRGB'); n.links.new(aus, x.inputs[1]); n.links.new(t.outputs[0], x.inputs[2]); aus = x.outputs[0]
        for g in range(-1, N+1):
            x.inputs[0].default_value = rampe(g, a, a+6)*(1-rampe(g, e, e+10)); x.inputs[0].keyframe_insert('default_value', frame=g)
    n.links.new(aus, d.inputs[1]); n.links.new(aus, b.inputs['Emission Color'])
    flaeche('Schirm', 3.9, 8.44, .56, [m], TEL, z=.024)
    insel = platte('Insel', .98, .27, .134, .01, .003, [schwarz], TEL, z=.031); insel.location = (0, 4.02, 0)
def fuss(o): o.rotation_mode = 'XYZ'; return o
def huepf(g, weg, ruhe):
    """wie moji() im Film: Ausholen, Bogen, Landen mit Nachwippen"""
    ort, z, st, nx, ny, fl = ruhe.copy(), 0, 1, 0, 0, False
    for a, l, ziel, h in weg:
        if g >= l: ort = ziel.copy()
        elif g >= a:
            t = (g-a)/(l-a); start = ort.copy(); ort = start.lerp(ziel, misch(t, glatt(t), .35)); z = 4*h*t*(1-t)
            st = 1 + .17*abs(1-2*t)*(1 if t > .06 else 0); d = ziel-start
            nx = -d.y*.055*math.sin(math.pi*2*t); ny = d.x*.055*math.sin(math.pi*2*t); fl = True; break
        elif g >= a-6: st = 1-.16*math.sin(math.pi/2*(g-a+6)/6)
    if not fl:
        vor = [w[1] for w in weg if w[1] <= g]
        if vor: t = (g-vor[-1])/30; st *= 1-.34*math.exp(-7.5*t)*math.cos(2*math.pi*2.9*t)
        st *= 1+.022*math.sin(2*math.pi*g/25)
    return ort, z, st, nx, ny
def moji_setzen(g, ort, z, st, nx, ny, yaw, gr, lid=1, froh=False):
    br_ = 1/math.sqrt(st)
    setz(MO, g, location=(ort.x, ort.y, .03+z), rotation_euler=(nx, ny, yaw)); setz(KO, g, scale=(gr*br_, gr*br_, gr*st))
    for h in AUGEN: setz(h, g, scale=(.0001,)*3 if froh else (1+(1-lid)*.12, 1, lid))
    for h in BOGEN: setz(h, g, scale=(1,)*3 if froh else (.0001,)*3)
def blinzeln(g, wann):
    lid = 1
    for q in wann:
        if abs(g-q) < 3: lid = min(lid, max(.08, abs(g-q)/3))
    return lid
if MIT_MOJI: fuss(MO); fuss(KO)
if DUNKEL:
    for n_, k_ in (('Ring', .62), ('Limette', .85), ('Gelee', .46)): bpy.data.materials[n_].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = k_
w_ = lambda g, k=1, p=0: math.sin(2*math.pi*k*g/N+p)      # laeuft im Kreis

# ───────── Kamera je Karte: Ziel, Abstand, Hoehe, Seite, Ausschlag
KAMERA = {'sicher': ((.0, 1.05, .5), 12.4, 52, -21, 3.0), 'plan': ((.10, .55, .2), 11.6, 51, -22, 3.0), 'urlaub': ((.10, .75, .2), 11.4, 51, -22, 3.0),
          'blatt': ((.12, .22, .4), 14.8, 53, -21, 4.0), 'buero': ((.35, 1.25, .7), 14.4, 47, -20, 2.5), 'team': ((.10, .95, .3), 14.4, 53, -20, 3.0)}
BLENDE = 2.4
FOKUS = [(.0, .6, .3)]
def szene():
    globals()['szene_'+KARTE]()

# ───────── 1 Sicherheit: der Rahmen sucht das Gesicht, schliesst sich, MOJI ist wach
def szene_sicher():
    schirm([('a', 0, 0)]); ort = px(195, 318); G = 1.62
    RA = fuss(leer('Rahmen', TEL)); gruen = []
    for i, f in enumerate(('#7CF27E', '#B9F43A', '#5EEFA0', '#2BE8B0')): gruen.append(mat('Gruen%d' % i, f, .25, 0, .8, 0, 1.5))
    r_, R = .62, 1.42
    p = []                                 # ein Viertel: Mitte oben → Ecke → Mitte rechts
    for t in range(9): p.append((R*0+(R-r_)*t/8, R))
    for t in range(1, 20): a = math.pi/2*(1-t/20); p.append((R-r_+math.cos(a)*r_, R-r_+math.sin(a)*r_))
    for t in range(9): p.append((R, (R-r_)*(1-t/8)))
    BO_ = []
    for i in range(4):
        a = math.pi/2*i; c = bpy.data.curves.new('Ecke%d' % i, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .062; c.bevel_resolution = 8; c.use_fill_caps = True
        s = c.splines.new('POLY'); s.points.add(len(p)-1)
        for q, (x, y) in zip(s.points, p): q.co = (x*math.cos(a)-y*math.sin(a), x*math.sin(a)+y*math.cos(a), 0, 1)
        obj('Ecke%d' % i, c, [gruen[i]], RA); BO_.append(c)
    # Lichtwelle, wenn das Schloss aufgeht
    WE = fuss(leer('Welle', TEL)); wc = bpy.data.curves.new('Wellenring', 'CURVE'); wc.dimensions = '3D'; wc.bevel_resolution = 6; s = wc.splines.new('POLY'); q4 = []
    for i in range(4):
        a = math.pi/2*(3-i)+math.pi/2; q4 += [(x*math.cos(a)-y*math.sin(a), x*math.sin(a)+y*math.cos(a)) for x, y in p[:-1]]
    s.points.add(len(q4)-1); s.use_cyclic_u = True
    for q, (x, y) in zip(s.points, q4): q.co = (x, y, 0, 1)
    obj('Wellenring', wc, [mat('Wellenlicht', '#8DF7A8', .3, 0, 0, 0, 1.2)], WE)
    # Abtaststrahl
    ST = fuss(leer('Strahl', RA)); schlauch('Strahl', [(-1.16, 0, 0), (1.16, 0, 0)], .022, [mat('Strahl', '#86F59A', .3, 0, 0, 0, 1.6)], ST)
    for g in range(-1, N+1):
        auf_ = rampe(g, 6, 24)*(1-rampe(g, 134, 149)); zu = rampe(g, 66, 78)*(1-rampe(g, 126, 140)); t = (g-72)/30
        puls = feder(t, .12, 2.2, 5) if 0 < t < 1.6 else 0
        gr_ = misch(1.14, 1.0, auf_)*(1+puls-.05*rampe(g, 60, 70)*(1-rampe(g, 72, 78)))
        hoch = 1.15+.07*w_(g, 2)
        for i, c in enumerate(BO_):
            a = .5-.5*misch(misch(.20, .52, auf_), 1.0, zu)
            c.bevel_factor_start, c.bevel_factor_end = a, 1-a; c.keyframe_insert('bevel_factor_start', frame=g); c.keyframe_insert('bevel_factor_end', frame=g)
        rot = (math.radians(26+2*w_(g)), math.radians(2.5)*w_(g, 1, 1), 0)
        setz(RA, g, location=(ort.x, ort.y, hoch), rotation_euler=rot, scale=(gr_,)*3)
        u = rampe(g, 28, 46)-rampe(g, 46, 63); an = 1 if 27 < g < 64 else .0001
        setz(ST, g, location=(0, misch(1.12, -1.12, u), .30), scale=(an, an, an))
        v = max(0, min(1, (g-73)/26)); setz(WE, g, location=(ort.x, ort.y+.2*v, hoch+1.3*(1-(1-v)**3)), rotation_euler=rot, scale=(1+.62*(1-(1-v)**3),)*3)
        wc.bevel_depth = .05*(1-v)**1.6 if 0 < v < 1 else 0; wc.keyframe_insert('bevel_depth', frame=g)
        froh = 78 <= g <= 126; wach = rampe(g, 16, 24)*(1-rampe(g, 136, 146))
        sp = 0; st = 1+.022*w_(g, 5)
        if 76 <= g < 98: t = (g-76)/22; sp = 4*.55*t*(1-t); st *= 1+.14*abs(1-2*t)
        elif 98 <= g < 125: t = (g-98)/30; st *= 1-.26*math.exp(-7*t)*math.cos(2*math.pi*2.7*t)
        lid = max(.10, wach)*blinzeln(g, (40, 58))
        blick = math.radians(-14+5*w_(g))+math.radians(12)*(rampe(g, 28, 40)-rampe(g, 44, 58))
        moji_setzen(g, ort+Vector((0, -.30, 0)), hoch-.40+sp, st, math.radians(-12), 0, blick, G, lid, froh)

# ───────── 2 Plan: der Monat fuellt sich, nur die Ausnahmen heben sich ab
def zellplatte(name, d, z, bildordner, farbe, eltern, dick=.10, gr=1.0):
    w, h = z[2]/100*gr, z[3]/100*gr; k = fuss(leer(name, eltern))
    platte(name+'K', w, h, .11*gr, dick, .022, [farbe], k, z=0)
    flaeche(name+'B', w*.955, h*.955, .10*gr, [bild(name, f'{Q}/{KARTE}/{bildordner}/{d}.png', .5)], k, z=.002)
    return k
def loch(name, z, farbe):
    p = px(z[0], z[1]); k = fuss(leer('L'+name, TEL)); k.location = (p.x, p.y, .029); flaeche('LB'+name, z[2]/100*1.02, z[3]/100*1.02, .11, [farbe], k); return k
def szene_plan():
    schirm([('a', 0, 0), ('c', 84, 132)]); Z = json.load(open(f'{Q}/plan/orte.json'))['zellen']
    hell = mat('Hell', '#C79BF5', .35, 0, .5, 0, .34)
    AN = {'4': '#F0B22E', '5': '#F0B22E', '14': '#5B7BF0', '20': '#F0565A', '26': '#22B8D8'}; FA = {f: mat('A'+f, f, .3, 0, .7, 0, .30) for f in set(AN.values())}
    leerm = mat('Leer', '#E4D6F8', .6, 0, 0, 0, .38); l = []
    for d, z in Z.items():
        sp, ze = round((z[0]-52.7)/47.4), round((z[1]-Z['1'][1])/50)
        if sp == 6: continue                              # Sonntag: kein Eintrag
        l.append((d, z, 10+ze*6.5+sp*3.2, zellplatte('T'+d, d, z, 'zb', hell, TEL), zellplatte('X'+d, d, z, 'zc', FA[AN[d]], TEL, .13) if d in AN else None))
    for i, (d, z, t0, k, x) in enumerate(l):
        p = px(z[0], z[1]); ta = 72+list(AN).index(d)*5 if x else 0
        lo = loch(d, z, leerm) if x else None
        for g in range(-1, N+1):
            t = (g-t0)/30; da = plopp(t, .5) if t > 0 else 0; weg = rampe(g, 130+(t0-10)*.18, 138+(t0-10)*.18)
            z_ = .035+.62*math.sin(math.pi*min(1, max(0, t/.62)))*(1 if t > 0 else 0)
            s_ = max(.0001, da*(1-weg)); rx = math.radians(-26)*math.sin(math.pi*min(1, max(0, t/.62)))
            if not x: setz(k, g, location=(p.x, p.y, z_), rotation_euler=(rx, 0, 0), scale=(s_,)*3); continue
            setz(lo, g, scale=((1 if ta+2 <= g < 139 else .0001),)*3); f = rampe(g, ta, ta+20); hoch = f*(1-rampe(g, 124, 140)); h_ = .62*hoch+.75*math.sin(math.pi*f)+.045*math.sin(2*math.pi*g/50+i)*hoch
            gr_ = 1+.42*hoch; dr = math.pi*f
            setz(k, g, location=(p.x, p.y, z_+h_), rotation_euler=(rx+dr, 0, 0), scale=(max(.0001, s_*gr_) if f < .5 else .0001,)*3)
            setz(x, g, location=(p.x, p.y, .035+h_), rotation_euler=(dr-math.pi+math.radians(7)*hoch*math.sin(2*math.pi*g/75+i), math.radians(6)*hoch*math.sin(2*math.pi*g/75+i*2), 0), scale=(max(.0001, gr_*(1-weg)) if f >= .5 else .0001,)*3)

# ───────── 3 Urlaub: MOJI huepft vom ersten zum letzten Tag, elf Tage werden golden, Feiertag und Sonntag bleiben liegen
def szene_urlaub():
    schirm([('a', 0, 0), ('b', 24, 60), ('c', 57, 134)]); Z = json.load(open(f'{Q}/urlaub/orte.json'))['zellen']
    gold = mat('Gold', '#FFB51F', .24, 0, .8, .1, .34); T_ = [6, 7, 9, 10, 11, 13, 14, 15, 16, 17, 18]; K_ = []
    leerm = mat('Leer', '#F6DDB0', .6, 0, 0, 0, .38)
    for i, d in enumerate(T_): K_.append((d, Z[str(d)], zellplatte('G%d' % d, d, Z[str(d)], 'za', gold, TEL, .16), loch(str(d), Z[str(d)], leerm)))
    v = Vector((.10, -.10, 0)); RU = px(300, 610); o6, o18 = px(*Z['6'][:2]), px(*Z['18'][:2]); WEG = [(8, 25, o6+v, 1.7), (34, 58, o18+v, 2.1), (100, 122, o18+v, 1.25), (131, 147, RU, 1.5)]
    HG = .34
    def hoehe(i, g):
        t = (g-(62+i*2.6))/30; return (HG*plopp(t, .8) if t > 0 else 0)*(1-rampe(g, 124+i*.8, 134+i*.8))
    for g in range(-1, N+1):
        for i, (d, z, k, lo) in enumerate(K_):
            p = px(z[0], z[1]); h = hoehe(i, g); an = max(0, min(1, (g-(61+i*2.6))/3))*(1-rampe(g, 133+i*.6, 138+i*.6))
            setz(lo, g, scale=((1 if 63+i*2.6 <= g < 133+i*.6 else .0001),)*3)
            wl = .05*math.sin(2*math.pi*g/50-i*.55)*min(1, h/HG)
            setz(k, g, location=(p.x, p.y, .03+h+wl), rotation_euler=(math.radians(3)*math.sin(2*math.pi*g/50-i*.55)*min(1, h/HG), 0, 0), scale=(max(.0001, an*(1+.10*min(1, h/HG))),)*2+(max(.0001, an),))
        ort, z, st, nx, ny = huepf(g, WEG, RU)
        if 58 <= g < 131: z += hoehe(10, g)+.05*math.sin(2*math.pi*g/50-5.5)*min(1, hoehe(10, g)/HG)
        dreh = 2*math.pi*rampe(g, 102, 121)
        moji_setzen(g, ort, z, st, nx, ny, math.radians(-13+6*w_(g))+dreh, .74, blinzeln(g, (4, 30, 48, 80)), 88 <= g <= 128)

# ───────── 4 Blatt: es zerlegt sich in Wochen, Summe und Unterschrift
def szene_blatt():
    sys.path.insert(0, W); B_ = 5.75; f = B_/910; H_ = 1287*f
    from ast import literal_eval
    T_ = literal_eval('{'+re.search(r"TEILE = \{(.+?)\}", open(W+'/karten_bilder.py', encoding='utf8').read(), re.S).group(1)+'}')
    papier = mat('Papierkante', '#D9C4F6', .5, 0, 0, 0, .30)
    GR = fuss(leer('Blatt', TEL)); platte('Bogen', B_, H_, .10, .05, .012, [papier], GR, z=0); flaeche('Bogenbild', B_*.998, H_*.998, .10, [bild('Bogen', Q+'/blatt/grund.png', .40, .5)], GR, z=.002)
    HO_ = {'summe': (1.55, 14), 'balken': (.60, 18), 'w1': (.54, 24), 'w2': (.46, 27), 'w3': (.37, 30), 'w4': (.27, 33), 'w5': (.16, 36), 'unterschrift': (.90, 44)}
    l = []
    for n, (x0, y0, x1, y1) in T_.items():
        k = fuss(leer(n, GR)); w, h = (x1-x0)*f, (y1-y0)*f; r = .16 if n in ('summe', 'unterschrift') else .07
        platte(n+'K', w, h, r, .055, .014, [papier], k, z=0); flaeche(n+'B', w*.996, h*.99, r, [bild(n, f'{Q}/blatt/t-{n}.png', .50, .5)], k, z=.002)
        l.append((n, k, ((x0+x1)/2-455)*f, (643.5-(y0+y1)/2)*f, *HO_[n]))
    for g in range(-1, N+1):
        setz(GR, g, location=(0, 0, .10*w_(g, 1)), rotation_euler=(math.radians(1.5)*w_(g, 1, .5), math.radians(2)*w_(g), 0))
        for i, (n, k, x, y, h, t0) in enumerate(l):
            t = (g-t0)/30; u = (plopp(t, 1.0) if t > 0 else 0)*(1-rampe(g, 118+i*1.6, 134+i*1.6)); s_ = 1+(.10 if n in ('summe', 'unterschrift') else .012)*u
            wo_ = 1 if n[0] == 'w' else 0
            setz(k, g, location=(x+(.10*u if n == 'summe' else 0), y, .012+h*u+.035*u*math.sin(2*math.pi*g/75+i*.8)), rotation_euler=(math.radians(-1.2)*u*wo_, math.radians(-5)*u*(n == 'summe')+math.radians(4)*u*(n == 'unterschrift'), 0), scale=(s_,)*3)

# ───────── 5 Buero: das Blatt geht in den Umschlag, MOJIs Siegel darauf, und weg
def vieleck(name, pts, d, mats, eltern, z=0):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = d/2; 
    s = c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u = True
    for q, (x, y) in zip(s.points, pts): q.co = (x, y, 0, 1)
    o = obj(name, c, mats, eltern); o.location.z = z; return o
def ecken(pts, r, n=8):
    """Ecken eines Vielecks abrunden: r je Ecke"""
    o = []
    for i, p in enumerate(pts):
        a, b, c = Vector(pts[i-1]), Vector(p), Vector(pts[(i+1) % len(pts)]); q = r[i]
        if not q: o.append(tuple(b)); continue
        u, v = b+(a-b).normalized()*q, b+(c-b).normalized()*q
        for k in range(n+1): t = k/n; o.append(tuple(u*(1-t)**2+b*2*t*(1-t)+v*t*t))
    return o
def szene_buero():
    schirm([('a', 0, 0), ('b', 92, 138)]); ort = px(195, 300)
    U_ = fuss(leer('Umschlag', TEL)); L, H2 = 1.62, 1.09                      # halbe Breite, halbe Hoehe
    hin = mat('Hinten', '#C9A6EC', .5, 0, .2, 0, .22); vor = mat('Vorn', '#EEDDFD', .45, 0, .3, 0, .34); kla = mat('Klappe', '#DFC6F8', .45, 0, .3, 0, .30)
    vieleck('Hinten', ecken([(-L, -H2), (L, -H2), (L, H2), (-L, H2)], [.2]*4), .04, [hin], U_, -.07)
    vieleck('Vorn', ecken([(-L, H2*.985), (-L, -H2), (L, -H2), (L, H2*.985), (0, -.10)], [.07, .2, .2, .07, .22]), .035, [vor], U_, .07)
    for s in (-1, 1): schlauch('Falz%d' % s, [(s*(L-.14), -H2+.12, .115), (s*.42, -.06, .115)], .009, [kla], U_)
    KL = fuss(leer('Klappe', U_)); KL.location = (0, H2, 0)
    vieleck('Klappe', ecken([(-L, 0), (L, 0), (L*.96, -.16), (0, -H2*1.24), (-L*.96, -.16)], [.10, .10, .10, .24, .10]), .03, [kla], KL, .02)
    PA = fuss(leer('Papier', U_)); ph = 1.86; platte('PapierK', ph*1.5, ph, .05, .02, .006, [mat('PapierK', '#FFFFFF', .5, 0, 0, 0, .3)], PA, z=0)
    flaeche('PapierB', ph*1.496, ph*.996, .05, [bild('Papierbild', Q+'/blatt/brief.png', .45, .5)], PA, z=.002)
    SI_ = fuss(leer('Siegel', U_)); kugel('Siegelscheibe', 1, [mat('Violett', '#A716E8', .22, 0, .9, .2, .26)], SI_, 64, (.34, .34, .10))
    schlauch('Haken', [(-.125, .0, .105), (-.03, -.095, .11), (.14, .10, .105)], .034, [weissM], SI_)
    for g in range(-1, N+1):
        da = plopp(g/30, .6) if g > 0 else 0; t = max(0, (g-72)/24); aus = 1-math.sin(math.pi/2*min(1, max(0, (g-60)/12)))*0
        hol = math.sin(math.pi*min(1, max(0, (g-60)/14)))                      # Luft holen
        fl = t*t*(1.7-.7*min(1, t)); weg_ = g >= 104
        lo = Vector((ort.x-.22*hol+7.6*fl, ort.y+.15-.12*hol+1.5*fl, .55+1.0*min(1, da)+.06*w_(g, 3)-.25*hol+3.6*fl*(1-.25*min(1, t))))
        setz(U_, g, location=lo, rotation_euler=(math.radians(37-14*fl), math.radians(-7*hol+30*min(1, fl)), math.radians(-7+9*hol-26*min(1, fl))), scale=((max(.0001, min(1.2, da)*.92) if g > 0 and not weg_ else .0001),)*3)
        kl = rampe(g, 37, 49); setz(KL, g, rotation_euler=(math.radians(-190)*(1-kl), 0, 0), location=(0, H2, .10*kl-.02))
        e = rampe(g, 10, 34); setz(PA, g, location=(0, misch(2.9, -.06, e), 0), rotation_euler=(math.radians(-10)*(1-e), 0, math.radians(5)*(1-e)), scale=((max(.0001, rampe(g, 5, 13))),)*3)
        ts = (g-49)/30; s_ = plopp(ts, .5) if ts > 0 else 0
        setz(SI_, g, location=(0, -.24, .17+.9*(1-rampe(g, 48, 54))), scale=(max(.0001, s_),)*3, rotation_euler=(0, 0, math.radians(-30)*(1-min(1, max(0, ts*3)))))
        # MOJI taucht auf, sobald die Post draussen ist
        tm = (g-96)/30; gm_ = (plopp(tm, .6) if tm > 0 else 0)*(1-rampe(g, 138, 148)); st = 1; z = 0
        if 106 <= g < 124: u = (g-106)/18; z = 4*.9*u*(1-u); st = 1+.15*abs(1-2*u)
        elif g >= 124: u = (g-124)/30; st = 1-.3*math.exp(-7*u)*math.cos(2*math.pi*2.8*u)
        moji_setzen(g, ort+Vector((0, -.15, 0)), z, st, 0, 0, math.radians(-12)+2*math.pi*rampe(g, 107, 124), max(.0001, 1.75*gm_), 1, 104 <= g <= 136)

# ───────── 6 Team: die Gesichter springen aus der Liste
def szene_team():
    schirm([('a', 0, 0)]); B = json.load(open(f'{Q}/team/orte.json'))['bilder']; weiss = mat('Weissrand', '#FFFFFF', .3, 0, .7, 0, .34)
    punkt = {'gruen': mat('PGruen', '#5BE66E', .25, 0, .8, 0, .5), 'orange': mat('POrange', '#F0A21C', .25, 0, .8, 0, .5)}
    L_ = [('d', 14, (-6, 188), 1.34, .85, 'gruen', 8), ('a', 18, (348, 168), 1.34, 1.15, 'gruen', 16), ('f', 82, (-20, 400), 1.46, 1.10, 'gruen', 24), ('c', 80, (362, 392), 1.44, .85, 'gruen', 32), ('e', 98, (4, 590), 1.40, .80, 'orange', 40)]
    l = []
    for i, (id_, av, ziel, gr, h, pf, t0) in enumerate(L_):
        k = fuss(leer('Bild%d' % av, TEL)); platte('Rand%d' % av, 1.09, 1.09, .345, .17, .05, [weiss], k, z=0)
        flaeche('Gesicht%d' % av, 1.0, 1.0, .30, [bild('Av%d' % av, f'{Q}/team/av-{av}.png', .50, .3, .5)], k, z=.004)
        p = kugel('PunktR%d' % av, 1, [weiss], k, 40, (.135, .135, .05)); p.location = (.44, -.44, .02); q = kugel('Punkt%d' % av, 1, [punkt[pf]], k, 40, (.095, .095, .035)); q.location = (.44, -.44, .055)
        l.append((k, px(*B[id_][:2]), px(*ziel), gr, h, t0, av))
    for g in range(-1, N+1):
        for i, (k, a, b, gr, h, t0, av) in enumerate(l):
            t = (g-t0)/30; u = glatt(t/.75)*(1-rampe(g, 122+i*2.5, 140+i*2.5)); nach = feder(t-.62, .10, 2.4, 5)*(1 if g < 120 else 0)
            o = a.lerp(b, u); bogen = math.sin(math.pi*u)*.9
            wipp = {80: math.sin(2*math.pi*g/18.75)*7, 82: math.sin(2*math.pi*g/37.5)*4, 14: math.sin(2*math.pi*g/30)*6, 18: math.sin(2*math.pi*g/50)*4, 98: math.sin(2*math.pi*g/50+1)*5}[av]*u
            s_ = misch(.56/1.0, gr, u)*(1+nach)
            setz(k, g, location=(o.x, o.y, .05+h*u+bogen+.05*u*math.sin(2*math.pi*g/75+i*1.3)), rotation_euler=(math.radians(16)*u+math.radians(-24)*math.sin(math.pi*u), math.radians(wipp*.6), math.radians(wipp+(-5 if i % 2 == 0 else 5)*u)), scale=(s_,)*3)

szene()
# ───────── Telefon atmet, Kamera zieht einen kleinen Bogen
zi, AB, EL, SE, WEIT = KAMERA[KARTE]; zi = Vector(zi)
kd = bpy.data.cameras.new('Kamera'); kd.lens = 62; kd.sensor_width = 36; CAM = fuss(obj('Kamera', kd)); S.camera = CAM
kd.dof.use_dof = True; kd.dof.aperture_fstop = BLENDE; FOK = leer('Fokus'); kd.dof.focus_object = FOK; FOK.location = FOKUS[0]
fuss(TEL)
for g in range(-1, N+1):
    setz(TEL, g, location=(0, 0, .05*w_(g, 2)), rotation_euler=(math.radians(.8)*w_(g, 1), math.radians(1.1)*w_(g, 1, .6), 0))
    d, el, az = AB*(1-.025*w_(g, 1, -1.2)), math.radians(EL+.8*w_(g, 1, .4)), math.radians(SE+WEIT*w_(g))
    ko = zi+Vector((math.sin(az)*math.cos(el), -math.cos(az)*math.cos(el), math.sin(el)))*d
    setz(CAM, g, location=ko, rotation_euler=(zi-ko).to_track_quat('-Z', 'Y').to_euler())
for a in bpy.data.actions:
    for ly in a.layers:
        for s in ly.strips:
            for cb in s.channelbags:
                for f in cb.fcurves:
                    for k in f.keyframe_points: k.interpolation = 'LINEAR'

# ───────── Boden, Licht, Rechnen
if not DUNKEL: bo = flaeche('Boden', 120, 120, 0, [mat('Boden', '#E9DDF8', .9)], None, z=-1.5); bo.is_shadow_catcher = True
def licht(name, ort, ziel, gr, kraft, farbe):
    l = bpy.data.lights.new(name, 'AREA'); l.shape = 'DISK'; l.size = gr; l.energy = kraft; l.color = lin(farbe)[:3]
    o = obj(name, l); o.location = ort; o.rotation_euler = (Vector(ziel)-Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
hk = .62 if DUNKEL else 1
licht('Haupt', (-6, 5, 13), (0, 0, 0), 11, 620*hk, '#FFFFFF')
licht('Kante', (9, 7, 5), (0, .5, 0), 4, 420*(1.8 if DUNKEL else 1), '#D58CFF' if DUNKEL else '#E9B8FF')
licht('Kuehl', (-10, -5, 5), (0, 0, 0), 8, 170*(1.1 if DUNKEL else 1), '#8FB4FF' if DUNKEL else '#BFDCFF')
licht('Vorn', (3, -10, 8), (0, 0, .5), 8, 190*hk, '#FFF4FF')
wo = bpy.data.worlds.new('Welt'); S.world = wo; wo.use_nodes = True; bg = wo.node_tree.nodes['Background']
bg.inputs[0].default_value = lin('#3A2160' if DUNKEL else '#E6DEFB'); bg.inputs[1].default_value = .22 if DUNKEL else .30
exec(compile(teile['Rendern'][:teile['Rendern'].index('import time')].replace("(1920, 1080) if FORMAT == 'quer' else (1080, 1920)", '(1080, 1080)'), 'szene.py/Rendern', 'exec'))
for g in ([int(x) for x in os.environ['BILDER'].split()] if os.environ.get('BILDER') else range(N)):
    z = f'{AUS}/{g:04d}.png'
    if os.path.exists(z): continue
    t = time.time(); S.frame_set(g); R.filepath = z; bpy.ops.render.render(write_still=True); print('BILD', g, round(time.time()-t, 2), flush=True)
