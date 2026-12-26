"""MOJI-Produktfilm. blender -b -P szene.py -- <quer|hoch> <von> <bis> <schritt> <ausgabe> [samples] [prozent]"""
import bpy, json, math, os, sys, random
from mathutils import Vector, Matrix, Euler
A = sys.argv[sys.argv.index('--')+1:]
FORMAT, VON, BIS, SCHRITT, AUS = A[0], int(A[1]), int(A[2]), int(A[3]), A[4]
SAMPLES = int(A[5]) if len(A) > 5 else 48
PROZENT = int(A[6]) if len(A) > 6 else 100
W = os.path.dirname(os.path.abspath(__file__)); SCH = os.path.join(W, 'arbeit', 'schirm')
K1, K2, K3, ENDE = 45, 215, 402, 582
T = json.load(open(SCH+'/tippen.json')); U = json.load(open(SCH+'/unterschreiben.json')); F = json.load(open(SCH+'/fertig.json'))

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.frame_start, S.frame_end = 0, ENDE-1
S.render.fps = 30

# ───────── Hilfen
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple((x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4) for x in c) + (1,)
def mat(name, farbe, rau=.4, metall=0, coat=0, sss=0, emi=0, spec=.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(farbe); b.inputs['Roughness'].default_value = rau
    b.inputs['Metallic'].default_value = metall; b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = .08; b.inputs['Specular IOR Level'].default_value = spec
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1, .45, .9)
        b.inputs['Subsurface Scale'].default_value = .18
    if emi:
        b.inputs['Emission Color'].default_value = lin(farbe); b.inputs['Emission Strength'].default_value = emi
    return m
def obj(name, mesh, mats=(), eltern=None):
    o = bpy.data.objects.new(name, mesh); S.collection.objects.link(o)
    for m in mats: o.data.materials.append(m)
    if eltern: o.parent = eltern
    return o
def leer(name, eltern=None):
    o = bpy.data.objects.new(name, None); S.collection.objects.link(o)
    if eltern: o.parent = eltern
    return o
def runde(w, h, r, n=20):
    p = []
    for cx, cy, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(n+1):
            a = math.radians(a0 + 90*i/n)
            # leicht superelliptisch, wie echte Telefonecken
            c, s = math.cos(a), math.sin(a); k = (abs(c)**2.35 + abs(s)**2.35)**(-1/2.35)
            p.append((cx + r*c*k, cy + r*s*k))
    return p
def platte(name, w, h, r, d, bev, mats, eltern=None, z=0, seg=6):
    """Platte mit runden Ecken, Oberseite bei z, Dicke d nach unten, Kante gerundet."""
    p = runde(w, h, r); n = len(p); v = []; f = []
    ringe = []
    for i in range(seg+1):
        a = math.pi/2*i/seg; ringe.append((-bev*(1-math.sin(a)), z - bev*(1-math.cos(a))))
    ringe = [(-bev*(1-math.sin(math.pi/2*i/seg)), z-bev*(1-math.cos(math.pi/2*i/seg))) for i in range(seg+1)]
    unten = [(o, 2*z - d - zz) for o, zz in reversed(ringe)]
    for o, zz in ringe + unten:
        q = runde(w+2*o, h+2*o, max(.001, r+o)); v += [(x, y, zz) for x, y in q]
    R = len(ringe+unten)
    for j in range(R-1):
        for i in range(n):
            a, b = j*n+i, j*n+(i+1) % n; f.append((a, a+n, b+n, b))
    f.append(tuple(range(n))); f.append(tuple(reversed(range((R-1)*n, R*n))))
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update()
    for pl in me.polygons: pl.use_smooth = len(pl.vertices) == 4
    return obj(name, me, mats, eltern)
def flaeche(name, w, h, r, mats, eltern=None, z=0):
    """Ebene mit runden Ecken und UV 0..1 — Schirm, Kachel."""
    p = runde(w, h, r) if r else [(w/2, h/2), (-w/2, h/2), (-w/2, -h/2), (w/2, -h/2)]
    me = bpy.data.meshes.new(name); me.from_pydata([(x, y, z) for x, y in p], [], [tuple(range(len(p)))]); me.update()
    uv = me.uv_layers.new()
    for l in me.loops:
        x, y, _ = me.vertices[l.vertex_index].co; uv.data[l.index].uv = (x/w+.5, y/h+.5)
    return obj(name, me, mats, eltern)
def kugel(name, r, mats, eltern=None, seg=48, st=(1, 1, 1)):
    import bmesh
    b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=seg, v_segments=seg//2, radius=r)
    me = bpy.data.meshes.new(name); b.to_mesh(me); b.free()
    for q in me.polygons: q.use_smooth = True
    o = obj(name, me, mats, eltern); o.scale = st; return o
