"""Ten looks for the crystal medals, each on the same six things, one a rarity."""
from cry import *
import numpy as np
from scipy.spatial import Delaunay
SET = dict(c=('peak', '10 done'), u=('bolt', '50 reps'), r=('weight', '100k kg'), e=('flame', '30 days'), l=('crown', '52 weeks'), m=('star', '50 PRs'))
Z = dict(c=.80, u=.84, r=.88, e=.93, l=.95, m=.98)
W = (1, 1, 1)

def P(name, z):
    if name == 'flame': return flamep(z * .98)
    if name == 'star': return lift(rnd(star(5, 1.02 * z, .5 * z), .05))
    if name == 'bolt': return up(rnd(Polygon([(.42, 1.95), (-.92, .78), (-.16, .78), (-.46, 0), (.92, 1.2), (.17, 1.2)]), .05), z * 1.04)
    if name == 'peak': return up(rnd(unary_union([Polygon([(-1.0, 0), (-.12, 1.75), (.2, 1.28), (.42, 1.5), (1.05, 0)]), Polygon([(-1.15, 0), (-.68, .82), (-.24, 0)])]), .05), z)
    if name == 'crown': return up(rnd(Polygon([(-.8, 0), (.8, 0), (1.02, 1.18), (.5, .66), (0, 1.5), (-.5, .66), (-1.02, 1.18)]), .05), z)
    if name == 'weight':
        b = rnd(Polygon([(-.86, 0), (.86, 0), (.62, 1.12), (-.62, 1.12)]), .12); h = Point(0, 1.32).buffer(.42, 48).difference(Point(0, 1.32).buffer(.21, 48)); return up(unary_union([b, h]), z)
def inner(name, z, p):
    if name == 'flame': return AF.translate(flamep(z * .64), 0, .12 * z)
    return p.buffer(-.14)
def ext(p, d, b, m, z=0, res=5):
    for q in polys(p):
        if q.area > .01: shape(ring(q.exterior), d, b, m, z, [ring(h) for h in q.interiors], res)
def outline(p, r, m, z):
    for q in polys(p):
        for c in (q.exterior, *q.interiors):
            L = c.length; n = max(40, int(L / .025)); tube([(*c.interpolate(L * i / n).coords[0], z) for i in range(n)], r, m, True)
def rise(m, g, hot, p, k, s, top=None, seed=1, noise=.2, gam=1.6):
    lo, hi = p.bounds[1], p.bounds[3]; return ramp_emit(m, g, hot, lo=lo - .02, hi=lo + (hi - lo) * (top or (.75 + .4 * k)), s=s, noise=noise, scale=1.3, seed=seed, gam=gam)
def pts_in(p, n, rng, bias=0):
    x0, y0, x1, y1 = p.bounds; out = []
    from shapely import contains_xy
    while len(out) < n:
        x = rng.uniform(x0, x1, 4 * n); y = rng.uniform(y0, y1, 4 * n); ok = contains_xy(p, x, y)
        if bias: ok &= rng.random(4 * n) < (1 - (y - y0) / (y1 - y0)) ** bias
        out += list(zip(x[ok], y[ok]))
    return out[:n]
def facets(p, d, m, seed=2, n=16, step=.33):
    """cut as a gem is: flat faces from the edge up to a crown, front and back"""
    rng = np.random.default_rng(seed)
    for q in polys(p):
        q = q.simplify(.022); pts = []; hs = []
        def add(c, h, st):
            L = c.length; cc = list(c.coords)[:-1]
            if h == 0:   # the corners themselves, and points between on the long runs
                for a, b in zip(cc, cc[1:] + cc[:1]):
                    l = math.dist(a, b); k = max(1, round(l / st))
                    for i in range(k): pts.append((a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k)); hs.append(0)
            else:
                k = max(3, round(L / st))
                for i in range(k): pts.append(c.interpolate(L * (i + .5) / k).coords[0]); hs.append(h)
        for c in (q.exterior, *q.interiors): add(c, 0, step)
        for off, h, st in (((.05, .4, step), (.14, .8, step), (.30, 1, step)) if n == 17 else ((.13, .66, step), (.29, 1, step * 1.05))):
            i = q.buffer(-off)
            for r in polys(i):
                if not r.is_empty: add(r.exterior, h, st)
        A = np.array(pts); T = Delaunay(A).simplices; T = [t for t in T if abs((A[t[1]][0] - A[t[0]][0]) * (A[t[2]][1] - A[t[0]][1]) - (A[t[1]][1] - A[t[0]][1]) * (A[t[2]][0] - A[t[0]][0])) > 1e-5 and q.buffer(.004).contains(Point(A[t].mean(0)))]
        H = np.array(hs); N = len(A); e = .05
        V = [(x, y, e + d * h) for (x, y), h in zip(A, H)] + [(x, y, -e - d * h) for (x, y), h in zip(A, H)]
        F = []; edges = {}
        for t in T:
            a, b, c = map(int, t); u, v, w = A[a], A[b], A[c]
            if (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]) < 0: b, c = c, b
            F += [(a, b, c), (c + N, b + N, a + N)]
            for e1 in ((a, b), (b, c), (c, a)): edges[e1] = 1
        F += [(b, a, a + N, b + N) for (a, b) in edges if (b, a) not in edges]
        o = mesh(V, F, m); bv = o.modifiers.new('b', 'BEVEL'); bv.width = .006; bv.segments = 2; bv.limit_method = 'ANGLE'; bv.angle_limit = .15

