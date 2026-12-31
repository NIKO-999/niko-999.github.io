from kit import *
import opts
from shapely.geometry import Polygon, Point, box, LineString
from shapely.ops import unary_union
from shapely import affinity as AF
BLK = opts.BLK
Y0 = -.9

def rnd(p, r=.05): return p.buffer(-r).buffer(2 * r).buffer(-r)
def polys(p): return [p] if p.geom_type == 'Polygon' else [q for q in getattr(p, 'geoms', []) if q.geom_type == 'Polygon']
def ring(c): return [(x, y) for x, y in list(c.simplify(.002).coords)[:-1]]
def star(n, R, r, cx=0, cy=0, rot=math.pi / 2): return Polygon([(cx + (R if i % 2 == 0 else r) * math.cos(rot + math.pi * i / n), cy + (R if i % 2 == 0 else r) * math.sin(rot + math.pi * i / n)) for i in range(2 * n)])
def up(p, z=1, dy=0): return AF.translate(AF.scale(p, z, z, origin=(0, 0)), 0, Y0 + dy)
def lift(p): return AF.translate(p, 0, Y0 - p.bounds[1])
def cap(a, b, r): return LineString([a, b]).buffer(r)

class Set:
    def __init__(s, t, col):
        s.t = t; s.k = opts.K[t]; s.g = col if t != 'c' else lin('#9aa6ba'); s.n = 0
        s.gm = mat(mixc(s.g, (1, 1, 1), .35), 0, .02, .6, trans=1, ior=1.3)
    def core(s, lo, hi, m=1):
        s.n += 1; c = mat((0, 0, 0), 0, .45, .5)
        return ramp_emit(c, s.g, mixc(s.g, (1, 1, 1), .6), lo=lo, hi=hi, s=(.95 + 1.5 * s.k) * m, noise=.2, scale=1.3, seed=s.n * 1.3 + 3)
    def cut(s, p, z=0, d=.2, b=.09, inset=.15, m=1, core=None, cd=.05):
        """a shape in crystal with its light inside it"""
        for q in polys(p): shape(ring(q.exterior), d, b, s.gm, z, [ring(h) for h in q.interiors], 4)
        c = core if core is not None else p.buffer(-inset); lo, hi = p.bounds[1], p.bounds[3]
        for q in polys(c):
            if q.area > .004:
                w = min(.05, math.sqrt(q.area) * .12)
                shape(ring(q.exterior), cd, w, s.core(lo + .02, lo + (hi - lo) * (.75 + .35 * s.k), m), z, [ring(h) for h in q.interiors], 4)
    def loop(s, R, r, at, rot, m=1):
        for rr, mm in ((r, s.gm), (r * .42, s.core(-R, R * 1.3, m))):
            o = tube(arc(R, 0, 2 * math.pi, 0, 110)[:-1], rr, mm, True); o.location = at; o.rotation_euler = rot
    def orb(s, r, at, m=1): ball(r, at, s.gm); ball(r * .55, at, s.core(-r * .55, r * .55, m))
    def edge(s): return opts.edge(s.t, s.g)

def flamep(sc):
    p = Polygon(opts.flame(20, sc)).buffer(0); p = p.buffer(-.035 * sc).buffer(.07 * sc).buffer(-.035 * sc); return AF.translate(p, 0, Y0 - p.bounds[1])

def quartz(s, h, r, x, z, tx, tz, m=1):
    for f, mm in ((1, s.gm), (.55, s.core(0, h * .9, m))):
        rr = r * f; hh = h * (1 if f == 1 else .74); V = []; F = []; n = 6
        for y, q in ((0, rr * .92), (hh * .72, rr), (hh, .02)): V += [(q * math.cos(math.pi / 3 * i + .3), y, q * math.sin(math.pi / 3 * i + .3)) for i in range(n)]
        for a in (0, 1): F += [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i)[::-1] for i in range(n)]
        F += [tuple(range(n)), tuple(range(2 * n, 3 * n))[::-1]]
        o = mesh(V, F, mm); bv = o.modifiers.new('b', 'BEVEL'); bv.width = .018; bv.segments = 3; o.location = (x, Y0, z); o.rotation_euler = (tz, 0, tx)