def schlauch(name, pts, r, mats, eltern=None, zyk=False):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 8; c.use_fill_caps = True
    s = c.splines.new('POLY'); s.points.add(len(pts)-1)
    for q, p in zip(s.points, pts): q.co = (*p, 1)
    s.use_cyclic_u = zyk
    o = obj(name, c, mats, eltern)
    if not zyk:
        for i, p in enumerate((pts[0], pts[-1])):
            k = kugel(f'{name}_k{i}', r, mats, eltern, 24); k.location = p; o['k%d' % i] = k.name
    return o
px = lambda x, y: Vector(((x-195)/100, (422-47-y)/100, 0))      # 47 px Statusleiste
def glatt(u): u = max(0, min(1, u)); return u*u*u*(u*(6*u-15)+10)
def misch(a, b, u): return a + (b-a)*u
def feder(t, staerke=1, f=2.6, d=5.5):
    return 0 if t < 0 else staerke*math.exp(-d*t)*math.sin(2*math.pi*f*t)
def plopp(t, dauer=.55):
    """0 → 1 mit Ueberschwingen"""
    if t <= 0: return 0
    u = min(1, t/dauer); return 1 - math.exp(-6.2*u)*math.cos(9.5*u)*(1-u*.0) if u < 1 else 1

# ───────── Telefon
TEL = leer('Telefon')
titan = mat('Titan', '#CDB8E6', .26, .92, .3)
titan2 = mat('Titan matt', '#D8C6EE', .42, .6, .1)
schwarz = mat('Rand', '#07040C', .12, 0, 1)
platte('Gehaeuse', 4.20, 8.74, .74, .44, .11, [titan], TEL, z=.0)
platte('Glas', 4.08, 8.62, .68, .05, .03, [schwarz], TEL, z=.022)
# Schirm: Bildfolge, teils selbstleuchtend, teils beleuchtet — so faellt MOJIs Schatten darauf
sm = bpy.data.materials.new('Schirm'); sm.use_nodes = True; nt = sm.node_tree; b = nt.nodes['Principled BSDF']
bild = bpy.data.images.load(SCH+'/film/0001.jpg'); bild.source = 'SEQUENCE'
tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = bild; tx.interpolation = 'Cubic'
tx.image_user.frame_duration = ENDE; tx.image_user.frame_start = 0; tx.image_user.frame_offset = 0; tx.image_user.use_auto_refresh = True
dk = nt.nodes.new('ShaderNodeMixRGB'); dk.blend_type = 'MULTIPLY'; dk.inputs[0].default_value = 1; dk.inputs[2].default_value = (.62, .62, .62, 1)
nt.links.new(tx.outputs[0], dk.inputs[1]); nt.links.new(dk.outputs[0], b.inputs['Base Color']); nt.links.new(tx.outputs[0], b.inputs['Emission Color'])
b.inputs['Emission Strength'].default_value = .56; b.inputs['Roughness'].default_value = .5
b.inputs['Specular IOR Level'].default_value = .0; b.inputs['Coat Weight'].default_value = .35; b.inputs['Coat Roughness'].default_value = .02
flaeche('Schirm', 3.9, 8.44, .56, [sm], TEL, z=.024)
insel = platte('Insel', .98, .27, .134, .01, .003, [schwarz], TEL, z=.031); insel.location = (0, 4.02, 0)
for x, y, l in ((-2.115, 1.9, .5), (-2.115, 1.15, .8), (-2.115, .2, .8), (2.115, 1.0, 1.25)):
    k = platte('Taste', .08, l, .036, .16, .02, [titan2], TEL, z=-.14); k.location = (x, y, 0)

