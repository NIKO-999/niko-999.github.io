"""THE ICON TAKEN APART, for the end of the film, where two phones become its two plates: the tile with no mark on it (tile.png), and the outlines of the left plate, the right plate and the bar between them (mark.json), as parts of the tile's width from its middle, 180 points each, evenly spaced and starting from the top.
     python3 mark.py work/plw/img"""
import sys, json, os, numpy as np
from PIL import Image
def gf(m, s):
    """a soft blur, by way of the frequencies, with the edge carried on past itself"""
    p = int(s * 4) + 1; m = np.pad(m, p, mode='edge')
    for k in (0, 1): f = np.fft.rfftfreq(m.shape[k]); g = np.exp(-2 * (np.pi * s * f) ** 2); m = np.moveaxis(np.fft.irfft(np.fft.rfft(np.moveaxis(m, k, -1), axis=-1) * g, n=m.shape[k], axis=-1), -1, k)
    return m[p:-p, p:-p]
OUT = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../ios-wrapper/assets/icons/AppIcon-Ember.png'); B = 1024
a = np.asarray(Image.open(R).convert('RGB').resize((B, B), Image.LANCZOS)).astype(np.float32); lum = a.min(2); mark = lum > 175; hard = gf((lum > 110).astype(np.float32), 4) > .02
bg = a.copy(); w = (~hard).astype(np.float32)
for s in (80, 40, 18):
    f = np.stack([gf(bg[..., c] * w, s) for c in range(3)], 2) / np.maximum(gf(w, s), 1e-4)[..., None]; bg[hard] = np.where(np.maximum(gf(w, s), 0)[..., None] > .02, f, bg)[hard]
bg = np.where(gf(hard.astype(np.float32), 7)[..., None] > .02, np.stack([gf(bg[..., c], 8) for c in range(3)], 2), bg); Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS).save(OUT + '/tile.png')
xx = np.arange(B) / B * 512; yy = xx[:, None]; bar = (yy < 266) & (yy > 205) & (np.minimum(xx, 512 - xx)[None, :] > 188 + (yy - 212) * .34)
def outline(m):
    """round the edge of a shape, one step at a time, then 180 points evenly along it"""
    ys, xs = np.nonzero(m); y = ys.min(); x = xs[ys == y].min(); D = [(0, -1), (-1, -1), (-1, 0), (-1, 1), (0, 1), (1, 1), (1, 0), (1, -1)]; P = [(x, y)]; d = 4; p = (y, x)
    for _ in range(20000):
        for k in range(8):
            e = (d + 5 + k) % 8; q = (p[0] + D[e][0], p[1] + D[e][1])
            if 0 <= q[0] < B and 0 <= q[1] < B and m[q]: break
        p = q; d = e; P.append((q[1], q[0]))
        if q == (y, x) and len(P) > 20: break
    P = np.array(P, float); k = 9; K = np.ones(k) / k; P = np.stack([np.convolve(np.r_[P[-k:, i], P[:, i], P[:k, i]], K, 'same')[k:-k] for i in (0, 1)], 1); s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; u = np.linspace(0, s[-1], 181)[:-1]
    return [[round(float((np.interp(v, s, P[:, 0]) + .5) / B - .5), 5), round(float((np.interp(v, s, P[:, 1]) + .5) / B - .5), 5)] for v in u]
half = np.arange(B)[None, :] < B // 2
json.dump({'l': outline(mark & half & ~bar), 'r': outline(mark & ~half & ~bar), 'bar': outline(mark & bar)}, open(OUT + '/mark.json', 'w'))
