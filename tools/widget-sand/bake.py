#!/usr/bin/env python3
"""THE LOGO IN SAND ON THE LOCK SCREEN CARD, for the iPhone app's Live Activity.

A Live Activity cannot run our sand (it is a still picture that iOS draws), so the grains are made here once, as
see-through layers with no colour in them, and the card tints them in whatever app colour somebody has picked.

  python3 tools/widget-sand/bake.py

writes into ios-wrapper/native/LiftWidgets, three pixels a point:
  sand-done-a / -b   the whole logo: the coloured grains, and the pale ones that catch the light
  sand-cut-a / -b    the same logo coming apart, for a workout that was cut short
  sand-done-s / sand-cut-s   the shadow it stands on: the card is bright at its foot, and the gaps between the grains have to stay dark
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'ios-wrapper', 'native', 'LiftWidgets')
S = 3                       # pixels a point
W, H = 236, 160             # the logo's part of the card, in points: it hangs off the right edge
LOGO, CX, CY, TILT = .9, 140, 84, 0


def mask(q=4):
    """the emblem (tools/make-icons.js draws the same shape), q pixels a point"""
    im = Image.new('L', (W * q, H * q), 0); d = ImageDraw.Draw(im); a = np.radians(TILT)
    def P(x, y):
        x, y = x * LOGO, y * LOGO
        return ((CX + x * np.cos(a) - y * np.sin(a)) * q, (CY + x * np.sin(a) + y * np.cos(a)) * q)
    def cap(p0, p1, w):
        A, B = P(*p0), P(*p1); r = w * LOGO * q / 2
        d.line([A, B], fill=255, width=int(round(2 * r)))
        for c in (A, B): d.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=255)
    for ln in SHAPE:
        for p0, p1 in zip(ln[1][:-1], ln[1][1:]): cap(p0, p1, ln[0])
    return np.asarray(im) > 127


def curve(p, n=24):
    t = np.linspace(0, 1, n)[:, None]; p = np.array(p, float)
    return [tuple(v) for v in (1 - t) ** 3 * p[0] + 3 * (1 - t) ** 2 * t * p[1] + 3 * (1 - t) * t ** 2 * p[2] + t ** 3 * p[3]]


def plates(cx, cy, h, w, tilt):
    """one plate and its mirror"""
    a = np.radians(tilt); s, c = np.sin(a) * (h - w) / 2, np.cos(a) * (h - w) / 2
    return [[w, [(k * (cx + s), cy - c), (k * (cx - s), cy + c)]] for k in (-1, 1)]


SHAPE = []
BAR, OUTER, INNER = 19, (99, 18, 100, 36, 31), (80, 8, 60, 24, 25)


def grains(n, rs, sd, keep):
    """n places, none closer than its own size to the last: a cell each, so it is even without being a grid"""
    r = np.random.default_rng(sd); g = rs
    xs, ys = np.meshgrid(np.arange(0, W, g), np.arange(0, H, g)); xs, ys = xs.ravel().astype(float), ys.ravel().astype(float)
    xs += r.uniform(-.42, .42, xs.size) * g + g / 2; ys += r.uniform(-.42, .42, ys.size) * g + g / 2
    return xs, ys, r


def paint(size, P):
    """grains as soft little discs, drawn four times up; where two meet the brighter wins"""
    w, h = size; q = 4; big = Image.new('L', (w * S * q, h * S * q), 0); d = ImageDraw.Draw(big); k = S * q
    for i in np.argsort(P[3]):
        x, y, r, v = P[0][i], P[1][i], P[2][i], P[3][i]
        if v > .01: d.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=int(255 * min(1, v)))
    return np.asarray(big.resize((w * S, h * S), Image.BOX))


def save(name, a):
    im = Image.new('LA', (a.shape[1], a.shape[0]), 255); im.putalpha(Image.fromarray(a)); p = os.path.join(OUT, name + '@3x.png')
    im.save(p, optimize=True); print(name, im.size, os.path.getsize(p) // 1024, 'KB')


def logo(cut):
    q = 4; M = mask(q); D = nd.distance_transform_edt(M) / q; E = nd.distance_transform_edt(~M) / q
    top = np.minimum(D, 7.5); dome = nd.gaussian_filter(np.sqrt(np.clip(1 - (1 - top / 7.5) ** 2, 0, 1)) * 7.5, 1.4 * q)
    gy, gx = np.gradient(dome, 1 / q)
    nrm = np.stack([-gx, -gy, np.ones_like(gx) * .8]); nrm /= np.linalg.norm(nrm, axis=0)
    L = np.array([.52, -.62, .58]); L /= np.linalg.norm(L); lit = np.clip((nrm * L[:, None, None]).sum(0), 0, 1)
    out = [[], [], [], []]; hi = [[], [], [], []]
    def add(T, x, y, r, v):
        for t, z in zip(T, (x, y, r, v)): t.append(z)
    for sd, g in ((3, 1.25), (8, 1.5), (14, 1.9)):
        xs, ys, r = grains(0, g, sd + (20 if cut else 0), None)
        at = lambda F, x, y: F[np.clip((y * q).astype(int), 0, F.shape[0] - 1), np.clip((x * q).astype(int), 0, F.shape[1] - 1)]
        on, d, e, l = at(M, xs, ys), at(D, xs, ys), at(E, xs, ys), at(lit, xs, ys)
        # darker toward the foot on the left, as if the light were over the right shoulder
        slope = np.clip(.74 + .5 * (xs / W) - .34 * (ys / H), .5, 1.1)
        v = (.5 + .8 * l ** 1.4) * slope * r.choice([.42, .7, 1, 1.18], xs.size, p=[.16, .27, .4, .17]) * r.uniform(.9, 1.08, xs.size); rad = r.uniform(.42, .82, xs.size) * (g / 1.55) ** .5
        away = np.zeros(xs.size)
        if cut:
            # it comes apart from the left and the foot: past the line fewer and fewer stay, and those that go are carried off
            line = (xs * .86 - ys * .62 + 34) / 118 + r.normal(0, .1, xs.size); away = np.clip(1.06 - line, 0, 1) ** 1.25
            go = r.random(xs.size) < away * .97; far = r.exponential(1, xs.size) * 20 * away
            nx, ny = xs - go * far * 1.5 * r.uniform(.5, 1.2, xs.size), ys + go * (far * .42 * r.normal(.35, .8, xs.size))
            v = np.where(go, v * np.exp(-far / 26) * .85, v); rad = np.where(go, rad * r.uniform(.55, .95, xs.size), rad)
            keep = on & (~go | (r.random(xs.size) < .62))
        else:
            nx, ny, keep = xs, ys, on
        add(out, nx[keep], ny[keep], rad[keep], v[keep])
        # the loose ones round the edge
        near = ~on & (e < 9) & (r.random(xs.size) < .16 * np.exp(-e / 3.2) * (1.5 if xs is None else 1))
        add(out, xs[near], ys[near], rad[near] * .72, v[near] * .5 + .12)
        # the pale ones: on the lit side, and a few anywhere
        pk = keep & (r.random(xs.size) < np.clip((l - .6) * 1.1, .035, .5) * slope * .8)
        add(hi, nx[pk], ny[pk], rad[pk] * .9, np.clip((.2 + .75 * l[pk] ** 2) * slope[pk] * r.uniform(.6, 1.1, pk.sum()), 0, 1) * (np.exp(-away[pk] * 1.2)))
    J = lambda T: [np.concatenate(t) for t in T]
    A = J(out)
    # only where the grains are still thick: under a loose one it is a smudge
    thick = nd.gaussian_filter(paint((W, H), [A[0], A[1], A[2] * 1.5, (A[3] > .12) * 1.]).astype(float) / 255, 2.6 * S)
    under = nd.gaussian_filter(np.clip((thick - .42) * 2.6, 0, 1), .9 * S)
    # and nothing stops dead at the picture's own left edge
    edge = np.clip(np.arange(W * S) / (16. * S), 0, 1)[None, :]
    return (paint((W, H), A) * edge).astype(np.uint8), (paint((W, H), J(hi)) * edge).astype(np.uint8), (np.clip(under * edge, 0, 1) * 255).astype(np.uint8)


if __name__ == '__main__':
    # tools/make-icons.js: the bar, the two inner plates and the two outer ones
    SHAPE.append([BAR, curve([(-92, 6), (-56, -26), (56, -26), (92, 6)])])
    for p in ((59, -6, 150, 42, 20), OUTER, INNER): SHAPE.extend(plates(*p))
    for nm, c in (('done', 0), ('cut', 1)):
        for k, im in zip('abs', logo(c)): save('sand-%s-%s' % (nm, k), im)