# ───────── MOJI
import bmesh
MO = leer('MOJI', TEL); KO = leer('Koerper', MO)
def form(p):
    x, y, z = p
    fl = z*(.60 if z < 0 else .82)
    if z < 0: fl = -(.60*(1-(1-abs(z))**1.55))
    X = x*(1.0 + .06*(-z if z < 0 else 0)) + .09*max(0, z)*1.0
    return Vector((X*.5, y*.44, (fl*(1+.07*x))*.5 + .30))
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=128, v_segments=64, radius=1)
for v in bm.verts: v.co = form(v.co)
me = bpy.data.meshes.new('MOJI'); bm.to_mesh(me); bm.free()
for q in me.polygons: q.use_smooth = True
gm = mat('Gelee', '#C95CF6', .28, 0, .55, .30); nt = gm.node_tree; b = nt.nodes['Principled BSDF']
co = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); ra = nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(co.outputs['Object'], sp.inputs[0]); nt.links.new(sp.outputs['Z'], ra.inputs[0])
e = ra.color_ramp.elements; e[0].position = .03; e[0].color = lin('#9300FF'); e[1].position = .70; e[1].color = lin('#E07CFF')
m_ = e.new(.26); m_.color = lin('#C440FF')
nt.links.new(ra.outputs[0], b.inputs['Base Color'])
nt.links.new(ra.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .34
KOERPER = obj('Gelee', me, [gm], KO)
augeM = mat('Auge', '#0C090F', .16, 0, 1); weissM = mat('Weiss', '#FFFFFF', .35, 0, .4, 0, .25)
from mathutils.bvhtree import BVHTree
baum = BVHTree.FromPolygons([v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons])
NEIG = math.radians(38); BL = Vector((0, -math.cos(NEIG), math.sin(NEIG)))   # wohin das Gesicht schaut
HO = Vector((0, math.sin(NEIG), math.cos(NEIG))); MI = Vector((.02, 0, .27))
def gesicht(u, v, tief=0):
    """u,v im Logo-Mass → Punkt und Normale auf dem Koerper"""
    o = MI + Vector((1, 0, 0))*u*.47 + HO*(v-.5)*.60 + BL*3
    ort, n, _, _ = baum.ray_cast(o, -BL); 
    if ort is None: return None, None
    return ort - n*tief, n
AUGEN = []; BOGEN = []
for u, v, s in ((-.27, .60, 1), (.35, .70, 1)):
    ort, n = gesicht(u, v, .012); h = leer('Auge', KO); h.location = ort
    h.rotation_mode = 'QUATERNION'; h.rotation_quaternion = (-n).to_track_quat('Y', 'Z') @ Euler((0, math.radians(-13), 0)).to_quaternion()
    a = kugel('Augapfel', 1, [augeM], h, 40, (.062, .030, .080))
    g = kugel('Glanz', 1, [weissM], h, 24, (.030, .014, .034)); g.location = (-.024, -.024, .034)
    AUGEN.append(h)
    f_ = leer('Bogen', KO); f_.location = ort; f_.rotation_mode = 'QUATERNION'; f_.rotation_quaternion = h.rotation_quaternion
    schlauch('Bogen', [(math.cos(math.radians(a))*.066, -.012, math.sin(math.radians(a))*.066-.022) for a in range(15, 166, 10)], .0215, [augeM], f_); BOGEN.append(f_)
mund = []
for i in range(25):
    t = i/24; u = misch(-.10, .36, t); v = (1-t)**2*.425 + 2*(1-t)*t*.245 + t*t*.488
    ort, n = gesicht(u, v, .004); mund.append(ort)
schlauch('Mund', mund, .0265, [augeM], KO)
# der gruene Punkt mit weissem Rand
P = leer('Punkt', KO); o_ = MI + Vector((-.475, 0, 0)) + HO*.085 + BL*.24; P.location = o_
P.rotation_mode = 'QUATERNION'; P.rotation_quaternion = (BL*.92+Vector((-.30, 0, .0))).normalized().to_track_quat('Z', 'Y')
kugel('Ring', 1, [mat('Ring', '#FFFFFF', .3, 0, .6, .15, .12)], P, 48, (.172, .172, .06))
gr = mat('Limette', '#97E66E', .25, 0, .8, .2, .30); nt = gr.node_tree; b = nt.nodes['Principled BSDF']
co = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); ra = nt.nodes.new('ShaderNodeValToRGB'); mr = nt.nodes.new('ShaderNodeMapRange')
mr.inputs[1].default_value = -1; mr.inputs[2].default_value = 1
nt.links.new(co.outputs['Object'], sp.inputs[0]); nt.links.new(sp.outputs['Y'], mr.inputs[0]); nt.links.new(mr.outputs[0], ra.inputs[0])
ra.color_ramp.elements[0].color = lin('#35E6A8'); ra.color_ramp.elements[0].position = .15; ra.color_ramp.elements[1].color = lin('#B4F02C'); ra.color_ramp.elements[1].position = .85
nt.links.new(ra.outputs[0], b.inputs['Base Color']); nt.links.new(ra.outputs[0], b.inputs['Emission Color'])
k = kugel('Knopf', 1, [gr], P, 48, (.118, .118, .036)); k.location = (0, 0, .044)

