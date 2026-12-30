"""THE BIG WATCH, straight on: a rugged titanium case and a woven strap, for a picture of the Watch by itself.
Asked for off a picture ("make me this Apple Watch exactly the same but with our theme"): same pose and framing, our own model.
     python ultra.py out.png [width px] [samples]          STRAP=sand|black   THREADS=4
The body alone, on nothing, with a black glass: `ultra-pic.py` lays the screen and the page behind it. No logo and no brand text.
Millimetres. The picture is 95.1 wide and 83.8 high (13.5 px a millimetre at 1284 wide), its middle at (0,0) of the case."""
import bpy, sys, os, math, random
from mathutils import Vector
A = sys.argv[1:]; OUT = A[0]; PXW = int(A[1]) if len(A) > 1 else 1284; SAMP = int(A[2]) if len(A) > 2 else 64
STRAP = os.environ.get('STRAP', 'sand'); random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def mat(name, base, metal=0, rough=.3, coat=0, spec=.5, bump=0, scale=60):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    for k, v in {'Base Color': (*base, 1), 'Metallic': metal, 'Roughness': rough, 'Coat Weight': coat, 'Coat Roughness': .03, 'Specular IOR Level': spec}.items(): b.inputs[k].default_value = v
    if bump:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 3; g = nt.nodes.new('ShaderNodeBump'); g.inputs['Strength'].default_value = bump; g.inputs['Distance'].default_value = .02
        t = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(t.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs['Fac'], g.inputs['Height']); nt.links.new(g.outputs['Normal'], b.inputs['Normal'])
    return m
TI = mat('titanium', (.62, .585, .545), 1, .47, bump=.05, scale=22); LIP = mat('lip', (.74, .705, .66), 1, .52); GLASS = mat('glass', (.001, .001, .001), 0, .5, 0, .0)
DARK = mat('dark', (.010, .009, .009), 0, .5, 0, .2); CROWN = mat('crown', (.50, .475, .44), 1, .22); ORANGE = mat('orange', (.86, .20, .035), 0, .38, .25)
SETS = {'sand': [(.66, .565, .42), (.60, .505, .365), (.71, .62, .475)], 'black': [(.030, .029, .029), (.022, .021, .021), (.040, .038, .037)]}
TONG = {'sand': [(.70, .43, .12), (.42, .385, .28), (.78, .53, .20)], 'black': [(.90, .20, .035), (.10, .040, .022), (1.0, .30, .07)]}
YARN = [mat('yarn%d' % i, c, 0, .82, 0, .25) for i, c in enumerate(SETS[STRAP])]; GOLD = [mat('tongue%d' % i, c, 0, .78, 0, .25) for i, c in enumerate(TONG[STRAP])]; UNDER = mat('under', tuple(v * .32 for v in SETS[STRAP][1]), 0, .95, 0, .1)

