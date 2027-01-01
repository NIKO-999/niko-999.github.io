"""Five looks for the Mythics: the crystal medals' own language, and more than any of them."""
import ten
from ten import *
from scipy.spatial import ConvexHull
from mathutils import Matrix, Euler
SAY = dict(kb=('5M KG', 'LIFTED ALL TIME'), planet=('10M KG', 'LIFTED ALL TIME'), flame=('52 WEEKS', 'WEEKLY GOAL IN A ROW'), snake=('2 YEARS', 'WEEKLY GOAL IN A ROW'))
G = lin('#ff3d80'); G2 = lin('#ff8a2a'); V2 = lin('#8f4bff')

# ---- shapes, as plain corners and faces
def hull(P):
    P = np.array(P, float); H = ConvexHull(P); c = P[H.vertices].mean(0); F = []
    for s in H.simplices:
        a, b, d = P[s]; n = np.cross(b - a, d - a); F.append(tuple(int(i) for i in (s if np.dot(n, a - c) > 0 else s[::-1])))
    return [tuple(p) for p in P], F
def fib(n, r, sy=1, seed=1, jit=.09):
    g = np.random.default_rng(seed); i = np.arange(n) + .5; y = 1 - 2 * i / n; a = i * math.pi * (3 - math.sqrt(5)); q = np.sqrt(1 - y * y); P = np.stack([q * np.cos(a), y, q * np.sin(a)], 1) + g.normal(0, jit, (n, 3)); P /= np.linalg.norm(P, axis=1)[:, None]; return P * [r, r * sy, r]
def at(M, v): return [(x + v[0], y + v[1], z + v[2]) for x, y, z in M[0]], M[1]
def sc(M, s, c=(0, 0, 0)): return [tuple(c[i] + (p[i] - c[i]) * s for i in range(3)) for p in M[0]], M[1]
def rot(M, e): R = Euler(e).to_matrix(); return [tuple(R @ Vector(p)) for p in M[0]], M[1]
def sweep(path, rad, n=6, closed=False, flat=1, tw=True):
    """a cut tube: every other ring turned half a side, so it is faces and never a pipe"""
    P = [Vector(p) for p in path]; k = len(P); V = []; F = []
    for i, p in enumerate(P):
        t = (P[(i + 1) % k] - P[i - 1]) if closed or 0 < i < k - 1 else (P[1] - P[0] if i == 0 else P[-1] - P[-2]); t.normalize(); u = Vector((0, 0, 1)); u = (u - t * u.dot(t)).normalized(); w = t.cross(u); r = rad[i] if hasattr(rad, '__len__') else rad
        for j in range(n): a = 2 * math.pi * (j + (.5 if tw and i % 2 else 0)) / n; V.append(tuple(p + w * r * math.cos(a) + u * r * flat * math.sin(a)))
    for i in range(k if closed else k - 1):
        b = (i + 1) % k
        for j in range(n):
            A, B, C, D = i * n + j, i * n + (j + 1) % n, b * n + (j + 1) % n, b * n + j
            F += ([(A, B, D), (B, C, D)] if i % 2 == 0 or not tw else [(A, B, C), (A, C, D)])
    if not closed: F += [tuple(range(n))[::-1], tuple(range((k - 1) * n, k * n))]
    return V, F
def flatcut(p, d, n=16, step=.33):
    b4 = set(bpy.data.objects); facets(p, d, mat(), n=n, step=step); new = [o for o in bpy.data.objects if o not in b4]; V = []; F = []
    for o in new: k = len(V); V += [tuple(v.co) for v in o.data.vertices]; F += [tuple(i + k for i in f.vertices) for f in o.data.polygons]; bpy.data.objects.remove(o)
    return V, F
def oct_(r, h=1.35): return [(r, 0, 0), (0, 0, r), (-r, 0, 0), (0, 0, -r), (0, r * h, 0), (0, -r * h, 0)], [(4, 1, 0), (4, 2, 1), (4, 3, 2), (4, 0, 3), (5, 0, 1), (5, 1, 2), (5, 2, 3), (5, 3, 0)]
def horn(a, b, c, r, n=5, k=9):
    a, b, c = map(Vector, (a, b, c)); return sweep([a * (1 - t) ** 2 + b * 2 * t * (1 - t) + c * t * t for t in [i / (k - 1) for i in range(k)]], [r * (1 - i / (k - 1)) ** .8 + .004 for i in range(k)], n)