# ───────── Goldener Tag und Sonne
gold = mat('Gold', '#FFBE2B', .25, 0, .8, .2, .38)
def bildmat(name, datei, emi=.55, rau=.5):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']
    t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(datei)
    n.links.new(t.outputs[0], b.inputs['Base Color']); n.links.new(t.outputs[0], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = emi; b.inputs['Roughness'].default_value = rau; b.inputs['Specular IOR Level'].default_value = .2
    return m
zr = T['zelleEnde']['r']; zw, zh = zr[2]/100, zr[3]/100
KA = leer('Kachel', TEL); KA.location = px(zr[0], zr[1])
platte('Kachelkoerper', zw, zh, .125, .30, .035, [gold], KA, z=0)
flaeche('Kachelbild', zw*.985, zh*.985, .12, [bildmat('Zelle', SCH+'/zelle_gold.png', .5)], KA, z=.002)
SO = leer('Sonne', TEL)
kugel('Kern', .17, [gold], SO)
for i in range(8):
    a = math.pi*2*i/8; r1, r2 = .265, .335
    schlauch('Strahl%d' % i, [(math.cos(a)*r1, math.sin(a)*r1, 0), (math.cos(a)*r2, math.sin(a)*r2, 0)], .042, [gold], SO)

# ───────── Blatt Papier
br = F['blattEnde']['r']; BH = br[3]/100; BW = BH/1.4142; NX, NY = 24, 34
vs = [((i/NX-.5)*BW, (j/NY-.5)*BH, 0) for j in range(NY+1) for i in range(NX+1)]
fs = [(j*(NX+1)+i, j*(NX+1)+i+1, (j+1)*(NX+1)+i+1, (j+1)*(NX+1)+i) for j in range(NY) for i in range(NX)]
pm = bpy.data.meshes.new('Blatt'); pm.from_pydata(vs, [], fs); pm.update(); uv = pm.uv_layers.new()
for l in pm.loops:
    x, y, _ = pm.vertices[l.vertex_index].co; uv.data[l.index].uv = (x/BW+.5, y/BH+.5)
for q in pm.polygons: q.use_smooth = True
papier = bildmat('Papier', SCH+'/a4.png', .42, .6)
BL_ = obj('Blatt', pm, [papier], TEL); BL_.shape_key_add(name='flach')
def key(name, fn):
    k = BL_.shape_key_add(name=name)
    for i, v in enumerate(vs): k.data[i].co = fn(v[0]/BW, v[1]/BH, v)
    return k
kr = key('rolle', lambda u, w, v: (v[0], v[1]*(.97), .55*BH*(w)**2*(1 if w < 0 else .55)))
we = key('welle', lambda u, w, v: (v[0], v[1], .10*BH*math.sin(w*5.2+u*1.8)))
ec = key('ecke', lambda u, w, v: (v[0], v[1], .55*BH*max(0, (u-w)*.5-.22)**1.6*2.2))
so = BL_.modifiers.new('dick', 'SOLIDIFY'); so.thickness = .012
# Haken-Siegel
SI = leer('Siegel', TEL)
kugel('Siegelscheibe', 1, [mat('Violett', '#A716E8', .25, 0, .8, .25, .22)], SI, 64, (.36, .36, .11))
schlauch('Haken', [(-.135, .0, .115), (-.035, -.10, .12), (.15, .105, .115)], .036, [weissM], SI)
# Konfetti
random.seed(7); KF = []
farb = [mat('k%d' % i, c, .3, 0, .6, .1, .45) for i, c in enumerate(('#97E66E', '#60E0A6', '#DC8AFF', '#F3B229', '#9CC8FF', '#FFFFFF'))]
for i in range(34):
    r = random.uniform(.07, .14); o = kugel('Kugel%d' % i, r, [farb[i % 6]], TEL, 24); a = random.uniform(0, 6.283)
    KF.append((o, a, random.uniform(1.5, 4.2), random.uniform(3.2, 6.8), random.uniform(0, .10)))

# ───────── MOJIs Weg: (Landebild, Ort, Hoehe)
def r(m): return px(m['r'][0], m['r'][1])
RUHE = px(195, 652)
zug = [p for s in U['zug'][:1] for p in s]; tupf = U['zug'][1][0]
S0, S1 = K2+U['zugF'][0], K2+U['zugF'][1]; n1, n2 = len(zug), len(U['zug'][1]); SM = S0 + (S1-S0)*n1/(n1+n2)
VERS = Vector((.50, -.10, 0))
def zugort(g):
    t = (g-S0)/(SM-S0)*(n1-1); i = max(0, min(n1-2, int(t))); q = max(0, min(1, t-i))
    a, b_ = px(*zug[i]), px(*zug[i+1]); return a.lerp(b_, q) + VERS
WEG = [ # Abflug, Landung, Ziel, Sprunghoehe
 (K1+2, K1+24, r(T['zelle'])+Vector((0, -.06, 0)), 1.7),
 (K1+34, K1+54, r(T['wahl'])+Vector((.50, .16, 0)), 1.5),
 (K1+64, K1+82, r(T['ok'])+Vector((.35, -.02, 0)), 1.2),
 (K1+90, K1+112, r(T['zelleEnde'])+Vector((1.12, -.72, 0)), 1.5),
 (K1+164, K2+16, r(U['reiter'])+Vector((0, .05, 0)), 1.9),
 (K2+22, K2+40, r(U['okt'])+Vector((.12, 0, 0)), 1.6),
 (K2+48, K2+64, r(U['go'])+Vector((1.12, 0, 0)), 1.1),
 (K2+74, K2+93, zugort(S0), 1.4),
 (SM, SM+(S1-SM)*.5, px(*tupf)+Vector((.42, -.10, 0)), .5),
 (K2+156, K2+172, r(U['ja'])+Vector((.0, 0, 0)), 1.5),
 (K3+12, K3+32, px(195, 672), 1.2),
 (K3+68, K3+94, px(350, 655), 2.3),
 (K3+142, K3+166, RUHE, 1.7),
]
LAND = [w[1] for w in WEG]
def moji(g):
    """Ort, Stauchung z, Drehung um z, Neigung (x,y)"""
    ort, z, st, yaw, nx, ny = RUHE.copy(), 0, 1, 0, 0, 0
    fl = False
    for i, (a, l, ziel, h) in enumerate(WEG):
        if g >= l: ort = ziel.copy()
        elif g >= a:
            t = (g-a)/(l-a); start = ort.copy(); ort = start.lerp(ziel, misch(t, glatt(t), .35)); z = 4*h*t*(1-t)
            v = 4*h*(1-2*t); st = 1 + .17*min(1, abs(v)/(4*h))*(1 if t > .06 else 0); d = ziel-start
            nx = -d.y*.055*math.sin(math.pi*2*t); ny = d.x*.055*math.sin(math.pi*2*t); fl = True
            if i == 11: yaw = (math.pi*2)*glatt((t-.12)/.76)     # Freudendrehung
            break
        elif g >= a-6: st = 1 - .16*math.sin(math.pi/2*(g-a+6)/6)      # Ausholen
    if not fl:
        vor = [l for l in LAND if l <= g]
        if vor:
            t = (g-vor[-1])/30; st *= 1 - .36*math.exp(-7.5*t)*math.cos(2*math.pi*2.9*t)
        if S0 <= g < SM:
            ort = zugort(g); q = zugort(g+1)-zugort(g-1); ny += max(-.32, min(.32, q.x*.9)); nx += max(-.32, min(.32, -q.y*.75)); st *= .97
        elif g < K1 or g >= K3+166: st *= 1 + .028*math.sin(2*math.pi*g/22.5)
        else: st *= 1 + .016*math.sin(2*math.pi*g/24)
    yaw += math.radians(-10)*math.sin(2*math.pi*g/ENDE*3)
    return ort, z, st, yaw, nx, ny
BLINZ = [20, K1+38, K1+104, K1+154, K2+30, K2+84, K3+22, K3+44, K3+66, K3+160]
FREU = [(K1+114, K1+150), (K3+72, K3+136)]

# ───────── Kamera: (Bild, Ziel x y z, Abstand, Hoehe°, Seite°, Rollen°)
if FORMAT == 'quer':
    KAM = [(0, -.1, -.35, .1, 21.5, 52, -24, 0), (K1+8, -.1, -.3, .2, 20.0, 53, -21, 0), (K1+28, .1, -.7, .1, 14.2, 55, -15, 0), (K1+62, .1, -1.7, .1, 13.0, 56, -9, 0),
           (K1+86, .1, -1.9, .1, 13.0, 56, -7, 0), (K1+114, .35, .30, .35, 9.6, 50, 6, 0), (K1+156, .35, .30, .40, 9.2, 48, 12, 0), (K2+18, 0, -1.5, .1, 14.4, 54, 17, 0),
           (K2+42, 0, .0, .1, 14.0, 55, 18, 0), (K2+66, 0, -.05, .1, 13.4, 55, 16, 0), (K2+94, .15, .25, .1, 10.8, 57, 11, 0), (K2+152, .30, .10, .1, 10.4, 57, 2, 0),
           (K2+174, 0, -1.6, .1, 14.2, 55, -4, 0), (K3+34, 0, -.3, .2, 15.6, 52, -9, 0), (K3+62, 0, .2, .7, 18.4, 48, -13, 0), (K3+94, .1, .75, 1.75, 23.4, 37, -20, 0),
           (K3+138, .1, .75, 1.75, 22.4, 36, -26, 0), (ENDE, -.1, -.35, .1, 21.5, 52, -24, 0)]
    LINSE, SHX, SHY = 62, -.205, 0
else:
    KAM = [(0, 0, -.15, .1, 20.5, 57, -15, 0), (K1+8, 0, -.1, .2, 19.5, 58, -14, 0), (K1+28, 0, -.4, .1, 16.4, 59, -10, 0), (K1+62, 0, -1.4, .1, 15.6, 60, -6, 0),
           (K1+86, 0, -1.6, .1, 15.6, 60, -5, 0), (K1+114, .15, .35, .35, 12.0, 54, 5, 0), (K1+156, .15, .35, .4, 11.6, 52, 9, 0), (K2+18, 0, -1.0, .1, 17.6, 58, 11, 0),
           (K2+42, 0, .1, .1, 16.8, 59, 12, 0), (K2+66, 0, .1, .1, 16.4, 59, 11, 0), (K2+94, .1, .3, .1, 13.6, 60, 7, 0), (K2+152, .15, .15, .1, 13.2, 60, 2, 0),
           (K2+174, 0, -1.0, .1, 17.2, 59, -3, 0), (K3+34, 0, 0, .2, 18.0, 56, -6, 0), (K3+62, 0, .3, .7, 20.0, 52, -8, 0), (K3+94, .1, .8, 1.7, 23.6, 41, -13, 0),
           (K3+138, .1, .8, 1.7, 22.8, 40, -17, 0), (ENDE, 0, -.15, .1, 20.5, 57, -15, 0)]
    LINSE, SHX, SHY = 62, 0, .072
def kurve(g, i):
    """monotone Hermite-Kurve durch die Kamerapunkte (periodisch)"""
    n = len(KAM); j = 0
    while j < n-2 and g >= KAM[j+1][0]: j += 1
    def d(a): return (KAM[a+1][i]-KAM[a][i])/(KAM[a+1][0]-KAM[a][0])
    def m(k):
        l = d(k-1) if k > 0 else d(n-2); r_ = d(k) if k < n-1 else d(0)
        if k in (0, n-1): return 0
        return 0 if l*r_ <= 0 else 2*l*r_/(l+r_)
    x0, x1 = KAM[j][0], KAM[j+1][0]; h = x1-x0; t = (g-x0)/h; y0, y1 = KAM[j][i], KAM[j+1][i]
    return (2*t**3-3*t*t+1)*y0 + (t**3-2*t*t+t)*h*m(j) + (-2*t**3+3*t*t)*y1 + (t**3-t*t)*h*m(j+1)
kd = bpy.data.cameras.new('Kamera'); kd.lens = LINSE; kd.shift_x = SHX; kd.shift_y = SHY; CAM = obj('Kamera', kd); S.camera = CAM
kd.dof.use_dof = True; kd.dof.aperture_fstop = 1.1 if FORMAT == 'quer' else 1.3
if FORMAT == 'hoch': kd.sensor_fit = 'VERTICAL'; kd.sensor_height = 36
FOK = leer('Fokus'); kd.dof.focus_object = FOK

# ───────── Bewegung: alles je Bild gesetzt
def setz(o, g, **k):
    for n, v in k.items():
        setattr(o, n, v); o.keyframe_insert(n, frame=g)
def stoss(g):
    return sum(-.055*math.exp(-6*(g-l)/30)*math.cos(2*math.pi*2.2*(g-l)/30) for l in LAND if 0 <= g-l < 45)
kz = px(zr[0], zr[1]); TG = K1+113          # Tag wird golden
BO = px(br[0], br[1]); PG = K3+65           # Blatt steigt
for o in [TEL, MO, KO, KA, SO, SI, CAM, BL_]: o.rotation_mode = 'XYZ'
SO.rotation_mode = 'ZYX'          # erst um sich selbst drehen, dann kippen
for g in range(-1, ENDE+1):
    w = 2*math.pi*g/ENDE
    setz(TEL, g, location=(0, 0, .05*math.sin(w*4)+stoss(g)), rotation_euler=(math.radians(1.2)*math.sin(w*3), math.radians(1.6)*math.sin(w*2+.6), 0))
    ort, z, st, yaw, nx, ny = moji(g); yaw += math.radians(kurve(g, 6))*.62; br_ = 1/math.sqrt(st)
    setz(MO, g, location=(ort.x, ort.y, .03+z), rotation_euler=(nx, ny, yaw))
    gr_ = .92*(1 + .60*glatt((g-(K3+70))/22)*(1-glatt((g-(K3+142))/22)))     # im Finale stolz
    setz(KO, g, scale=(gr_*br_, gr_*br_, gr_*st))
    lid = 1; froh = False
    for q in BLINZ: lid = min(lid, max(.08, abs(g-q)/3)) if abs(g-q) < 3 else lid
    for a, e_ in FREU:
        if a <= g <= e_: froh = True
    for h in AUGEN: setz(h, g, scale=(.0001,)*3 if froh else (1 + (1-lid)*.12, 1, lid))
    for h in BOGEN: setz(h, g, scale=(1,)*3 if froh else (.0001,)*3)
    # goldener Tag
    t = (g-TG)/30; aus = glatt((g-(K1+158))/12)
    hoehe = (.30*plopp(t, .7) if t > 0 else 0)*(1-aus)
    setz(KA, g, location=(kz.x, kz.y, .026+hoehe), scale=((1+.45*plopp(t, .7)*(1-aus),)*2+(1,)) if (t > 0 and aus < 1) else (.0001,)*3)
    s_ = (plopp(t-.12, .8) if t > .12 else 0)*(1-glatt((g-(K1+155))/12)); s_ = max(.0001, s_)
    setz(SO, g, location=(kz.x-.05, kz.y+.12, .36+1.0*(1-math.exp(-5*max(0, t-.12)))+.05*math.sin(t*3.5)), rotation_euler=(math.radians(52), 0, t*1.5), scale=(s_*1.25,)*3)
    # Blatt: steigt aus dem Schirm, richtet sich auf, fliegt am Schluss davon
    t = (g-PG)/30; u = glatt(t/1.0); weg = max(0, (g-(K3+140))/30); v = weg*weg*9
    po = Vector((misch(BO.x, .35, u), misch(BO.y, 1.35, u), .03 + 2.35*u + .07*math.sin(max(0, t)*2.2)*u + v))
    sk = misch(1, 1.42, u); setz(BL_, g, location=po, rotation_euler=(math.radians(54)*u+weg*.5, math.radians(5)*math.sin(max(0, t)*1.7)*u, math.radians(-10)*u), scale=(sk,)*3, hide_render=(t < 0 or v > 16))
    for k, val in ((kr, .55*math.sin(math.pi*min(1, max(0, t/.95)))+.10*u), (we, .30*math.sin(math.pi*min(1, max(0, t/1.1)))+.10*math.sin(t*2.4)*u+.35*min(1, weg*2)), (ec, .55*u)):
        k.value = val; k.keyframe_insert('value', frame=g)
    # Siegel sitzt am Blatt, unten rechts
    t2 = (g-(K3+97))/30; s_ = max(.0001, (plopp(t2, .6) if t2 > 0 else 0))
    M = Matrix.LocRotScale(po, Euler(BL_.rotation_euler), Vector((sk,)*3)); q = M @ Vector((BW*.40, -BH*.37, .16))
    setz(SI, g, location=q, rotation_euler=(math.radians(54)*u+weg*.5, 0, math.radians(-10)*u - .5*(1-min(1, max(0, t2*2)))), scale=((s_*1.0 if v < 16 else .0001),)*3)
    # Konfetti
    for o, a, r_, vz, ver in KF:
        t3 = (g-(K3+96))/30-ver
        if 0 <= t3 < 1.6: setz(o, g, location=(po.x*.6+math.cos(a)*r_*t3*(1.3-t3*.35), .9+math.sin(a)*r_*.7*t3, 1.9+vz*t3-4.6*t3*t3), scale=(max(.0001, min(1, t3*8)*(1-glatt((t3-1.05)/.5))),)*3, hide_render=False)
        else: setz(o, g, hide_render=True)
    zi = Vector([kurve(g, i) for i in (1, 2, 3)]); d, el, az = kurve(g, 4)*1.07, math.radians(kurve(g, 5)), math.radians(kurve(g, 6))
    ko = zi + Vector((math.sin(az)*math.cos(el), -math.cos(az)*math.cos(el), math.sin(el)))*d
    setz(CAM, g, location=ko, rotation_euler=(zi-ko).to_track_quat('-Z', 'Y').to_euler())
    fk = Vector((ort.x*.5+zi.x*.5, ort.y*.5+zi.y*.5, .2)); 
    if K3+75 < g < K3+150: fk = fk.lerp(Vector((po.x, po.y-.4, 1.8)), .6)
    setz(FOK, g, location=fk)
def linear(a):
    for ly in a.layers:
        for s in ly.strips:
            for cb in s.channelbags:
                for f in cb.fcurves:
                    for k in f.keyframe_points: k.interpolation = 'CONSTANT' if f.data_path == 'hide_render' else 'LINEAR'
for a in bpy.data.actions: linear(a)

# ───────── Boden (nur Schatten) und Licht
bo = flaeche('Boden', 120, 120, 0, [mat('Boden', '#E9DDF8', .9)], None, z=-1.5); bo.is_shadow_catcher = True
def licht(name, ort, ziel, gr, kraft, farbe):
    l = bpy.data.lights.new(name, 'AREA'); l.shape = 'DISK'; l.size = gr; l.energy = kraft; l.color = lin(farbe)[:3]
    o = obj(name, l); o.location = ort; o.rotation_euler = (Vector(ziel)-Vector(ort)).to_track_quat('-Z', 'Y').to_euler(); return o
licht('Haupt', (-6, 5, 13), (0, 0, 0), 11, 620, '#FFFFFF')
licht('Kante', (9, 7, 5), (0, .5, 0), 4, 420, '#E9B8FF')
licht('Kuehl', (-10, -5, 5), (0, 0, 0), 8, 170, '#BFDcFF')
licht('Vorn', (3, -10, 8), (0, 0, .5), 8, 190, '#FFF4FF')
wo = bpy.data.worlds.new('Welt'); S.world = wo; wo.use_nodes = True
n = wo.node_tree; bg = n.nodes['Background']; tc = n.nodes.new('ShaderNodeTexCoord'); sp = n.nodes.new('ShaderNodeSeparateXYZ'); ra = n.nodes.new('ShaderNodeValToRGB'); mr = n.nodes.new('ShaderNodeMapRange')
mr.inputs[1].default_value = -1; mr.inputs[2].default_value = 1
n.links.new(tc.outputs['Generated'], sp.inputs[0]); n.links.new(sp.outputs['Z'], mr.inputs[0]); n.links.new(mr.outputs[0], ra.inputs[0]); n.links.new(ra.outputs[0], bg.inputs[0])
ra.color_ramp.elements[0].color = lin('#D9C2F5'); ra.color_ramp.elements[1].color = lin('#F2F6FF'); bg.inputs[1].default_value = .30

# ───────── Rendern
R = S.render; R.engine = 'CYCLES'; c = S.cycles; c.device = 'GPU'
pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'METAL'
c.samples = SAMPLES; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
try: c.denoising_use_gpu = True
except Exception: pass
c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transmission_bounces = 2; c.transparent_max_bounces = 4
c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
R.use_persistent_data = True; R.film_transparent = True
R.use_motion_blur = True; R.motion_blur_shutter = .4
R.resolution_x, R.resolution_y = (1920, 1080) if FORMAT == 'quer' else (1080, 1920); R.resolution_percentage = PROZENT
S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'
R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA'; R.image_settings.compression = 20
os.makedirs(AUS, exist_ok=True)
import time
if os.environ.get('PORTRAET'):          # nur MOJI, frei gestellt, fuer den Bereich mit dem QR-Code
    for o in list(S.objects):
        if o.type != 'LIGHT': o.animation_data_clear()
    for o in S.objects:
        if o.type in ('MESH', 'CURVE') and o.name != 'Boden':
            q = o; drin = False
            while q: drin = drin or q is MO; q = q.parent
            o.hide_render = not drin
    bpy.data.objects['Boden'].hide_render = True
    TEL.location = (0, 0, 0); TEL.rotation_euler = (0, 0, 0); MO.location = (0, 0, 0); MO.rotation_euler = (math.radians(8), 0, math.radians(-9)); KO.scale = (1, 1, 1)
    for h in AUGEN: h.scale = (1, 1, 1)
    for h in BOGEN: h.scale = (.0001,)*3
    kd.dof.use_dof = False; kd.shift_x = kd.shift_y = 0; kd.lens = 120; kd.sensor_fit = 'AUTO'
    zi = Vector((-.04, 0, .30)); ko = Vector((0, -4.0, 2.05)); CAM.location = ko; CAM.rotation_euler = (zi-ko).to_track_quat('-Z', 'Y').to_euler()
    R.resolution_x, R.resolution_y, R.resolution_percentage = 1000, 875, 100; c.samples = 64; R.use_motion_blur = False
    R.filepath = AUS+'/moji.png'; bpy.ops.render.render(write_still=True); sys.exit()
for g in ([int(x) for x in os.environ['BILDER'].split()] if os.environ.get('BILDER') else range(VON, BIS+1, SCHRITT)):
    z = f'{AUS}/{g:04d}.png'
    if os.path.exists(z): continue
    t = time.time(); S.frame_set(g); R.filepath = z; bpy.ops.render.render(write_still=True); print('BILD', g, round(time.time()-t, 2), flush=True)