def soft_light(at, r, col, s):
    """a pool of light with no edge, facing up"""
    m = mat((0, 0, 0), 0, 1); n = m.node_tree; N = n.nodes; L = n.links; tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / r, 1 / r, 1 / r); g = N.new('ShaderNodeTexGradient'); g.gradient_type = 'SPHERICAL'
    L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], g.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'POWER'; L.new(g.outputs[0], mu.inputs[0]); mu.inputs[1].default_value = 1.7; mv = N.new('ShaderNodeMath'); mv.operation = 'MULTIPLY'; L.new(mu.outputs[0], mv.inputs[0]); mv.inputs[1].default_value = s
    e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); L.new(mv.outputs[0], e.inputs[1]); t = N.new('ShaderNodeBsdfTransparent'); a = N.new('ShaderNodeAddShader'); L.new(t.outputs[0], a.inputs[0]); L.new(e.outputs[0], a.inputs[1]); L.new(a.outputs[0], N['Material Output'].inputs[0])
    V = [(0, 0, 0)] + [(r * math.cos(2 * math.pi * i / 64), 0, r * math.sin(2 * math.pi * i / 64)) for i in range(64)]; o = mesh(V, [(0, i + 1, (i + 1) % 64 + 1) for i in range(64)], m); o.location = at; return o

def words(txt, size, m, R, y, turn=.2):
    o = text(txt, size, .006, .003, m, (0, 0, 0), 'Inter-Bold.otf', 1.02); bpy.context.view_layer.update(); off = o.location.copy()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); q = bpy.data.objects.new('w', me); bpy.context.collection.objects.link(q)
    for v in me.vertices:
        x, yy, zz = v.co.x + off.x, v.co.y + off.y, v.co.z + off.z; a = x / R + turn; rr = R * (1 - .045 * max(0, min(1, (yy + y + 1.37) / .46))) + zz * .5 + .006; v.co = (rr * math.sin(a), yy + y, rr * math.cos(a))
    if not me.materials: me.materials.append(m)
    bpy.data.objects.remove(o)