def thing(name, o=0):
    """body: the crystal. core: the light in it. trim: what the finest looks make precious. gems: small stones."""
    b, c, tr, gm = [], [], [], []
    if name == 'kb':
        P = fib(54, .80, .93, 4); P[:, 1] = np.maximum(P[:, 1], -.60); cy = Y0 + .60; M = at(hull(P), (0, cy, 0)); b.append(M); c.append(at(sc(hull(P), .60), (0, cy - .04, 0)))
        H = [(-.50, .48), (-.54, .78), (-.47, 1.06), (-.24, 1.22), (0, 1.25), (.24, 1.22), (.47, 1.06), (.54, .78), (.50, .48)]; tr.append(at(sweep([(x, y, 0) for x, y in H], [.17, .155, .14, .135, .13, .135, .14, .155, .17], 7), (0, cy, 0)))
        ctr = (0, cy, 0); R = .80
    if name == 'planet':
        cy = Y0 + 1.10; M = hull(fib(64, .70, 1, 7)); b.append(at(M, (0, cy, 0))); c.append(at(sc(M, .62), (0, cy, 0))); k = 44; V = []; F = []
        for i in range(k):
            a = 2 * math.pi * i / k; a2 = a + math.pi / k; V += [(.98 * math.cos(a), .0, .98 * math.sin(a)), (1.14 * math.cos(a2), .05, 1.14 * math.sin(a2)), (1.30 * math.cos(a), 0, 1.30 * math.sin(a)), (1.14 * math.cos(a2), -.05, 1.14 * math.sin(a2))]
        for i in range(k):
            j = (i + 1) % k
            for x in range(4): y = (x + 1) % 4; A, B, C, D = i * 4 + x, i * 4 + y, j * 4 + y, j * 4 + x; F += [(A, B, D), (B, C, D)]
        e = (.34, 0, .30); tr.append(at(rot((V, F), e), (0, cy, 0)))
        for a, r in ((2.35, 1.5), (5.6, 1.48)): p = Euler(e).to_matrix() @ Vector((r * math.cos(a), .02, r * math.sin(a))); gm.append(at(oct_(.085), (p.x, p.y + cy, p.z)))
        ctr = (0, cy, 0); R = .70
    if name == 'flame':
        z = .94; f = AF.translate(flamep(z * .90), 0, .03); b.append(flatcut(f, .30)); c.append(flatcut(AF.translate(flamep(z * .56), 0, .14), .12))
        for d in (-1, 1): q = AF.translate(AF.rotate(flamep(z * .50), -10 * d), d * .60, .0); b.append(at(flatcut(q, .17, step=.22), (0, 0, .22))); c.append(at(flatcut(AF.translate(AF.rotate(flamep(z * .28), -10 * d), d * .60, .07), .05, step=.2), (0, 0, .22)))
        cy = Y0 + 1.06; RR = 1.20
        for i in range(52): a = math.pi / 2 - 2 * math.pi * i / 52; gm.append(at(rot(oct_(.052, 1.5), (0, 0, a - math.pi / 2)), (RR * math.cos(a), cy + .10 + RR * math.sin(a) * .98, -.18)))
        tr.append(at(sweep([(RR * .925 * math.cos(2 * math.pi * i / 90), RR * .907 * math.sin(2 * math.pi * i / 90), 0) for i in range(90)], .020, 6, True, tw=False), (0, cy + .10, -.18)))
        ctr = (0, Y0 + .8, 0); R = .8
    if name == 'snake':
        cy = Y0 + 1.03; RR = .82; k = 46 if o != 3 else 27; A0 = math.radians(70); span = math.radians(338); path = []; rad = []
        for i in range(k): t = i / (k - 1); a = A0 + span * t; path.append((RR * math.cos(a), RR * math.sin(a), 0)); rad.append(.205 * min(1, .10 + t * 2.3) * (1 - .16 * max(0, t - .8) / .2))
        # the tail is at t=0, the head at t=1, biting it
        path = path[::1]; b.append(at(sweep(path, rad, 7 if o != 3 else 6), (0, cy, 0))); c.append(at(sweep(path[3 if o != 3 else 2:], [r * .50 for r in rad[3 if o != 3 else 2:]], 6), (0, cy, 0)))
        for i in range(5 if o != 3 else 3, k - 2, 1): t = i / (k - 1); a = A0 + span * t; r = rad[i]; h = .10 + .10 * min(1, t * 1.6); u = Vector((math.cos(a), math.sin(a), 0)); w = Vector((-math.sin(a), math.cos(a), 0)); q = u * (RR + r * .86); tr.append(at(horn(q - w * .0, q + u * h * .6, q + u * h - w * h * .55, .042, 4, 4), (0, cy, 0)))
        a = A0 + span; hd = rnd(Polygon([(-.34, .17), (-.10, .25), (.06, .30), (.20, .20), (.46, .15), (.58, .05), (.55, -.01), (.30, .015), (.07, -.03), (.28, -.12), (.44, -.145), (.45, -.19), (.24, -.25), (-.04, -.23), (-.34, -.17)]), .012)
        an = a + math.pi / 2; p0 = (RR * math.cos(a), RR * math.sin(a) + cy, 0); hm = lambda M: at(rot(M, (0, 0, an)), p0); b.append(hm(flatcut(hd, .17, step=.15))); c.append(hm(flatcut(hd.buffer(-.075), .05, step=.15)))
        for d in (-1, 1): tr.append(hm(horn((.00, .20, d * .11), (-.18, .40, d * .18), (-.52, .36, d * .26), .065, 5))); tr.append(hm(horn((-.16, .14, d * .15), (-.30, .2, d * .25), (-.46, .10, d * .30), .045, 5, 6)))
        gm.append(hm(at(oct_(.045, 1), (.16, .125, .185)))); ctr = (0, cy, 0); R = .82
    return dict(body=b, core=c, trim=tr, gems=gm, c=ctr, R=R)

