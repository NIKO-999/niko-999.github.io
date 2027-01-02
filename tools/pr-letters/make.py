"""The letters the PR medals are cut from: P and R, the figures and the few letters a weight is written in,
out of Inter Black (and P and R leaning, out of Inter Black Italic), as flat outlines one cap tall.

    python3 tools/pr-letters/make.py            prints PB_G, the table in lift/index.html

Every outline is drawn IN by the width of its chamfer (.04 of a cap, .022 for a stripe), and the medal's own
bevel brings it back out to the letter's true edge: cutting the face in afterwards folded it over itself at
the corners. A curve is a point every 4.5 degrees on P and R and every 6 on the small ones, under the 6.3 at
which the look draws a line between two faces, so a bowl is smooth. Figures are thousandths of a cap."""
import json, math, sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen
from shapely.geometry import Polygon, box
D = '/usr/share/fonts/opentype/inter/'
BV, BS = .04, .022
def flat(font, ch, step):
    gs = font.getGlyphSet(); name = font.getBestCmap()[ord(ch)]; pen = RecordingPen(); gs[name].draw(pen)
    cap = font['OS/2'].sCapHeight; out = []; cur = []; p0 = None
    def ang(u, v):
        d = math.hypot(*u) * math.hypot(*v)
        return 0 if d < 1e-6 else math.acos(max(-1, min(1, (u[0] * v[0] + u[1] * v[1]) / d)))
    for op, a in pen.value:
        if op == 'moveTo': cur = [a[0]]; p0 = a[0]
        elif op == 'lineTo': cur.append(a[0]); p0 = a[0]
        elif op == 'curveTo':
            p1, p2, p3 = a; n = max(1, math.ceil(math.degrees(ang((p1[0] - p0[0], p1[1] - p0[1]), (p3[0] - p2[0], p3[1] - p2[1]))) / step))
            for k in range(1, n + 1):
                t = k / n; m = 1 - t
                cur.append((m ** 3 * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t ** 3 * p3[0], m ** 3 * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t ** 3 * p3[1]))
            p0 = p3
        elif op in ('closePath', 'endPath'):
            if len(cur) > 2:
                if cur[0] == cur[-1]: cur = cur[:-1]
                out.append([(x / cap, y / cap) for x, y in cur])
            cur = []
    return out, gs[name].width / cap
def thin(c, m=.007):
    o = [c[0]]
    for q in c[1:]:
        if math.hypot(q[0] - o[-1][0], q[1] - o[-1][1]) >= m: o.append(q)
    if len(o) > 3 and math.hypot(o[0][0] - o[-1][0], o[0][1] - o[-1][1]) < m: o.pop()
    return o
def whole(c):
    c = sorted(c, key=lambda q: -abs(Polygon(q).area)); return Polygon(c[0], c[1:])
def inset(poly, d):
    g = poly.buffer(-d, join_style=2, mitre_limit=3.0); out = []
    for q in ([g] if g.geom_type == 'Polygon' else list(g.geoms)):
        if q.area < 1e-4: continue
        out.append([thin(list(q.exterior.coords)[:-1])] + [thin(list(h.coords)[:-1]) for h in q.interiors])
    return out
def ints(c): return [int(round(v * 1000)) for p in c for v in p]
def table():
    J = {'b': {}, 'i': {}, 's': {}}
    up, it = TTFont(D + 'Inter-Black.otf'), TTFont(D + 'Inter-BlackItalic.otf')
    for ch in 'PR0123456789.KGLBES':
        c, a = flat(up, ch, 4.5 if ch in 'PR' else 6); parts = inset(whole(c), BV); assert len(parts) == 1, ch
        J['b'][ch] = [int(round(a * 1000))] + [ints(x) for x in parts[0]]
    for ch in 'PR':
        c, a = flat(it, ch, 4.5); parts = inset(whole(c), BV); assert len(parts) == 1, ch
        J['i'][ch] = [int(round(a * 1000))] + [ints(x) for x in parts[0]]
        # the two letters in seven stripes, as the old computer logos were
        c, a = flat(up, ch, 4.5); poly = whole(c); n = 7; gap = .034; rows = []
        for k in range(n):
            g = poly.intersection(box(-1, k / n + gap / 2, 3, (k + 1) / n - gap / 2))
            rows.append([[ints(x) for x in pc] for q in ([g] if g.geom_type == 'Polygon' else list(g.geoms)) if q.area > 1e-4 for pc in inset(q, BS)])
        J['s'][ch] = rows
    return J
if __name__ == '__main__':
    s = json.dumps(table(), separators=(',', ':')); s = s.replace('"', '') if 0 else s
    print(s)