def SH(name, s, z):
    t = s.t
    if name == 'flame':
        s.cut(flamep(z * .98), d=.17 * z, b=.1, core=AF.translate(flamep(z * .62), 0, .13 * z), cd=.08)
        if t in 'lmx':
            for d in (-1, 1): s.cut(AF.translate(AF.rotate(flamep(z * .58), -9 * d), d * .68 * z, 0), -.2, .12, .07, core=AF.translate(AF.rotate(flamep(z * .36), -9 * d), d * .68 * z, .08 * z))
        if t == 'm':
            for d in (-1, 1): s.cut(AF.translate(AF.rotate(flamep(z * .4), -14 * d), d * 1.1 * z, 0), .12, .09, .05, core=AF.translate(AF.rotate(flamep(z * .25), -14 * d), d * 1.1 * z, .06 * z))
    elif name == 'cluster':
        n = {'c': 1, 'u': 2, 'r': 3, 'e': 5, 'l': 7, 'm': 9, 'h': 4, 'x': 6}[t]
        L = [(1.75, .3, 0, 0, 0, 0), (1.2, .23, -.42, .05, .2, .03), (1.35, .24, .42, -.05, -.17, -.04), (.85, .2, -.72, .12, .42, .08), (.95, .2, .74, .12, -.38, .08), (.7, .17, -.2, .42, .12, .3), (.62, .16, .26, .44, -.14, .32), (.6, .15, -.98, .0, .6, 0), (.62, .15, 1.0, 0, -.58, 0)]
        for h, r, x, zz, a, b in L[:n]: quartz(s, h * z, r * z * 1.05, x * z, zz * z, a, b)
    elif name == 'star': s.cut(lift(rnd(star(5, 1.0 * z, .47 * z), .05)), inset=.19 * z)
    elif name == 'bolt': s.cut(up(rnd(Polygon([(.3, 1.9), (-.66, .84), (-.08, .84), (-.3, 0), (.66, 1.14), (.08, 1.14)]), .045), z), inset=.13)
    elif name == 'layers':
        n = {'c': 1, 'u': 2, 'r': 3, 'e': 4, 'l': 5, 'm': 6, 'h': 3, 'x': 5}[t]; h = min(.4, 1.75 / n)
        for i in range(n):
            w = .92 - .07 * i
            for f, mm in ((1, s.gm), (.78, s.core(-h * .4, h * .5))):
                o = shape(squir(1, 5, sx=w * f, sy=h * .43 * (1 if f == 1 else .5)), w * .55 * f, .05 * f, mm, 0, (), 4); o.location = (0, Y0 + h * (i + .5), 0); o.rotation_euler.y = .2 * (i % 2 * 2 - 1)
    elif name == 'glass':
        b = Polygon([(-.62, 1.72), (.62, 1.72), (.6, 1.4), (.1, .9), (.6, .4), (.62, .08), (-.62, .08), (-.6, .4), (-.1, .9), (-.6, 1.4)]).buffer(-.07).buffer(.14).buffer(-.05)
        i = b.buffer(-.1); sand = unary_union([i.intersection(Polygon([(-2, 0), (2, 0), (2, .3), (0, .72), (-2, .3)])), i.intersection(box(-2, .98, 2, 1.36)), box(-.02, .4, .02, 1.1)])
        s.cut(up(b, z), core=up(sand, z), cd=.12)
        for y in (.05, 1.76): cyl(.74 * z, .1 * z, Y0 + y * z, s.edge(), .03)
    elif name == 'weight':
        b = rnd(Polygon([(-.86, 0), (.86, 0), (.62, 1.12), (-.62, 1.12)]), .12); h = Point(0, 1.32).buffer(.42).difference(Point(0, 1.32).buffer(.2)); s.cut(up(unary_union([b, h]), z), d=.26, inset=.13)
    elif name == 'heart':
        P = [(16 * math.sin(a) ** 3, 13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)) for a in [2 * math.pi * i / 120 for i in range(120)]]
        s.cut(lift(rnd(AF.scale(Polygon(P).buffer(0), .056 * z, .058 * z, origin=(0, 0)), .04)), d=.24, inset=.2 * z)
    elif name == 'peak':
        s.cut(up(rnd(Polygon([(-1.0, 0), (-.12, 1.75), (.2, 1.28), (.42, 1.5), (1.05, 0)]), .05), z), d=.2, inset=.17)
        s.cut(up(rnd(Polygon([(-1.15, 0), (-.68, .82), (-.24, 0)]), .04), z), .38, .07, .06, .12)
    elif name == 'sun':
        cy = Y0 + 1.0 * z; s.cut(Point(0, cy).buffer(.48 * z, 64), d=.2, inset=.14)
        for i in range(10):
            q = AF.rotate(Polygon([(.64, -.11), (.64, .11), (1.02, 0)]).buffer(.02), 36 * i + 90, origin=(0, 0)); s.cut(AF.translate(AF.scale(q, z, z, origin=(0, 0)), 0, cy), d=.07, b=.04, inset=.05, m=1.2, cd=.02)
    elif name == 'moon':
        s.cut(lift(rnd(Point(0, 0).buffer(.92 * z, 64).difference(Point(.42 * z, .24 * z).buffer(.74 * z, 64)), .04)), inset=.13)
        s.cut(AF.translate(rnd(star(4, .32 * z, .12 * z), .01), .5 * z, Y0 + 1.26 * z), d=.05, b=.04, inset=.05, m=1.3, cd=.02)
    elif name == 'crown':
        s.cut(up(rnd(Polygon([(-.8, 0), (.8, 0), (1.02, 1.12), (.5, .62), (0, 1.42), (-.5, .62), (-1.02, 1.12)]), .05), z), d=.24, inset=.15)
        for x, y in ((-1.02, 1.24), (0, 1.56), (1.02, 1.24)): s.orb(.13 * z, (x * z, Y0 + y * z, 0), 1.3)
    elif name == 'links':
        s.loop(.56 * z, .17 * z, (-.36 * z, Y0 + .76 * z, 0), (0, .5, 0)); s.loop(.56 * z, .17 * z, (.36 * z, Y0 + .92 * z, 0), (.35, -.95, 0))
    elif name == 'target':
        for R in (.9, .55): s.loop(R * z, .13 * z, (0, Y0 + 1.03 * z, 0), (0, 0, 0))
        s.orb(.24 * z, (0, Y0 + 1.03 * z, 0), 1.3)
    elif name == 'shield': s.cut(up(rnd(Polygon([(-.82, 1.75), (0, 1.9), (.82, 1.75), (.8, .95), (.5, .38), (0, 0), (-.5, .38), (-.8, .95)]), .06), z), inset=.2)
    elif name == 'wings':
        for d in (-1, 1):
            for i, (L, a) in enumerate([(1.3, 64), (1.25, 44), (1.08, 24), (.82, 5)]):
                q = AF.rotate(Polygon([(0, -.12), (L * .6, -.17), (L, .04), (L * .55, .16), (0, .12)]).buffer(.03), a, origin=(0, 0)); q = AF.scale(q, d * z, z, origin=(0, 0)).buffer(0)
                s.cut(AF.translate(q, d * .12 * z, Y0 + .42 * z), .12 - .1 * i, .06, .05, .075, 1.1, cd=.02)
    elif name == 'boulders':
        for r, x, y, zz in ((.62, -.42, .6, .05), (.52, .56, .5, .12), (.44, .06, 1.38, 0)): s.orb(r * z, (x * z, Y0 + y * z, zz), 1)
    elif name == 'arm':
        a = unary_union([cap((-.86, .4), (.5, .3), .29), AF.rotate(AF.scale(Point(-.1, .72).buffer(.42, 48), 1.0, .78), 8), Point(.56, .3).buffer(.3, 32)])   # the upper arm, its peak and the elbow
        b = Polygon([(.3, .3), (.86, .34), (.74, 1.12), (.38, 1.2)]).buffer(.03)   # the forearm, narrowing to the wrist
        f = AF.scale(Point(.46, 1.52).buffer(.33, 48), 1.12, .92)   # a fist turned in, its thumb across it
        q = unary_union([a, b, f, box(.42, 1.1, .7, 1.4)]); q = AF.translate(q, .08, 0)
        s.cut(up(rnd(q, .045), z), d=.22, inset=.12)
    elif name == 'columns':
        for i, (x, h) in enumerate(((-.62, 1.5), (0, 1.75), (.62, 1.5))):
            q = unary_union([box(x - .19, .1, x + .19, h - .1), box(x - .28, 0, x + .28, .16), box(x - .28, h - .16, x + .28, h)]); s.cut(up(rnd(q, .035), z), -.12 if i != 1 else .08, .15, .07, .12)
    elif name == 'abs':
        for i in range(6):
            x = -.36 if i % 2 else .36; y = .28 + .57 * (i // 2); s.cut(up(rnd(box(x - .32, y - .24, x + .32, y + .24), .12), z), d=.16, inset=.13)
    elif name == 'twin':
        for d in (-1, 1): quartz(s, 1.72 * z, .36 * z, d * .42 * z, -.05 * d, -.05 * d, 0)
        s.loop(.82 * z, .07 * z, (0, Y0 + .62 * z, 0), (math.pi / 2, 0, 0), 1.3)
    elif name == 'steps':
        for i, h in enumerate((1.7, 1.15, .62)): s.cut(rnd(box((-.98 + .68 * i) * z, Y0, (-.98 + .68 * i + .56) * z, Y0 + h * z), .07), inset=.13)
    elif name == 'compass':
        s.cut(lift(rnd(star(4, 1.0 * z, .3 * z), .03)), d=.15, b=.08, inset=.14); s.cut(AF.translate(AF.rotate(rnd(star(4, .64 * z, .26 * z), .02), 45), 0, Y0 + 1.0 * z), -.26, .07, .05, .1)
    elif name == 'bell':
        for d in (-1, 1):
            for f, mm in ((1, s.gm), (.66, s.core(-.62 * z, .7 * z))):
                o = shape([(x * f * z, y * f * z) for x, y in poly(6, .6, 0, .12)], .17 * f, .08 * f, mm, 0, (), 4); o.location = (d * .74 * z, Y0 + .54 * z, 0); o.rotation_euler = (0, math.pi / 2, 0)
        tube([(-.55 * z, Y0 + .54 * z, 0), (.55 * z, Y0 + .54 * z, 0)], .13 * z, s.edge())

def medal(name, t, num, res=480, spp=16, path='x.png'):
    reset(res, spp); col = lin(HEX[t]); k = opts.K[t]; cam((1.3, .95, 6.4), (0, -.17, 0), 70); s = Set(t, col); studio(s.g, .9, .6 + .5 * k)
    z = dict(c=.74, u=.8, r=.86, e=.92, l=.97, m=1, h=.86, x=.97)[t]; SH(name, s, z)
    R = 1.0 if t in 'cureh' and name not in ('wings', 'bell', 'boulders') else 1.2
    cyl(R, .46, -1.14, mat(BLK, 0, .14, 1), .07, R * .94); cyl(R + .012, .035, -1.34, s.edge(), .014); cyl(R * .94, .03, -.9, s.edge(), .012)
    if t in 'lm': cyl(R + .012, .03, -.97, s.edge(), .012)
    text(num, .38 if len(num) < 4 else .31, .012, .004, light(mixc(s.g, (1, 1, 1), .72), 1.05 + .3 * k), (0, -1.13, R), 'Inter-Bold.otf', 1); go(path)

if __name__ == '__main__':
    out, res, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); os.makedirs(out, exist_ok=True)
    for j in sys.argv[4:]:
        n, t, num = j.split(':')
        try: medal(n, t, num, res, spp, f'{out}/{n}-{t}.png')
        except Exception: import traceback; traceback.print_exc()