# ---- materials
def put(M, m, bev=.008, seg=2):
    o = mesh(M[0], M[1], m); bpy.context.view_layer.objects.active = o; bm = __import__('bmesh').new(); bm.from_mesh(o.data); __import__('bmesh').ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = .12
    return o
def nd(N, t, **k):
    n = N.new(t)
    for a, v in k.items(): setattr(n, a, v)
    return n
def smoke(stops, lo, hi, s, sm=.90, scale=1.7, seed=0, sx=0.):
    """light that stands up from the foot, its colour changing as it climbs, with smoke curling in it"""
    m = mat((0, 0, 0), 0, .5); n = m.node_tree; N = n.nodes; L = n.links; b = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0]); nz = N.new('ShaderNodeTexNoise'); nz.noise_dimensions = '4D'; nz.inputs['W'].default_value = seed; nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 5; nz.inputs['Distortion'].default_value = 1.7; L.new(tc.outputs['Object'], nz.inputs['Vector'])
    ma = lambda op, a, v, c=None: (lambda q: ([L.new(x, q.inputs[i]) if hasattr(x, 'links') else setattr(q.inputs[i], 'default_value', x) for i, x in enumerate((a, v, c)) if x is not None], q.outputs[0])[1])(nd(N, 'ShaderNodeMath', operation=op))
    h = ma('DIVIDE', ma('SUBTRACT', ma('MULTIPLY_ADD', sp.outputs[0], sx, sp.outputs[1]), lo), hi - lo); wob = ma('MULTIPLY_ADD', nz.outputs[0], .5, -.25); x = ma('ADD', h, wob); cr = N.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements
    e[0].position, e[0].color = stops[0][0], (*stops[0][1], 1); e[1].position, e[1].color = stops[-1][0], (*stops[-1][1], 1)
    for q, c in stops[1:-1]: y = e.new(q); y.color = (*c, 1)
    L.new(x, cr.inputs[0]); L.new(cr.outputs[0], b.inputs['Emission Color']); sh = nd(N, 'ShaderNodeMapRange'); sh.inputs[1].default_value = .40; sh.inputs[2].default_value = .68; sh.inputs[3].default_value = 1 - sm; sh.inputs[4].default_value = 1.25; L.new(nz.outputs[0], sh.inputs[0]); fa = nd(N, 'ShaderNodeMapRange'); fa.inputs[1].default_value = 0; fa.inputs[2].default_value = 1; fa.inputs[3].default_value = 1; fa.inputs[4].default_value = .45; L.new(h, fa.inputs[0]); L.new(ma('MULTIPLY', ma('MULTIPLY', sh.outputs[0], fa.outputs[0]), s), b.inputs['Emission Strength']); return m
def glassy(c, ior=1.38, coat=.4, film=None, rough=0):
    m = mat(c, 0, rough, coat, trans=1, ior=ior)
    if film:
        n = m.node_tree; N = n.nodes; b = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.1; n.links.new(tc.outputs['Object'], nz.inputs['Vector']); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .3; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = film[0]; mr.inputs[4].default_value = film[1]; n.links.new(nz.outputs[0], mr.inputs[0]); n.links.new(mr.outputs[0], b.inputs['Thin Film Thickness']); b.inputs['Thin Film IOR'].default_value = film[2]
    return m