def look(o, s, name, z):
    t, k, g = s.t, s.k, s.g; hot = mixc(g, W, .6); p = P(name, z); I = inner(name, z, p); lo, hi = p.bounds[1], p.bounds[3]
    if o == 0:   # as it is now
        s.cut(p, d=.18, b=.1, core=I, cd=.07)
    if o == 1:   # cut like a gem
        gm = mat(mixc(g, W, .25), 0, .0, .4, trans=1, ior=1.38); facets(p, .27, gm, n=17 if name in ('weight', 'bolt') else 16)
        ext(unary_union([p.buffer(-.20), p.buffer(-.075).intersection(box(-1, Y0 + 1.1 * z, 1, 3))]) if name == 'weight' else p.buffer(-.13) if name == 'bolt' else p.buffer(-.21) if name != 'flame' else AF.translate(flamep(z * .52), 0, .17 * z), .02, .035, rise(mat((0, 0, 0), 0, .4), g, hot, p, k, 1.5 + 1.6 * k))
    if o == 2:   # sand inside
        gm = mat(mixc(g, W, .2), 0, .0, .6, trans=1, ior=1.12); ext(p, .2, .1, gm)
        rng = np.random.default_rng(5); q = p.buffer(-.075); fill = lo + (hi - lo) * (.42 + .3 * k)
        a = q.intersection(box(-3, lo - 1, 3, fill + .1)); wob = [(x, y) for x, y in pts_in(a, 21000, rng) if y < fill - .10 + .05 * math.sin(x * 5) + .06 * math.sin(x * 2.3 + 1)]
        b = pts_in(q, 1500, rng, 1.6)
        def zz(n): return rng.uniform(-.23, .23, n)
        A = [(x, y, zq) for (x, y), zq in zip(wob, zz(len(wob)))]; B = [(x, y, zq) for (x, y), zq in zip(b, zz(len(b)))]
        gr = lambda sh: rise(mat(g, 0, .6), g, mixc(g, W, .75), p, k, sh, top=.62 + .3 * k, noise=.1, gam=1.2)
        # grains are drawn as one, so their light is given by height: four bands
        nb = 34
        for j in range(nb):
            y0 = lo + (hi - lo) * j / nb; y1 = lo + (hi - lo) * (j + 1) / nb; f = max(0, 1 - j / (nb * (.6 + .35 * k)))
            C = [v for v in A + B if y0 <= v[1] < y1]
            grains(C, .0125, mat(g, 0, .6, emi=mixc(g, W, .5 * f ** 2.2), es=.16 + (.62 + .5 * k) * f ** 1.5)); grains(C[::9], .0135, light(mixc(g, W, .55), .5 + 1.1 * f))
    if o == 3:   # a globe
        zz = .80; q = AF.scale(p, zz, zz, origin=(0, Y0)); q = AF.translate(q, 0, .12); J = AF.translate(AF.scale(I, zz, zz, origin=(0, Y0)), 0, .12)
        s.cut(q, d=.14, b=.07, core=J, cd=.05); C = Vector((0, .20, 0)); R = 1.22
        ball(R, C, opts.glass())
        for q in bpy.data.objects:   # no windows across the globe, only its own colour round the rim
            if q.type == 'LIGHT' and min(q.data.color) > .9: q.visible_glossy = False
        area((-2.6, 3.0, 3.0), .55, (1, 1, 1), 26)
        rng = random.Random(3); H = []
        while len(H) < 3400:   # sand along the floor of it
            x, zq = rng.gauss(0, .5), rng.gauss(0, .5); y = Y0 + .02 + .16 * math.exp(-(x * x + zq * zq) * 2.4) * rng.random() ** .4
            if (Vector((x, y, zq)) - C).length < R - .03: H.append((x, y, zq))
        grains(H, .013, mat(g, 0, .5, emi=mixc(g, W, .3), es=.22 + .25 * k)); D = []
        while len(D) < 120 + 300 * k:
            v = Vector((rng.uniform(-1.1, 1.1), rng.uniform(-.8, 1.2), rng.uniform(-.8, 1)))
            if (v - C).length < R - .08: D.append(tuple(v))
        grains(D, .0105, light(mixc(g, W, .3), 1.2))
    if o == 4:   # black glass, only its edges lit
        ext(p, .19, .075, mat(BLK, 0, .06, 1)); e = light(mixc(g, W, .4), 1.7 + .5 * k)
        outline(p.buffer(-.055), .0135, e, .262); outline(p.buffer(-.055), .010, light(g, .9), -.262)
        r = .115 if name != 'weight' else .1
        for i in range(1, 2 + int(round(3 * k))):   # a rarer one has more lines in it
            q = p.buffer(-.055 - r * i)
            if q.is_empty or q.area < .02: break
            for w in polys(q):
                if w.area > .012: outline(w, .0085, light(mixc(g, W, .25), 1.35 * .74 ** i), .266)
        ext(p.buffer(-.075), .001, 0, rise(mat((0, 0, 0), 0, .3, 1), g, g, p, k, .5 + .4 * k, top=.6), .2665)
    if o == 5:   # split by its own light
        m = mat((.012, .012, .016), 0, .16, 1); n = m.node_tree; N = n.nodes; L = n.links; tc = N.new('ShaderNodeTexCoord'); b = N['Principled BSDF']
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.2; nz.inputs['Detail'].default_value = 4; mxv = N.new('ShaderNodeVectorMath'); mxv.operation = 'MULTIPLY_ADD'; L.new(nz.outputs['Color'], mxv.inputs[0]); mxv.inputs[1].default_value = (.22,) * 3; L.new(tc.outputs['Object'], mxv.inputs[2]); L.new(tc.outputs['Object'], nz.inputs['Vector'])
        vo = N.new('ShaderNodeTexVoronoi'); vo.voronoi_dimensions = '2D'; vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 2.7; L.new(mxv.outputs[0], vo.inputs['Vector'])
        def curve(w, pw):
            mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = w; mr.inputs[3].default_value = 1; mr.inputs[4].default_value = 0; L.new(vo.outputs['Distance'], mr.inputs[0]); q = N.new('ShaderNodeMath'); q.operation = 'POWER'; L.new(mr.outputs[0], q.inputs[0]); q.inputs[1].default_value = pw; return q.outputs[0]
        thin, wide = curve(.035, .8), curve(.22, 2.2); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0]); hr = N.new('ShaderNodeMapRange'); hr.inputs[1].default_value = lo; hr.inputs[2].default_value = lo + (hi - lo) * (.8 + .45 * k); hr.inputs[3].default_value = 1; hr.inputs[4].default_value = .05; L.new(sp.outputs[1], hr.inputs[0])
        def mul(a, v):
            q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; L.new(a, q.inputs[0])
            if isinstance(v, float): q.inputs[1].default_value = v
            else: L.new(v, q.inputs[1])
            return q.outputs[0]
        ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; L.new(mul(thin, 2.3 + 1.2 * k), ad.inputs[0]); L.new(mul(wide, .55), ad.inputs[1]); L.new(mul(ad.outputs[0], hr.outputs[0]), b.inputs['Emission Strength'])
        mc = N.new('ShaderNodeMix'); mc.data_type = 'RGBA'; L.new(mul(thin, hr.outputs[0]), mc.inputs[0]); mc.inputs[6].default_value = (*g, 1); mc.inputs[7].default_value = (*mixc(g, W, .7), 1); L.new(mc.outputs[2], b.inputs['Emission Color'])
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .05; L.new(vo.outputs['Distance'], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); ext(p, .2, .1, m)
    if o == 6:   # set in a block
        w, h = .98, .99; cy = Y0 + h; gm = mat(mixc(g, W, .12), 0, .0, .7, trans=1, ior=1.2); q = shape(squir(1, 7, sx=w, sy=h), .3, .1, gm); q.location.y = cy
        zz = .84; J = AF.scale(p, zz, zz, origin=(0, 0)); J = AF.translate(J, 0, cy - (J.bounds[1] + J.bounds[3]) / 2)
        ext(J, .07, .06, rise(mat((0, 0, 0), 0, .4), g, hot, J, k, 1.7 + 1.9 * k))
        e = light(mixc(g, W, .3), .7 + .35 * k); q = tube([(x, y, 0) for x, y in squir(1, 7, sx=w - .035, sy=h - .035)], .007, e, True); q.location = (0, cy, .385)
    if o == 7:   # held in the air by its light
        dy = .27; q = AF.translate(AF.scale(p, .88, .88, origin=(0, Y0)), 0, dy); J = AF.translate(AF.scale(I, .88, .88, origin=(0, Y0)), 0, dy); s.cut(q, d=.17, b=.09, core=J, cd=.07, m=1.05)
        soft_light((0, Y0 + .02, 0), .9, g, .8 + .9 * k)
        for i in range(3 if t == 'c' else 4): soft_light((0, Y0 + .05 + .055 * i, 0), .62 - .1 * i, g, .22)
        q = tube([(.62 * math.cos(a / 70 * math.pi), Y0 + .03, .62 * math.sin(a / 70 * math.pi)) for a in range(140)], .010, light(hot, 1.6 + k), True)
        rng = random.Random(8); n = int(3 + 12 * k)
        for i in range(n):   # splinters of it hang round it
            a = 2 * math.pi * (i + .3 * rng.random()) / n; r = rng.uniform(1.02, 1.22); x, zq = r * math.cos(a), .6 * r * math.sin(a); y = Y0 + rng.uniform(.35, 1.75); h = rng.uniform(.07, .15)
            if zq > 0 and abs(x) < .95: zq = -zq; y = Y0 + rng.uniform(1.2, 1.8)
            for f, mm in ((1, s.gm), (.55, light(mixc(g, W, .35), 1.2))):
                V = [(0, h * f, 0), (0, -h * f, 0)] + [(h * .42 * f * math.cos(b), 0, h * .42 * f * math.sin(b)) for b in (0, 1.57, 3.14, 4.71)]; c = mesh(V, [(0, 2 + (j + 1) % 4, 2 + j) for j in range(4)] + [(1, 2 + j, 2 + (j + 1) % 4) for j in range(4)], mm); c.location = (x, y, zq); c.rotation_euler = (rng.random(), rng.random(), rng.uniform(-.5, .5))
    if o == 8:   # grown out of rough crystal
        s.cut(AF.translate(p, 0, .08), d=.17, b=.1, core=AF.translate(I, 0, .08), cd=.07); rng = random.Random(6); n = int(7 + 15 * k)
        for i in range(n):
            a = 2 * math.pi * (i + .5 * rng.random()) / n; fr = math.sin(a); r = rng.uniform(.72, .95); h = rng.uniform(.26, .5) * (.75 + .5 * k) * (.72 if fr > .3 else 1.2)
            quartz(s, h, rng.uniform(.075, .125) * (1 + .15 * k), r * math.cos(a), r * fr * .85, -math.cos(a) * rng.uniform(.25, .6), fr * rng.uniform(.2, .5), 1.1)
    if o == 9:   # sheets of glass, one behind another
        n = 6; zs = [-.42 + .84 * i / (n - 1) for i in range(n)]
        for i, zq in enumerate(zs):
            f = i / (n - 1); q = p.buffer(-.10 * abs(2 * f - 1) ** 1.5 if name != 'weight' else -.05 * abs(2 * f - 1))
            ext(q, .008, .006, opts.glass(), zq, 2); outline(q, .0095, light(mixc(g, W, .02 + .3 * f ** 2), .4 + (.9 + .4 * k) * f), zq)
            J = q.buffer(-.02); m = mat((0, 0, 0), 0, .5); rise(m, g, hot, p, k, .75 + .9 * k, top=.5 + .35 * k, seed=i, gam=1.9); nn = m.node_tree; N = nn.nodes; b = N['Principled BSDF']; e = N.new('ShaderNodeEmission'); nn.links.new(b.inputs['Emission Color'].links[0].from_socket, e.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = .42; nn.links.new(b.inputs['Emission Strength'].links[0].from_socket, mu.inputs[0]); nn.links.new(mu.outputs[0], e.inputs[1]); tr = N.new('ShaderNodeBsdfTransparent'); a = N.new('ShaderNodeAddShader'); nn.links.new(tr.outputs[0], a.inputs[0]); nn.links.new(e.outputs[0], a.inputs[1]); nn.links.new(a.outputs[0], N['Material Output'].inputs[0]); ext(J, .0005, 0, m, zq + .018)
    if o == 10:  # two colours
        g2 = lin(dict(c='#6f8dff', u='#18c8ff', r='#7a5cff', e='#ff4fa8', l='#ff4a1c', m='#ff8a2a')[t]); ext(p, .18, .1, mat(mixc(mixc(g, g2, .5), W, .5), 0, .02, .6, trans=1, ior=1.3))
        m = mat((0, 0, 0), 0, .45, .5); rise(m, g, hot, p, k, 1.0 + .75 * k, top=1.7, noise=.10, gam=1.0); N = m.node_tree.nodes
        for r in [q for q in N if q.type == 'VALTORGB']:
            e = r.color_ramp.elements
            while len(e) > 2: e.remove(e[1])
            e[0].color = (*g2, 1); e[1].color = (*mixc(g, W, .42), 1); x = e.new(.50); x.color = (*g2, 1); x = e.new(.76); x.color = (*g, 1)
        ext(I, .07, .05, m)

def one(o, t, res, spp, path):
    reset(res, spp); I_ = bpy.context.scene.render.image_settings; I_.file_format = 'OPEN_EXR'; I_.color_mode = 'RGBA'; I_.color_depth = '32'; bpy.context.scene.cycles.max_bounces = 14; bpy.context.scene.cycles.transmission_bounces = 14; bpy.context.scene.cycles.transparent_max_bounces = 40
    col = lin(HEX[t]); k = opts.K[t]; cam((1.5, 1.0, 6.4) if o != 9 else (2.5, 1.05, 6.05), (0, -.16, 0), 66); s = Set(t, col); studio(s.g, .95, .6 + .5 * k)
    name, num = SET[t]; look(o, s, name, Z[t]); R = 1.12 if o not in (3,) else 1.05
    cyl(R, .46, -1.14, mat(BLK, 0, .12, 1), .07, R * .955); cyl(R + .012, .035, -1.34, s.edge(), .014); cyl(R * .94, .03, -.9, s.edge(), .012)
    if t in 'lm': cyl(R + .012, .03, -.97, s.edge(), .012)
    words(num, .30, light(mixc(s.g, W, .72), 1.05 + .3 * k), R, -1.135); go(path)

if __name__ == '__main__':
    import time
    out, res, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); os.makedirs(out, exist_ok=True)
    for j in sys.argv[4:]:
        o, t = j.split(':'); a = time.time()
        try: one(int(o), t, res, spp, f'{out}/{o}-{t}.exr'); print('DONE', j, round(time.time() - a, 1), flush=True)
        except Exception: import traceback; traceback.print_exc(); print('Error', j, flush=True)
