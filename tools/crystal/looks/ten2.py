"""Ten more: 11 to 20."""
import ten
from ten import *
from shapely import voronoi_polygons, MultiPoint, contains_xy
def addlayer(m, k=.5):
    """a lit layer that light behind it still comes through"""
    nn = m.node_tree; N = nn.nodes; b = N['Principled BSDF']; e = N.new('ShaderNodeEmission'); nn.links.new(b.inputs['Emission Color'].links[0].from_socket, e.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = k; nn.links.new(b.inputs['Emission Strength'].links[0].from_socket, mu.inputs[0]); nn.links.new(mu.outputs[0], e.inputs[1]); tr = N.new('ShaderNodeBsdfTransparent'); a = N.new('ShaderNodeAddShader'); nn.links.new(tr.outputs[0], a.inputs[0]); nn.links.new(e.outputs[0], a.inputs[1]); nn.links.new(a.outputs[0], N['Material Output'].inputs[0]); return m, mu
def sheet(p, m, z):
    q = shape(ring(p.exterior), .0005, 0, m, z, [ring(h) for h in p.interiors], 1); return q
def boxes(L, a, m, bev):
    V = []; F = []
    for x, y, z, r in L:
        n = len(V); h = a / 2 * r; V += [(x + i * h, y + j * h, z + k * h) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
        F += [tuple(n + i for i in f) for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]
    o = mesh(V, F, m); b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; bpy.context.view_layer.objects.active = o
    for f in o.data.polygons: f.use_smooth = True
    o.data.set_sharp_from_angle(angle=1.0); b.harden_normals = True; return o

def look2(o, s, name, z):
    t, k, g = s.t, s.k, s.g; hot = mixc(g, W, .6); p = P(name, z); I = inner(name, z, p); lo, hi = p.bounds[1], p.bounds[3]; H = hi - lo; rng = np.random.default_rng(7); R = random.Random(7)
    if o == 11:   # made of sand, nothing holding it
        pts = pts_in(p, 30000, rng); zz = rng.uniform(-.24, .24, len(pts)); A = []; blow = []
        for (x, y), q in zip(pts, zz):
            f = (y - lo) / H; loose = max(0, f - (.34 + .42 * k)) / (1 - (.34 + .42 * k) + 1e-6)
            if rng.random() < loose ** .8 * .93:
                if rng.random() < .24: d = rng.exponential(.34); blow.append((x + d * 1.25 + .03 * rng.normal(), y + d * .42 + .07 * d * math.sin(x * 9) + .05 * rng.normal(), q * (1 + d) + .05 * rng.normal()))
            else: A.append((x + .006 * rng.normal(), y, q))
        for _ in range(1500):
            x, q = rng.normal(0, .42), rng.normal(0, .28)
            if x * x + q * q < .95: A.append((x, Y0 + .012 * abs(rng.normal()), q))
        A += [b for b in blow if b[0] < 1.55 and b[1] < 1.3]; nb = 34
        for j in range(nb):
            y0 = lo + (H + .02) * j / nb - (.02 if j == 0 else 0); y1 = lo + (H + .02) * (j + 1) / nb + (1 if j == nb - 1 else 0); f = max(0, 1 - j / (nb * (.62 + .4 * k))); C = [v for v in A if y0 <= v[1] < y1]
            grains(C, .0118, mat(mixc(g, W, .1), 0, .55, emi=mixc(g, W, .45 * f ** 2), es=.07 + (.40 + .28 * k) * f ** 1.5)); grains(C[::13], .0122, light(mixc(g, W, .5), .45 + .7 * f)); grains(C[3::17], .012, mat(lin('#e9dcc4'), 0, .5, emi=lin('#e9dcc4'), es=.28))
    if o == 12:   # lines of light standing side by side, as Home's week does
        st = .076; m = rise(mat((0, 0, 0), 0, .3), g, mixc(g, W, .75), p, k, 1.25 + 1.2 * k, top=.95 + .35 * k, noise=.12, gam=1.2); x0, _, x1, _ = p.bounds; n = int((x1 - x0) / st)
        for zi, zq in enumerate((-.2, 0, .2)):
            for i in range(n + 1):
                x = (x0 + x1) / 2 + (i - n / 2) * st + (st / 2 if zi == 1 else 0); L = p.buffer(-.02).intersection(LineString([(x, lo - 1), (x, hi + 1)]))
                for e in getattr(L, 'geoms', [L]):
                    if e.is_empty or e.length < .03: continue
                    a, b = e.bounds[1], e.bounds[3]; nn = 24; q = tube([(x, a + (b - a) * j / nn, zq) for j in range(nn + 1)], .0155 if zi == 2 else .012, m)
    if o == 13:   # filled with liquid light
        gm = mat(mixc(g, W, .2), 0, 0, .7, trans=1, ior=1.14); ext(p, .2, .1, gm); q = p.buffer(-.07); f = lo + H * (.40 + .32 * k); wx = np.linspace(-1.6, 1.6, 90); lev = lambda x: f + .045 * math.sin(x * 4.2 + .6) + .02 * math.sin(x * 9)
        liq = q.intersection(Polygon([(-1.6, lo - 1), (1.6, lo - 1)] + [(x, lev(x)) for x in wx[::-1]])); m = rise(mat((0, 0, 0), 0, .08, 1), g, mixc(g, W, .7), p, k, 1.35 + 1.5 * k, top=.7 + .3 * k, noise=.25)
        ext(liq, .15, .035, m); top = [(x, lev(x)) for x in np.linspace(-1.6, 1.6, 220) if contains_xy(q.buffer(-.02), x, lev(x))]; seg = []
        for a in top:
            if seg and a[0] - seg[-1][0] > .03: tube([(*b, .185) for b in seg], .011, light(mixc(g, W, .7), 1.5), False); seg = []
            seg.append(a)
        if len(seg) > 1: tube([(*b, .185) for b in seg], .011, light(mixc(g, W, .7), 1.5), False)
        for x, y in pts_in(liq.buffer(-.06), int(7 + 17 * k), rng): ball(rng.uniform(.012, .034), (x, y, .192), light(mixc(g, W, .75), 1.3))
        for x, y in pts_in(q.intersection(box(-2, f + .08, 2, hi)).buffer(-.03), int(5 + 9 * k), rng): ball(rng.uniform(.010, .02), (x, y, .1), light(mixc(g, W, .4), 1.2))
    if o == 14:   # smoke curling in it
        gm = mat(mixc(g, W, .2), 0, 0, .7, trans=1, ior=1.12); ext(p, .22, .1, gm); q = p.buffer(-.05); nl = 11
        for i in range(nl):
            m = mat((0, 0, 0), 0, 1); n = m.node_tree; N = n.nodes; L = n.links; tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (0, 0, i * .055 + 3); mp.inputs['Scale'].default_value = (1.15, .72, 1); L.new(tc.outputs['Object'], mp.inputs[0]); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.75; nz.inputs['Detail'].default_value = 6; nz.inputs['Roughness'].default_value = .55; nz.inputs['Distortion'].default_value = 1.9; L.new(mp.outputs[0], nz.inputs['Vector'])
            c = N.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].position = .47; e[0].color = (0, 0, 0, 1); e[1].position = .74; e[1].color = (*mixc(g, W, .75), 1); x = e.new(.57); x.color = (*[v * .35 for v in g], 1); x = e.new(.66); x.color = (*g, 1); L.new(nz.outputs[0], c.inputs[0]); b = N['Principled BSDF']; L.new(c.outputs[0], b.inputs['Emission Color'])
            sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0]); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = lo; mr.inputs[2].default_value = lo + H * (1.0 + .3 * k); mr.inputs[3].default_value = .85 + .5 * k; mr.inputs[4].default_value = .10; L.new(sp.outputs[1], mr.inputs[0]); L.new(mr.outputs[0], b.inputs['Emission Strength'])
            sheet(q, addlayer(m, .62)[0], -.24 + .48 * i / (nl - 1)) if q.geom_type == 'Polygon' else [sheet(w, addlayer(m, .62)[0], -.24 + .48 * i / (nl - 1)) for w in polys(q)[:1]]
    if o == 15:   # broken, its light holding the pieces
        n = int(9 + 16 * k); pts = pts_in(p, n, rng); cells = [c.intersection(p) for c in voronoi_polygons(MultiPoint(pts), extend_to=p.envelope.buffer(1)).geoms]; cx, cy = p.centroid.x, lo + H * .40; gm = mat(mixc(g, W, .3), 0, .01, .6, trans=1, ior=1.28); ex = .10 + .13 * k
        for c0 in cells:
            for c in polys(c0):
                c = c.buffer(-.014)
                if c.is_empty or c.geom_type != 'Polygon' or c.area < .006: continue
                dx, dy = c.centroid.x - cx, c.centroid.y - cy; d = math.hypot(dx, dy) + 1e-6; f = min(1, d / 1.0) ** 1.3; mx, my = c.centroid.x, c.centroid.y; w = AF.translate(c, -mx, -my); a = (R.uniform(-.3, .3) * f, R.uniform(-.35, .35) * f, R.uniform(-.16, .16) * f); at = (mx + dx * ex * 1.5, max(my + dy * ex * 1.5, my), R.uniform(-.1, .14) * f)
                q = shape(ring(w.exterior), .15, .045, gm, 0, (), 3); q.location = at; q.rotation_euler = a; ci = w.buffer(-.05)
                for v in polys(ci):
                    if v.area > .004:
                        cm = mat((0, 0, 0), 0, .4); y = (my - lo) / H; f2 = max(0, 1 - y / (.75 + .45 * k)); cm.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (*mixc(g, W, .62 * f2 ** 1.6), 1); cm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .22 + (1.0 + 1.1 * k) * f2 ** 1.2; r = shape(ring(v.exterior), .05, .02, cm, 0, (), 3); r.location = at; r.rotation_euler = a
        ext(p.buffer(-.24) if name in ('flame', 'star', 'peak') else p.buffer(-.16), .012, .01, rise(mat((0, 0, 0), 0, .4), g, hot, p, k, 1.6 + 1.2 * k), -.02)
    if o == 16:   # built out of blocks, one on another
        a = .090; L = []; top = lo + H * (.55 + .35 * k); x0, _, x1, _ = p.bounds; nx = int((x1 - x0) / a) + 2; q = p.buffer(.012)
        for i in range(nx + 1):
            for j in range(int(H / a) + 1):
                x = (x0 + x1) / 2 + (i - nx / 2) * a; y = lo + a / 2 + j * a; c = box(x - a / 2, y - a / 2, x + a / 2, y + a / 2).intersection(q).area / a / a
                if c < .56: continue
                for zi in (-1, 0, 1):
                    f = max(0, (y - top) / (hi - top + 1e-6)); lift_ = 0
                    if y > top and R.random() < .55 * f + .1: lift_ = R.uniform(.03, .12) * f
                    if y > top and R.random() < .30 * f and zi != 0: continue
                    L.append((x + lift_ * R.uniform(-1, 1), y + lift_, zi * a, .93))
        m = mat((.02, .02, .026), 0, .12, 1); rise(m, g, mixc(g, W, .7), p, k, 1.0 + 1.35 * k, top=.85 + .45 * k, noise=.1, gam=1.35); N = m.node_tree.nodes; K_ = m.node_tree.links; ge = N.new('ShaderNodeNewGeometry'); mr = N.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .22; mr.inputs[4].default_value = 1.25; K_.new(ge.outputs['Random Per Island'], mr.inputs[0]); es = N['Principled BSDF'].inputs['Emission Strength']; old = es.links[0].from_socket; mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; K_.new(old, mu.inputs[0]); K_.new(mr.outputs[0], mu.inputs[1]); K_.new(mu.outputs[0], es); boxes(L, a, m, .010)
    if o == 17:   # frosted, as ice is
        gm = mat(mixc(g, W, .55), 0, .30, .5, trans=1, ior=1.22); n = gm.node_tree; N = n.nodes; tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 11; nz.inputs['Detail'].default_value = 7; bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .04; n.links.new(tc.outputs['Object'], nz.inputs['Vector']); n.links.new(nz.outputs[0], bp.inputs['Height']); n.links.new(bp.outputs[0], N['Principled BSDF'].inputs['Normal']); ext(p, .2, .1, gm)
        ext(I, .06, .05, rise(mat((0, 0, 0), 0, .4), g, hot, p, k, 2.1 + 2.2 * k)); F_ = []
        for q in polys(p):   # frost gathered on every edge that faces up
            c = q.exterior; L = c.length
            for _ in range(int(9000)):
                d = R.random() * L; a, b = c.interpolate(d), c.interpolate((d + .01) % L); ux, uy = b.x - a.x, b.y - a.y; l = math.hypot(ux, uy) + 1e-9; nx, ny = (uy / l, -ux / l) if not c.is_ccw else (uy / l, -ux / l)
                if not c.is_ccw: nx, ny = -nx, -ny
                if ny > .25 and R.random() < ny ** 1.5: h = abs(R.gauss(0, .013)); F_.append((a.x + nx * (h - .015), a.y + ny * (h - .015), R.uniform(-.27, .27)))
        for _ in range(1700):
            x, q = R.gauss(0, .5), R.gauss(0, .4)
            if x * x + q * q < 1: F_.append((x, Y0 + .012 * abs(R.gauss(0, 1)), q))
        grains(F_, .0072, mat(mixc(g, W, .8), 0, .5, emi=mixc(g, W, .7), es=.42))
    if o == 18:   # one glass tube, bent to the shape and lit
        q = p.buffer(-.075); gl = opts.glass(); e = light(mixc(g, W, .30), 1.5 + .4 * k); L = [(q, 0)]
        nr = {'c': 1, 'u': 1, 'r': 2, 'e': 2, 'l': 3, 'm': 3}[t]
        for i in range(1, nr): L.append((p.buffer(-.075 - .17 * i), 0))
        for i, (w, zq) in enumerate(L):
            for v in polys(w):
                if v.is_empty or v.area < .03: continue
                f = .8 ** i; outline(v, .026 * f, e if i == 0 else light(mixc(g, W, .12), 1.15), zq); outline(v, .058 * f, gl, zq)
        for x in (-.32, .32):   # two clips hold it off the stand
            y = [c for c in p.intersection(LineString([(x * z, -3), (x * z, 3)])).bounds]
            if len(y) == 4 and y[1] - Y0 < .6: tube([(x * z, Y0 - .02, -.02), (x * z, y[1] + .10, -.02)], .018, s.edge())
    if o == 19:   # standing in still water
        q = AF.translate(p, 0, -.05); s.cut(q, d=.18, b=.1, core=AF.translate(I, 0, -.02), cd=.07); n = 260; na = 220; V = [(0, 0, 0)]; F = []
        def h(r, a): return .030 * math.sin(r * 34 - 1.2) * math.exp(-((r - .62) / .34) ** 2) + .004 * math.sin(a * 5 + r * 20)
        for i in range(1, n + 1):
            r = 1.045 * i / n
            for j in range(na): a = 2 * math.pi * j / na; V.append((r * math.cos(a), h(r * (1 + .10 * math.sin(a * 2 + .4)), a) * min(1, (n - i) / 14), r * math.sin(a)))
        for j in range(na): F.append((0, 1 + (j + 1) % na, 1 + j))
        for i in range(n - 1):
            for j in range(na): a = 1 + i * na + j; b = 1 + i * na + (j + 1) % na; F.append((a, b, b + na, a + na))
        w = mesh(V, F, mat(mixc((.004, .004, .006), g, .02), 0, .02, 1, ior=1.33), smooth=60); w.location.y = Y0 + .032; tube([(1.05 * math.cos(a / 90 * math.pi), Y0 + .03, 1.05 * math.sin(a / 90 * math.pi)) for a in range(180)], .013, s.edge(), True)
        for i in range(int(4 + 13 * k)):   # drops thrown up round it
            a = R.uniform(0, 6.283); r = R.uniform(.62, .95); x, zq = r * math.cos(a), r * math.sin(a) * .8; y = Y0 + R.uniform(.12, .55) * (.5 + .7 * k); c = R.uniform(.018, .042); ball(c, (x, y, zq), mat(mixc(g, W, .4), 0, 0, 1, mixc(g, W, .4), .5))
    if o == 20:   # cut through a slab of stone
        w, h = .80, 1.02; cy = Y0 + h - .02; zz = .80 if name not in ('crown', 'peak') else .68; J = AF.scale(p, zz, zz, origin=(0, 0)); J = AF.translate(J, -(J.bounds[0] + J.bounds[2]) / 2, cy - (J.bounds[1] + J.bounds[3]) / 2 + .04); slab = AF.translate(Polygon(squir(1, 9, sx=w, sy=h)), 0, cy)
        m = mat((.009, .009, .011), 0, .42, .3); n = m.node_tree; N = n.nodes; tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 7; nz.inputs['Detail'].default_value = 11; nz.inputs['Roughness'].default_value = .68; bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .55; bp.inputs['Distance'].default_value = .05; n.links.new(tc.outputs['Object'], nz.inputs['Vector']); n.links.new(nz.outputs[0], bp.inputs['Height']); n.links.new(bp.outputs[0], N['Principled BSDF'].inputs['Normal'])
        out = max(polys(slab.difference(J)), key=lambda q: q.area); shape(ring(out.exterior), .21, .035, m, 0, [ring(q.exterior) for q in polys(J)], 4); ib = [q for h_ in polys(J) for q in h_.interiors]
        for q in ib: shape(ring(q), .21, .035, m, 0, (), 4)
        ext(J.buffer(.03), .001, 0, rise(mat((0, 0, 0), 0, .6), g, mixc(g, W, .7), J, k, 1.3 + 1.5 * k), -.16); outline(J.buffer(-.004), .0085, light(mixc(g, W, .5), 1.2 + .4 * k), .235)
        area((0, cy, .16), .5, g, 5 + 6 * k, (0, cy, -1))

look1 = ten.look
def look(o, s, name, z): return look1(o, s, name, z) if o < 11 else look2(o, s, name, z)
ten.look = look
if __name__ == '__main__':
    import time
    out, res, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); os.makedirs(out, exist_ok=True)
    for j in sys.argv[4:]:
        o, t = j.split(':'); a = time.time()
        try: ten.one(int(o), t, res, spp, f'{out}/{o}-{t}.exr'); print('DONE', j, round(time.time() - a, 1), flush=True)
        except Exception: import traceback; traceback.print_exc(); print('Error', j, flush=True)