def add(name, V, F, m, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.update(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    for q in (m if isinstance(m, list) else [m]): me.materials.append(q)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
def ring(w, h, r, z, n=30, k=2.35, cx=0, cy=0):
    P = []; r = max(r, .01)
    for q, (sx, sy) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
        for i in range(n + 1):
            a = i / n * math.pi / 2; a = a if q % 2 == 0 else math.pi / 2 - a
            P.append((cx + sx * (w / 2 - r + r * abs(math.cos(a)) ** (2 / k)), cy + sy * (h / 2 - r + r * abs(math.sin(a)) ** (2 / k)), z))
    return P
def loft(name, prof, m, w, h, r, k=2.35, cx=0, cy=0):
    V, F = [], []; L = [ring(w - 2 * d, h - 2 * d, r - d * .9, z, 30, k, cx, cy) for d, z in prof]; n = len(L[0])
    for q in L: V += q
    for j in range(len(L) - 1):
        for i in range(n): F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    F.append(tuple(range(n - 1, -1, -1))); F.append(tuple((len(L) - 1) * n + i for i in range(n))); return add(name, V, F, m)
def arc(a, b, n, f): return [f(a + (b - a) * i / n) for i in range(n + 1)]
PI = math.pi
# the case: a side that bulges, a shoulder that rolls in, and a flat bright lip standing round the glass
W, H, R = 41.0, 49.2, 16.6
side = arc(0, PI / 2, 14, lambda t: (1.7 * (1 - math.sin(t)), -5 + 4.4 * (1 - math.cos(t))))
shoulder = arc(0, PI / 2, 16, lambda t: (1.62 * (1 - math.cos(t)), .2 + 2.6 * math.sin(t)))
loft('case', side + shoulder + [(1.72, 2.72)], TI, W, H, R)
loft('lipwall', [(1.60, 2.2), (1.64, 3.0), (1.74, 3.12), (2.68, 3.12), (2.78, 3.06), (2.80, 2.9)], LIP, W, H, R)
loft('glass', [(2.78, 2.6), (2.80, 2.98), (3.0, 3.02)], GLASS, W, H, R)
# the shoulders the strap goes into, one piece above and below, running into the case with a hollow
def lugs(s):
    V, F = [], []; N = 60; rows = [(0, -3.2), (0, -.2), (.25, .55), (.75, .98), (1.5, 1.1)]; n = 0
    def edge(d):
        """half the outline, from the case outwards: a hollow, a straight side leaning in, a round corner, the top"""
        P = []; y0 = 18.9
        for i in range(13): t = i / 12 * PI / 2; P.append((15.75 - d + 1.5 * (1 - math.sin(t)), y0 + 3.9 * (1 - math.cos(t))))
        for i in range(1, 6): P.append((15.75 - d - .28 * i / 5, y0 + 3.9 + 1.7 * i / 5))
        for i in range(1, 13): t = i / 12 * PI / 2; P.append((15.47 - d - 2.6 * (1 - math.cos(t)) * 1.0, 24.5 + (2.6 - d) * math.sin(t)))
        return P
    L = []
    for d, z in rows: e = edge(d); L.append([(x, y * s, z) for x, y in e] + [(-x, y * s, z) for x, y in reversed(e)])
    n = len(L[0])
    for q in L: V += q
    for j in range(len(L) - 1):
        for i in range(n): F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    F.append(tuple((len(L) - 1) * n + i for i in range(n))); add('lugs', V, F, TI)
    loft('slot', [(0, .9), (.02, 1.16), (.2, 1.18)], DARK, 27.4, 2.3, 1.12, 2, 0, s * 24.2)
lugs(1); lugs(-1)
# the guard the crown sits in, down the right side, hollowed into the case at both ends
def guard():
    V, F = [], []; rows = [(0, -3.6), (0, -.6), (.3, .5), (.95, 1.25), (1.9, 1.5)]
    def edge(d):
        P = []; X, T, B = 22.75 - d, 13.7, -13.7
        for i in range(13): t = i / 12 * PI / 2; P.append((18.4 + (X - 19.1) * (1 - math.cos(t)), T + 3.1 - 3.1 * math.sin(t)))
        for i in range(1, 9): t = i / 8 * PI / 2; P.append((X - .7 + .7 * math.sin(t), T - .7 + .7 * math.cos(t) - d * .2))
        for i in range(0, 9): t = i / 8 * PI / 2; P.append((X - .7 + .7 * math.cos(t), B + .7 - .7 * math.sin(t) + d * .2))
        for i in range(1, 13): t = i / 12 * PI / 2; P.append((18.4 + (X - 19.1) * (1 - math.sin(t)), B - 3.1 + 3.1 * math.cos(t)))
        return P + [(16.5, B - 3.1), (16.5, T + 3.1)]
    L = [[(x, y, z) for x, y in edge(d)] for d, z in rows]; n = len(L[0])
    for q in L: V += q
    for j in range(len(L) - 1):
        for i in range(n): F.append((j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n))
    F.append(tuple((len(L) - 1) * n + i for i in range(n - 1, -1, -1))); add('guard', V, F, TI)
guard()
def tube(name, prof, y, z, m, n=96, ridge=0):
    V, F = [], []
    for x, r in prof:
        for i in range(n): a = 2 * PI * i / n; g = r - (ridge * (.5 - .5 * math.cos(a * 26)) ** 1.6 if ridge and prof[1][0] < x < prof[-2][0] else 0); V.append((x, y + g * math.cos(a), z + g * math.sin(a)))
    for j in range(len(prof) - 1):
        for i in range(n): F.append((j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n))
    F.append(tuple(range(n))); F.append(tuple((len(prof) - 1) * n + i for i in range(n - 1, -1, -1))); return add(name, V, F, m)
CY, CZ = 6.35, -.55
loft('well', [(0, .9), (.02, 1.62), (.1, 1.66)], DARK, 3.5, 9.4, 1.4, 2.2, 21.55, CY)
tube('crown', [(20.25, 3.9), (20.32, 4.2), (20.7, 4.42), (22.7, 4.42), (23.2, 4.3), (23.5, 4.0), (23.56, 3.2)], CY, CZ, CROWN, 720, .55)
def bar(name, x0, x1, y, L, T, z, m, soft):
    V, F = [], []; n = 20; rows = [(x0, 0), (x1 - soft * (1 if x1 > 0 else -1), 0), (x1 - soft * .3 * (1 if x1 > 0 else -1), soft * .35), (x1, soft)]
    for x, d in rows:
        for s in (1, -1):
            for i in range(n + 1): a = PI * i / n + (0 if s > 0 else PI); r = T / 2 - d; V.append((x, y + s * (L - T) / 2 + r * math.sin(a), z + r * math.cos(a)))
    k = 2 * (n + 1)
    for j in range(len(rows) - 1):
        for i in range(k): F.append((j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i))
    F.append(tuple((len(rows) - 1) * k + i for i in range(k))); return add(name, V, F, m)
bar('button', 21.6, 23.15, -7.3, 10.2, 3.0, -.7, TI, .35)
bar('aslot', -19.6, -20.52, -4.0, 14.2, 3.9, -.9, DARK, .05); bar('action', -19.6, -20.80, -4.0, 13.5, 3.3, -.9, ORANGE, .3)
for i in range(7): bar('hole%d' % i, -19.8, -20.60, 11.3 - i * .78, .44, .43, -.5, DARK, .03)

# ── THE STRAP, WOVEN: every stitch is a thing of its own, a small fat grain laid over its neighbours, so the light finds the weave by itself
import numpy as np
def grain(nu=10, nv=6):
    V = [(math.cos(PI * (j / nv - .5)) * math.cos(2 * PI * i / nu), math.cos(PI * (j / nv - .5)) * math.sin(2 * PI * i / nu), math.sin(PI * (j / nv - .5))) for j in range(nv + 1) for i in range(nu)]
    F = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(nv) for i in range(nu)]; return np.array(V), np.array(F)
GV, GF = grain()
def weave(name, L, mats, bend):
    """L: (x, along, lift, half length, half width, half height, turn, tilt, colour) a stitch, in the strap's own flat plane; bend turns that into the world"""
    VV, FF, MI = [], [], []
    for n, (x, s, u, a, b, c, th, ti, k) in enumerate(L):
        P = GV[:, [2, 0, 1]] * (a, b, c); ct, st = math.cos(ti), math.sin(ti); P = np.stack([P[:, 0] * ct - P[:, 2] * st, P[:, 1], P[:, 0] * st + P[:, 2] * ct], 1)
        ct, st = math.cos(th), math.sin(th); q = np.stack([P[:, 0] * ct - P[:, 1] * st + x, P[:, 0] * st + P[:, 1] * ct + s, P[:, 2] + u], 1); VV.append(q); FF.append(GF + n * len(GV)); MI += [k] * len(GF)
    V = bend(np.concatenate(VV)); o = add(name, V.tolist(), np.concatenate(FF).tolist(), mats); o.data.polygons.foreach_set('material_index', MI); return o
def bender(y0, dr, rad, z0):
    """leaves the slot, comes up over a small roll and goes away down round the wrist"""
    def f(P):
        s, u = P[:, 1], P[:, 2]; t = s / rad; q = np.array(P); q[:, 0] *= 1 - .035 * np.clip(np.sin(np.clip(t, 0, 1.5708)), 0, 1) ** 14; q[:, 1] = y0 + dr * ((rad + u) * np.sin(t)); q[:, 2] = z0 + (rad + u) * np.cos(t) - rad; return q
    return f
def sheet(name, w, s0, s1, bend, u, m):
    V, F = [], []; N = 40
    for i in range(N + 1):
        for x in (-w / 2, w / 2): V.append((x, s0 + (s1 - s0) * i / N, u))
    for i in range(N): F.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    add(name, bend(np.array(V)).tolist(), F, m)
def body(w, s0, s1, seed=0, end=False):
    """a knit of slanting stitches in columns that lean one way and then the other, with a corded edge down each side"""
    r = random.Random(seed); L = []; cw = .50; n = int(round((w - 1.5) / cw)); sh = .43; x0 = -(n - 1) * cw / 2; m = int((s1 - s0) / sh)
    for i in range(n):
        d = 1 if i % 2 else -1
        for j in range(m):
            s = s0 + (j + (.5 if i % 4 in (1, 2) else 0)) * sh; hi = .10 * math.sin((i * .5 + j) * PI) + r.uniform(-.03, .03)
            L.append((x0 + i * cw + r.uniform(-.02, .02), s, .12 + hi, .40, .235, .22, PI / 2 + d * .52 + r.uniform(-.07, .07), .16 + r.uniform(-.05, .05), r.choices([0, 1, 2], [5, 3, 3])[0]))
    for sx in (-1, 1):
        for j in range(int((s1 - s0) / .40)):
            for q in range(2): L.append((sx * (w / 2 - .20 - q * .42), s0 + (j + q * .5) * .40, .06 + q * .08, .36, .22, .22, PI / 2 + sx * (.75 if q else -.6), 0, r.choices([0, 1, 2], [4, 2, 4])[0]))
    if end:
        for i in range(int(w / .36)): L.append((-w / 2 + .18 + i * .36, s1, .04, .30, .2, .2, .3, 0, 2))
    return L
def tongue(w, s0, s1, seed=9):
    """the second layer: fine rows of beads with a low rib running across every so often"""
    r = random.Random(seed); L = []; cw, sh = .345, .335; n = int(w / cw); m = int((s1 - s0) / sh); x0 = -(n - 1) * cw / 2
    for j in range(m):
        s = s0 + j * sh; rib = .34 * max(0, math.sin(s * 1.36 + .4)) ** 2
        for i in range(n):
            k = 1 if (i + j) % 2 else r.choices([0, 2], [3, 2])[0]; L.append((x0 + (i + (.5 if j % 2 else 0)) * cw - .08, s, .10 + rib + (.05 if k != 1 else -.02) + r.uniform(-.015, .015), .205, .155, .165, r.uniform(-.1, .1), 0, k))
    return L
WD = 25.4
up = bender(23.3, 1, 12.9, 1.55); sheet('u0', WD - .6, 0, 20, up, -.08, UNDER); weave('upper', body(WD, .1, 20.2, 1), YARN, up)
lo = bender(-23.5, -1, 11.0, 1.45); sheet('l0', WD - .6, 0, 17, lo, -.08, UNDER); weave('lower', body(WD, .1, 17.2, 2), YARN, lo)
tg = bender(-23.1, -1, 13.0, 2.35); sheet('t0', 18.4, 0, 20, tg, -.06, UNDER); weave('tongue', tongue(18.7, .1, 20.2), GOLD, tg)

# light: a great soft box over the top left, a strip down each side, a low one from under. It is seen in the metal and never in the picture
def area(loc, size, e, col=(1, 1, 1), aim=(0, 0, 0)):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size; l.energy = e; l.color = col; o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
K = 1000.
area((-60, 110, 120), (130, 80), 150 * K); area((130, 60, 60), (60, 160), 80 * K); area((-130, -10, 30), (40, 170), 60 * K); area((10, -140, 60), (150, 60), 120 * K, (1, .96, .92)); area((0, 170, 10), (150, 40), 120 * K); area((0, 0, 190), (160, 160), 40 * K)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.035, .033, .032, 1)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.type = 'ORTHO'; cam.ortho_scale = 95.1; co.location = (0, 0, 200); cam.clip_end = 1000
r = sc.render; r.engine = 'CYCLES'; r.resolution_x = PXW; r.resolution_y = round(PXW * 1131 / 1284); r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.filepath = os.path.abspath(OUT)
c = sc.cycles; c.samples = SAMP; c.use_denoising = os.environ.get('DN', '1') == '1'; c.device = 'CPU'; c.max_bounces = 6; c.use_adaptive_sampling = True; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('THREADS', 4))
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
bpy.ops.render.render(write_still=True); print('DONE', OUT, flush=True)