def room(s=1):
    """what polished metal sees: a dark room with a few soft windows in it. Only reflections see it."""
    w = bpy.context.scene.world; n = w.node_tree; N = n.nodes; L = n.links; bg = N['Background']; lp = N.new('ShaderNodeLightPath'); tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0]); wv = N.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = .62; wv.inputs['Distortion'].default_value = 2.2; wv.bands_direction = 'DIAGONAL'; L.new(tc.outputs['Generated'], wv.inputs['Vector']); cr = N.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = .66; e[0].color = (.012, .010, .014, 1); e[1].position = .97; e[1].color = (1.0 * s, .9 * s, .82 * s, 1); L.new(wv.outputs[0], cr.inputs[0]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(lp.outputs['Is Glossy Ray'], mx.inputs[0]); mx.inputs[6].default_value = (.02, .022, .028, 1); L.new(cr.outputs[0], mx.inputs[7]); L.new(mx.outputs[2], bg.inputs[0])
GOLD = lambda r=.17: mat(lin('#f09a34'), 1, r)
def say(a, b, R, y, col, size=.155):
    m1 = light((1, 1, 1), 1.25); m2 = light(col, 1.25); w = []
    for t in (a, '·', b): o = text(t, size, .004, .002, m1, (0, 0, 0), 'Inter-Bold.otf', 1.12); w.append(o['w']); bpy.data.objects.remove(o)
    gap = .075; tot = sum(w) + 2 * gap; turn = .23; x = -tot / 2
    for t, ww, m in zip((a, '·', b), w, (m1, m2, m2)): words(t, size, m, R, y, turn + (x + ww / 2) / R) if t != '·' else words('·', size * 1.2, m, R, y, turn + (x + ww / 2) / R); x += ww + gap
def stand(R, col, rim, h=.46, top=True):
    cyl(R, h, -1.14, mat(BLK, 0, .10, 1), .07, R * .955); cyl(R + .012, .035, -1.34, rim, .014)
    if top: cyl(R * .94, .03, -.9, rim, .012); cyl(R + .012, .03, -.97, rim, .012)
    a = [(.5 * math.pi + .23 * -1 + (i / 60 - .5) * 1.75) for i in range(61)]; tube([((R * 0.992 + .012) * math.cos(q), -1.255, (R * .992 + .012) * math.sin(q)) for q in a], .0055, light(col, 1.5))
def cradle(s, T, g, hot, name):
    """a planet has to stand on something: a few short crystals hold it"""
    if name == 'planet':
        for i in range(6): a = math.pi / 3 * i + .4; quartz(s, .34 + .06 * (i % 2), .085, .30 * math.cos(a), .26 * math.sin(a), -math.cos(a) * .42, math.sin(a) * .42, 1)

def one(o, name, res, spp, path):
    reset(res, spp); I = bpy.context.scene.render.image_settings; I.file_format = 'OPEN_EXR'; I.color_mode = 'RGBA'; I.color_depth = '32'; cy = bpy.context.scene.cycles; cy.max_bounces = 14; cy.transmission_bounces = 14; cy.transparent_max_bounces = 40
    cam((1.5, 1.0, 6.4), (0, -.10 if o != 5 else .06, 0), 62 if o != 5 else 58); T = thing(name, o); rng = np.random.default_rng(4); rr = random.Random(5); s = Set('m', G); ctr = Vector(T['c']); lo = Y0; hi = Y0 + 1.95; R = 1.16; WH = (1, 1, 1); hot = mixc(G, WH, .72); body, core, trim, gems = T['body'], T['core'], T['trim'], T['gems']; say_c = mixc(G, WH, .38)
    fire = [(-0.0, mixc(G, WH, .55)), (.16, G), (.50, mixc(G, (0, 0, 0), .25)), (.72, mixc(G, G2, .6)), (1, G2)]
    if o == 0:   # a Mythic drawn just as the crystals are now
        studio(G, .95, 1.1); g = glassy(mixc(G, WH, .10), 1.45, .7)
        for M in body + trim + gems: put(M, g)
        for M in core: put(M, smoke(fire, lo, hi, 1.45), .02)
        cradle(s, T, G, hot, name); stand(R, G, s.edge())
    if o == 1:   # crystal set in gold
        studio(G, 1.05, .9); room(1.7); g = glassy(mixc(G, WH, .08), 1.48, .8); au = GOLD(); aus = GOLD(.3); dia = glassy((1, 1, 1), 1.8, 1)
        for M in body: put(M, g)
        for M in core: put(M, smoke(fire, lo, hi, 1.7), .02)
        for M in trim: put(M, au, .012, 3)
        for M in gems: put(M, au if name == 'flame' else dia)
        if name == 'snake': put(gems[0], light(hot, 2))
        if name == 'planet':   # stones set round its ring
            e = Euler((.34, 0, .30)).to_matrix()
            for i in range(28): a = 2 * math.pi * i / 28; p = e @ Vector((1.14 * math.cos(a), .055, 1.14 * math.sin(a))); M = at(rot(oct_(.05, .8), (.34, a, .30)), (p.x, p.y + T['c'][1], p.z)); put(M, light(mixc(G, WH, .55), .9) if i % 2 else dia, .003)
        n = 6 if name != 'snake' else 4   # claws, as on a ring
        for i in range(n):
            a = 2 * math.pi * i / n + .52; u = Vector((math.cos(a), 0, math.sin(a)))
            if name == 'kb': P = [u * .62 + Vector((0, Y0, 0)), u * .88 + Vector((0, Y0 + .04, 0)), u * .93 + Vector((0, Y0 + .30, 0)), u * .835 + Vector((0, Y0 + .56, 0))]
            elif name == 'planet': P = [u * .34 + Vector((0, Y0, 0)), u * .22 + Vector((0, Y0 + .2, 0)), u * .48 + Vector((0, Y0 + .46, 0)), u * .67 + Vector((0, Y0 + .80, 0))]
            elif name == 'flame': P = [u * .78 * Vector((1, 0, .62)).x + Vector((0, Y0, 0)), u * .86 + Vector((0, Y0 + .12, 0)), u * .80 + Vector((0, Y0 + .25, 0)), u * .66 + Vector((0, Y0 + .32, 0))]
            else: P = [u * .34 + Vector((0, Y0, 0)), u * .36 + Vector((0, Y0 + .07, 0)), u * .30 + Vector((0, Y0 + .15, 0)), u * .24 + Vector((0, Y0 + .2, 0))]
            Q = [P[0] * (1 - t) ** 3 + P[1] * 3 * t * (1 - t) ** 2 + P[2] * 3 * t * t * (1 - t) + P[3] * t ** 3 for t in [j / 14 for j in range(15)]]; [setattr(f, 'use_smooth', True) for f in put(sweep([tuple(q) for q in Q], [.060 * (1 - (j / 14) ** 2.2) + .006 for j in range(15)], 16, tw=False), au, 0).data.polygons]; ball(.07, tuple(Q[0] + Vector((0, .03, 0))), au)
        stand(R, G, au); cyl(R + .03, .05, -1.35, au, .02)
        for i in range(64): a = 2 * math.pi * i / 64; ball(.026, ((R * .965) * math.cos(a), -.935, (R * .965) * math.sin(a)), au)
        for i in range(20): a = 2 * math.pi * i / 20; M = at(rot(oct_(.045, .8), (0, a, 0)), (R * .80 * math.cos(a), Y0 + .02, R * .80 * math.sin(a))); put(M, light(mixc(G, WH, .5), 1.0), .002)
    if o == 2:   # a clear diamond with every colour in it
        studio(mixc(G, WH, .5), 1.0, .6); room(1.2); g = glassy((.97, .97, 1), 1.52, .7, (300, 620, 1.9)); H = [lin(h) for h in ('#ffffff', '#ff2f8e', '#ff6a1c', '#ffc61a', '#12e08a', '#1f9bff', '#7436ff')]; st = [(.02, H[1]), (.20, H[2]), (.36, H[3]), (.52, H[4]), (.70, H[5]), (.92, H[6])]; cm = smoke(st, lo, hi, 1.9, .72, 1.3, 2, .42)
        for M in body + trim + gems: put(M, g, .010, 3)
        for M in core: put(sc(M, 1.0), cm, .02)
        if name in ('kb',): put(sweep([tuple(p) for p in [(x, y + T['c'][1], 0) for x, y in [(-.52, .55), (-.53, .78), (-.46, 1.05), (-.24, 1.2), (0, 1.23), (.24, 1.2), (.46, 1.05), (.53, .78), (.52, .55)]]], .05, 6), cm)
        cradle(s, T, G, hot, name) if name != 'planet' else [put(at(rot(hull([(x * .085, y, z * .085) for x, z in [(math.cos(q), math.sin(q)) for q in np.arange(6) * math.pi / 3] for y in (0, .26)] + [(0, .36, 0)]), (-math.sin(a) * -.42, 0, -math.cos(a) * -.0 + math.cos(a) * -.42 * -1 * -1)), (.28 * math.cos(a), Y0, .26 * math.sin(a))), g) for a in np.arange(6) * math.pi / 3 + .4]
        rim = mat((.9, .9, .95), 1, .1); n = rim.node_tree; N = n.nodes; b = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); n.links.new(tc.outputs['Object'], sp.inputs[0]); cr = N.new('ShaderNodeValToRGB'); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1.2; mr.inputs[2].default_value = 1.2; n.links.new(sp.outputs[0], mr.inputs[0]); n.links.new(mr.outputs[0], cr.inputs[0]); e = cr.color_ramp.elements; e[0].color = (*H[1], 1); e[1].color = (*H[6], 1)
        for q, c in ((.2, H[2]), (.38, H[3]), (.58, H[4]), (.78, H[5])): x = e.new(q); x.color = (*c, 1)
        n.links.new(cr.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .55; n.links.new(cr.outputs[0], b.inputs['Base Color']); stand(R, WH, rim); say_c = (.86, .84, 1)
        for i, a in enumerate(np.linspace(0, 2 * math.pi, 7)[:-1]): soft_light((.45 * math.cos(a), Y0 + .018, .45 * math.sin(a)), .6, H[1 + i % 6], .42)
    if o == 3:   # black armour over fire
        studio(G, 1.1, 1.0); pl = mat((.010, .009, .012), 0, .10, 1); hotm = smoke([(0, mixc(G2, WH, .72)), (.3, G2), (.62, G), (1, mixc(G, V2, .35))], lo, hi, 3.4, .45, 1.3)
        for M in body + [m for m in trim if name in ('kb', 'planet')]:
            C = np.array(M[0]); big = len(M[1]) > 30 and M in body
            put(sc(M, .93 if name != 'snake' else 1, T['c']) if name in ('kb', 'planet') and M in body else shrink(M, .05 if name == 'flame' else .03), hotm, 0)
            for f in M[1]:   # each face is its own plate, with light between them
                P = C[list(f)]; c0 = P.mean(0); nn = np.cross(P[1] - P[0], P[2] - P[0]); l = np.linalg.norm(nn)
                if l < 1e-5: continue
                nn = nn / l; per = sum(np.linalg.norm(P[i] - P[i - 1]) for i in range(len(P))); inr = l / per if len(P) == 3 else .1; k = max(.35, 1 - (.019 if inr > .075 else .0095) / max(inr, .01)); Q = c0 + (P - c0) * k; t = .075 if name != 'snake' else .05; V = [tuple(q + nn * .012) for q in Q] + [tuple(c0 + (q - c0) * .9 - nn * t) for q in Q]; n_ = len(f); o_ = put((V, [tuple(range(n_)), tuple(range(n_, 2 * n_))[::-1]] + [(i, n_ + i, n_ + (i + 1) % n_, (i + 1) % n_) for i in range(n_)]), pl, .010, 3)
        if name in ('flame', 'snake'):
            for M in trim: put(M, pl, .004)
        for M in gems:
            c0 = np.array(M[0]).mean(0)
            if name == 'snake': put(M, light(WH, 3), .004)
            else: put(M, glassy(mixc(G2, WH, .3), 1.45, .7), .003); put(sc(M, .55, c0), light(mixc(G2, WH, .35), 2.2), 0)
        if name == 'planet':
            for i in range(6): a = math.pi / 3 * i + .4; u = Vector((math.cos(a), 0, math.sin(a))); put(horn(u * .40 + Vector((0, Y0, 0)), u * .34 + Vector((0, Y0 + .3, 0)), u * .56 + Vector((0, Y0 + .62, 0)), .07, 5), pl, .004)
        rim = light(mixc(G, G2, .35), 1.5); cyl(R, .46, -1.14, mat(BLK, 0, .10, 1), .07, R * .955); cyl(R + .008, .018, -1.34, rim, .008); cyl(R + .004, .016, -.97, rim, .007); soft_light((0, Y0 + .018, 0), 1.08, mixc(G, G2, .5), 2.2)
        for i in range(9):   # the stand is split by it too
            a = 2 * math.pi * i / 9 + .3; P = [(r * math.cos(a + .18 * math.sin(r * 7 + i)), Y0 + .022, r * math.sin(a + .18 * math.sin(r * 7 + i))) for r in np.linspace(.45, 1.07, 12)]; tube(P, .008, light(mixc(G2, WH, .3), 2))
        D = []
        while len(D) < 230:
            y = rr.expovariate(1.5); x, z = rr.gauss(0, .5 + .08 * y), rr.gauss(0, .45)
            if y < 2.3 and abs(x) < 1.25: D.append((x, Y0 + y, z))
        grains(D, .0055, light(mixc(G2, WH, .3), 3)); grains(D[::9], .0095, light(mixc(G2, WH, .5), 3)); say_c = mixc(G2, WH, .25)
    if o == 4:   # a galaxy of sand in clear glass
        studio(V2, 1.0, 1.1); g = glassy((1, .97, 1), 1.05, 1); cols = [lin('#fff2f6'), lin('#ff7ab4'), lin('#ff3d80'), lin('#b04bff'), lin('#5a6bff')]; B = [[] for _ in cols]; big = [[] for _ in cols]
        from mathutils.bvhtree import BVHTree
        for M in body + [m for m in trim if name in ('kb', 'planet')]: put(M, g, .010, 3)
        tree = [BVHTree.FromPolygons([Vector(v) for v in M[0]], [f for f in M[1]]) for M in body]
        def inside(p):
            for t in tree:
                q = t.ray_cast(p, Vector((.13, .97, .21)).normalized()); k = 0; st = p
                while q[0] is not None and k < 9: k += 1; q = t.ray_cast(q[0] + Vector((.13, .97, .21)).normalized() * 1e-4, Vector((.13, .97, .21)).normalized())
                if k % 2: return True
            return False
        tilt = Euler((1.02, 0, .38)).to_matrix(); N = 26000 if name != 'snake' else 30000; n = 0; mid = Vector(T['c']) if name != 'flame' else Vector((0, Y0 + .72, 0)); S = 1.0 if name != 'flame' else .95
        for _ in range(N):
            if name == 'snake':   # along the whole body, a river of stars
                t = rr.random(); a = math.radians(70 + 338 * t); s_ = .035 + .045 * (.5 + .5 * math.sin(a * 7)) + .03 * rr.random(); tw = a * 9 + rr.randrange(2) * math.pi; q = .045 * math.sin(tw); w = rr.gauss(0, s_); v = rr.gauss(0, s_); p = Vector(((.82 + w + q) * math.cos(a), T['c'][1] + (.82 + w + q) * math.sin(a), v + .045 * math.cos(tw))); f = math.hypot(w, v) / .07; i = min(4, int(f * 1.5 + 2.2 * (.5 + .5 * math.sin(a * 3 + 1)) * (.5 + rr.random())))
            else:
                r = min(1.05, rr.expovariate(2.9)); arm = rr.randrange(2) * math.pi; a = arm + 2.5 * math.log(r * 6 + .35) + rr.gauss(0, .20 + .10 * (r < .2) * 5); h = rr.gauss(0, .035 + .13 * math.exp(-r * 7)); p = mid + tilt @ Vector((r * S * math.cos(a), h, r * S * math.sin(a))); i = min(4, int(max(0, r * 6.4 + rr.gauss(0, .5))))
            if inside(p): B[i].append(tuple(p)); n += 1
        for i, c in enumerate(cols): grains(B[i], .0062, light(c, (1.5, 1.3, 1.25, 1.2, 1.3)[i]))
        if name in ('kb', 'planet'):   # its handle, or its ring, has the same stars in it
            X = [[] for _ in cols]
            for _ in range(7000):
                if name == 'kb': a = math.pi * rr.random(); H_ = [(-.50, .48), (-.54, .78), (-.47, 1.06), (-.24, 1.22), (0, 1.25), (.24, 1.22), (.47, 1.06), (.54, .78), (.50, .48)]; u = rr.random() * 7.999; j = int(u); f = u - j; q = .10 * rr.random() ** .7; b_ = 6.283 * rr.random(); x, y = [H_[j][c] * (1 - f) + H_[j + 1][c] * f for c in (0, 1)]; p = (x + q * math.cos(b_), T['c'][1] + y + q * math.sin(b_) * .6, q * math.sin(b_ * 1.7)); i = min(4, int(1 + 3.4 * abs(math.sin(u * 1.1)) + rr.gauss(0, .5)))
                else: a = 6.283 * rr.random(); q = 1.14 + rr.gauss(0, .055); p = Euler((.34, 0, .30)).to_matrix() @ Vector((q * math.cos(a), rr.gauss(0, .012), q * math.sin(a))) + mid; i = min(4, max(0, int(2.4 + 1.8 * math.sin(a * 2) + rr.gauss(0, .5))))
                X[max(0, i)].append(tuple(p))
            for i, c in enumerate(cols): grains(X[i], .0060, light(c, (1.4, 1.2, 1.2, 1.2, 1.3)[i]))
        D = []
        bb = np.array([v for M in body for v in M[0]]); a_, b_ = bb.min(0), bb.max(0)
        for _ in range(900):
            p = Vector([rr.uniform(a_[i], b_[i]) for i in range(3)])
            if inside(p): D.append(tuple(p))
        grains(D, .0065, light((1, .95, 1), 1.1)); grains(D[::16], .013, light(WH, 2.4))
        if name != 'snake':   # its heart
            ball(.085, tuple(mid), light(mixc(G, WH, .8), 2.6)); c_ = soft_light((0, 0, 0), .62, mixc(G, V2, .3), .9); c_.rotation_euler = (1.02, 0, .38); c_.location = mid
        for M in (trim if name in ('flame', 'snake') else []): put(M, glassy(mixc(G, WH, .5), 1.3, .5), .003)
        for M in gems:
            c0 = np.array(M[0]).mean(0); cc = cols[rr.randrange(5)]
            if name == 'snake': put(M, light(WH, 3), .003)
            else: put(M, glassy(mixc(cc, WH, .3), 1.45, .7), .003); put(sc(M, .55, c0), light(mixc(cc, WH, .15), 2.2), 0)
        cradle(s, T, G, hot, name); stand(R, mixc(G, V2, .3), s.edge()); D = []
        while len(D) < 260: a = rr.random() * 6.283; r = .35 + .75 * rr.random() ** .6; D.append((r * math.cos(a), Y0 + .03 + .02 * rr.random(), r * math.sin(a)))
        grains(D, .007, light(mixc(G, WH, .45), 1.0)); soft_light((0, Y0 + .018, 0), 1.0, mixc(G, V2, .45), .9); say_c = lin('#ffb3d3')
    if o == 5:   # risen: the stand broke under it and it floats
        studio(G, 1.0, 1.2); g = glassy(mixc(G, WH, .10), 1.45, .7); dy = .34; L_ = lambda M: at(M, (0, dy, 0))
        for M in body + trim + gems: put(L_(M), g)
        cm = smoke([(a, c) for a, c in fire], lo + dy, hi + dy, 1.9)
        for M in core: put(L_(M), cm, .02)
        if name == 'snake': put(L_(gems[0]), light(WH, 2.5))
        bl = mat(BLK, 0, .10, 1); bm_ = __import__('bmesh')   # the stand, its top broken into pieces that rise
        cyl(R, .46, -1.14, bl, .07, R * .955); cyl(R + .012, .035, -1.34, s.edge(), .014); cyl(R + .012, .03, -.97, s.edge(), .012)
        soft_light((0, Y0 + .02, 0), 1.05, G, 2.0)
        for i in range(9): a = 2 * math.pi * i / 9 + .3; tube([(r_ * math.cos(a + .2 * math.sin(r_ * 7 + i)), Y0 + .022, r_ * math.sin(a + .2 * math.sin(r_ * 7 + i))) for r_ in np.linspace(.12, 1.08, 14)], .0075, light(hot, 2.2))
        for i in range(17):   # the black top of it, broken up and thrown outwards round the edge
            a = 2 * math.pi * (i + .4 * rr.random()) / 17; r_ = rr.uniform(.86, 1.02); fr = math.sin(a); h = rr.uniform(.34, .60) * (1 if fr < .1 else .5); u = Vector((math.cos(a), 0, fr)); M = hull([(x * .115 * (1 - .35 * (y > 0)), y, z * .10) for x, z in ((1, 0), (.3, .95), (-.8, .6), (-.8, -.6), (.3, -.95)) for y in (-.05, h * .7)] + [(.02, h, .01)]); M = at(rot(M, (fr * .62, 0, -math.cos(a) * .62)), (r_ * u.x, Y0 + .02, r_ * u.z)); put(M, bl if i % 3 else g, .007, 3)
            if i % 3 == 0: put(at(sc((M[0], M[1]), .55, np.array(M[0]).mean(0)), (0, 0, 0)), light(mixc(G, WH, .35), 1.6), 0)
        for i in range(16):   # and the smallest of them still going up
            a = 2 * math.pi * (i + .5 * rr.random()) / 16; r_ = rr.uniform(.95, 1.28); x, zq = r_ * math.cos(a), r_ * .8 * math.sin(a); h = rr.uniform(.035, .075); y = Y0 + .35 + rr.random() * 1.5
            if zq > .2 and abs(x) < .8: continue
            put(at(hull(rr2(rng, h)), (x, y, zq)), g if i % 2 else bl, .003)
            if i % 2: put(at(sc(hull(rr2(rng, h)), .5), (x, y, zq)), light(mixc(G, WH, .4), 1.6), 0)
        for i in range(7): soft_light((0, Y0 + .06 + .075 * i, 0), .60 - .045 * i, mixc(G, WH, .2), .30)   # the light it stands on
        D = []
        while len(D) < 2600: y = .02 + rr.expovariate(dict(kb=5, planet=2.6, flame=5, snake=5.5)[name]); r_ = (.50 - .16 * min(1, y * 1.6)) * rr.random() ** .45 + rr.gauss(0, .015 + .05 * y); a = 6.283 * rr.random(); D.append((r_ * math.cos(a), Y0 + y, r_ * math.sin(a)))
        grains(D, .0052, light(mixc(G, WH, .35), 1.5)); grains(D[::40], .010, light(WH, 2))
    if o != 3 and o != 4: pass
    say(*SAY[name], R, -1.135, say_c); go(path)
def rr2(rng, h): P = rng.normal(0, 1, (9, 3)); P /= np.linalg.norm(P, axis=1)[:, None]; return P * [h * .8, h * 1.5, h * .6]
def shrink(M, d):
    """every corner drawn in along its own normal"""
    V = np.array(M[0]); N = np.zeros_like(V)
    for f in M[1]:
        n = np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]])
        for i in f: N[i] += n
    l = np.linalg.norm(N, axis=1)[:, None]; return [tuple(v) for v in V - N / np.maximum(l, 1e-9) * d], M[1]
if __name__ == '__main__':
    import time
    out, res, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); os.makedirs(out, exist_ok=True)
    for j in sys.argv[4:]:
        o, n = j.split(':'); a = time.time()
        try: one(int(o), n, res, spp, f'{out}/{o}-{n}.exr'); print('DONE', j, round(time.time() - a, 1), flush=True)
        except Exception: import traceback; traceback.print_exc(); print('Error', j, flush=True)
