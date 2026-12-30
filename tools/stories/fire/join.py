"""Puts it together, a frame at a time: the dark part as rendered, then the fire, the icon, the name. python3 join.py <out> <w> <frame>... ('all')"""
import numpy as np, cv2, json, sys, os
exec(open('see.py').read().split('f=sorted')[0]); from fsee import KX, KC
OUT, W = sys.argv[1], int(sys.argv[2]); k_ = W / 1080; H = W * 16 // 9; cv2.setNumThreads(1); os.makedirs(OUT, exist_ok=True)
FIRE = np.load('fire.npy', mmap_mode='r'); NJ = json.load(open('name.json'))
ss = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
ez = lambda x: (lambda q: q * q * q * (q * (6 * q - 15) + 10))(np.clip(x, 0, 1))
enc = lambda y: np.where(y < .0031308, 12.92 * y, 1.055 * np.clip(y, 1e-6, 1) ** (1 / 2.4) - .055).astype(np.float32)
def pyr(fn, g):
    a = cv2.imread(fn, cv2.IMREAD_UNCHANGED); a = a[..., 0] if g and a.ndim == 3 else a; a = a.astype(np.float32) / (249 if g else 255); a = np.clip(a if g else a[..., 2::-1], 0, 1); L = [a]
    while L[-1].shape[0] > 200: L.append(cv2.resize(L[-1], None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA))
    return L
MK, GR = pyr('mark.png', True), pyr('ground.png', False)
NM, CS = [cv2.imread(n + '.png', cv2.IMREAD_UNCHANGED).astype(np.float32) / 255 for n in ('nm', 'cs')]
X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
def tex(L, u, v, S):
    """the icon's own space (u, v up) into a picture 3.2 wide; the size that is nearest above what is drawn"""
    i = 0
    while i < len(L) - 1 and L[i + 1].shape[0] >= 3.2 * S * 1.35: i += 1
    a = L[i]; n = a.shape[0]; return cv2.remap(a, (u / 3.2 + .5) * n - .5, (.5 - v / 3.2) * n - .5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
INK = np.array([251, 246, 255], np.float32) / 255
def lay(im, L, dx, dy, a=1, clip=None):
    """a layer made at twice the size; dx, dy where its corner goes, in pixels of 1080"""
    f = k_ / 2; q = cv2.warpAffine(L, np.float32([[f, 0, dx * k_], [0, f, dy * k_]]), (W, H), flags=cv2.INTER_AREA if f < .9 else cv2.INTER_LINEAR); al = q[..., 3:] * a
    if clip is not None: al = al * clip[..., None]
    return im * (1 - al) + q[..., 2::-1] * al
"""sparks: thrown up as it catches, a few after"""
R = np.random.default_rng(5); SP = []
for i in range(210):
    b = 10.06 + (R.random() ** 1.6) * .9 if i < 120 else 10.9 + R.random() * 5.2; late = i >= 120
    SP.append((b, R.uniform(.7, 1.9) if not late else R.uniform(.9, 1.7), R.uniform(-.78, .78), R.uniform(-.7, .7), R.uniform(-.45, .45) * (1 if late else 2.4), R.uniform(.7, 2.6) * (.55 if late else 1), R.uniform(1.4, 3.6) * (.8 if late else 1.15), R.random() * 6.28, R.uniform(2, 5)))
IC, GAP = 150, .2 * 138; nw = NJ['nm'][2]; TOT = IC + GAP + nw; X0 = (1080 - TOT) / 2; CY = 930
NX = X0 + IC + GAP; CSX, CSY = {'l': (NX + 5, 74), 'n': (NX + nw / 2 - NJ['cs'][2] / 2, 74), 'c': (540 - NJ['cs'][2] / 2, 86)}[os.environ.get('CS', 'l')]  # Coming soon stands right under the name, on request
def scale(t):
    a = np.log(416.); b = np.log(196.); c = np.log(IC / 3.2)
    return float(np.exp(a + (b - a) * ez((t - 11.15) / 1.75) + (c - b) * ez((t - 13.05) / 1.35)))
BX = sorted((int(n), b) for n, b in json.load(open('box.json')).items())
def edge_fade(f):
    """only the lit part was drawn: its edges fade away, or there is a faint straight line in the dark"""
    B = [np.interp(f, [n for n, _ in BX], [b[i] for _, b in BX]) for i in range(4)]; x, y = X / W, 1 - Y / H; q = np.ones((H, W), np.float32)
    for d, on in ((x - B[0], B[0] > .004), (B[1] - x, B[1] < .996), ((y - B[2]) * 1.78, B[2] > .004), ((B[3] - y) * 1.78, B[3] < .996)):
        q = q * (ss(d / .17) if on else 1)
    return q[..., None].astype(np.float32)
def frame(f):
    t = f / 30
    if f < 300:
        fn = f'{SRC}/{f:04d}.exr'
        if not os.path.exists(fn): return np.zeros((H, W, 3), np.float32)
        m = rd(fn)
        if m.shape[1] != W: m = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA if m.shape[1] > W else cv2.INTER_CUBIC)
        m = m * edge_fade(f)
        b = sum(k * cv2.GaussianBlur(m, (0, 0), q * k_) for k, q in ((.35, 6), (.22, 22), (.12, 70))); y = 1 - np.exp(-1.25 * np.maximum(0, m + b)); return enc(y.mean(-1, keepdims=True) * np.array([1, 1, 1], np.float32)) * (1 - ss((t - 9.62) / .2))
    S = scale(t) * k_; out = ez((t - 13.15) / 1.35); cx = (540 + (X0 + IC / 2 - 540) * out) * k_; cy = (960 + (CY - 960) * ez((t - 11.15) / 3.2)) * k_
    u, v = (X - cx) / S, (cy - Y) / S
    # it moves like a flame: a wave climbs it, more at the tips, nearly still once it is the icon
    am = .062 * ss((t - 10.15) / .5) - .028 * ss((t - 11.6) / 1.2) - .014 * ss((t - 13.2) / 1.2); hh = np.clip((v + .25) / 1.3, 0, 1.6) ** 1.5
    dx = am * hh * (.62 * np.sin(6.283 * (v * .62 - t * 1.25)) + .38 * np.sin(6.283 * (v * 1.35 - t * 2.15) + 1.3)); dy = am * .55 * hh * np.sin(6.283 * (t * 1.7) + u * 2.2); um, vm = (u + dx).astype(np.float32), (v + dy).astype(np.float32); u, v = u.astype(np.float32), v.astype(np.float32)
    T = cv2.GaussianBlur(FIRE[f - 300].astype(np.float32), (0, 0), 1.35); T = cv2.remap(T, (um + 1.7) * 200, (3.0 - vm) * 200, cv2.INTER_CUBIC if S > 200 else cv2.INTER_AREA if False else cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0); T = np.maximum(0, T)
    mk = tex(MK, um, vm, S); tile = ss((t - 11.5) / 1.35)
    # the ground, lit from the bottom up by the fire standing in it
    r = .72; q = np.sqrt(np.maximum(np.abs(u) - (1.6 - r), 0) ** 2 + np.maximum(np.abs(v) - (1.6 - r), 0) ** 2) - r; q = q + np.minimum(np.maximum(np.abs(u) - (1.6 - r), np.abs(v) - (1.6 - r)), 0); box = np.clip(.5 - q * S, 0, 1)
    rise = ss((tile * 5.0 - (v + 1.75)) / 1.5); fl = 1 + .05 * np.sin(t * 13.1) + .04 * np.sin(t * 21.7 + 1); im = np.zeros((H, W, 3), np.float32)
    gone = 1 - ss((t - 11.5) / 1.5)  # the fire outside the icon goes as the icon closes round it
    hot = np.stack([np.interp(T, KX, KC[:, i]) for i in range(3)], -1).astype(np.float32); hot *= (box * (.62 + .38 * gone) + (1 - box) * gone)[..., None]
    sm = cv2.resize(hot * (1 - mk[..., None] * .5), (W // 4, H // 4), interpolation=cv2.INTER_AREA); gl = sum(k * cv2.GaussianBlur(sm, (0, 0), max(.6, z * S / 416 / 4)) for k, z in ((.22, 14), (.15, 46), (.08, 150))); gl = cv2.resize(gl, (W, H), interpolation=cv2.INTER_LINEAR)
    lin = hot * (1 - np.exp(-(T / .05) ** 2))[..., None] + gl
    if tile > 0:
        g = tex(GR, u, v, S) * fl; rimy = np.clip(1 - np.abs(q * S + 1.0) / 1.1, 0, 1) * box * (.10 + .10 * np.clip(-v, -1, 1)); im = g * (box * rise)[..., None] + (rimy * rise)[..., None] * np.array([1, .72, .6], np.float32)
        halo = np.exp(-np.maximum(q, 0) / .55) * (1 - box) * .10 * tile * fl; im = im + halo[..., None] * np.array([1, .30, .12], np.float32)
    fire = enc(1 - np.exp(-1.1 * lin)); im = 1 - (1 - np.clip(im, 0, 1)) * (1 - fire)
    # the mark: dark glass that goes white-hot from the bottom, then the icon's own white
    e = t - 10; line = -1.25 + 2.7 * ss(e / .62) + .07 * np.sin(u * 7 + t * 9) + .05 * np.sin(u * 17 - t * 6); lit = ss((line - v) / .20); ed = np.exp(-((line - v - .08) / .13) ** 2) * (1 - ss((e - .5) / .4))
    heat = np.array([1, .93, .90], np.float32); wob = .55 * (1 - ss((t - 11.4) / 1.6)) * ss(e / .5) * (.5 + .5 * np.sin(6.283 * (v * .9 - t * 1.6) + 2.2 * np.sin(u * 3 + t * 3)))
    c = INK * ss((t - 11) / 2) + heat * (1 - ss((t - 11) / 2)); c = c[None, None] * (1 - wob[..., None]) + np.array([1, .80, .66], np.float32) * wob[..., None]; c = c * (1 - ed[..., None]) + np.array([1, .52, .26], np.float32) * ed[..., None]; a = (mk * lit)[..., None]; im = im * (1 - mk[..., None]) + im * mk[..., None] * (1 - lit[..., None]) * .55 + c * a
    # its rim takes the colour of the fire round it, softly, and gives it back as the icon forms
    bl = cv2.GaussianBlur(mk, (0, 0), .05 * S); rm_ = mk * (1 - ss((bl - .5) / .42)) * ss((e - .2) / .4) * (1 - ss((t - 11.5) / 1.4)) * ss((v + 1.1) / 1.4); im = im * (1 - .55 * rm_[..., None]) + np.array([1, .60, .33], np.float32) * (.55 * rm_)[..., None]
    # sparks
    sp = np.zeros((H, W), np.float32)
    for b, li, x0, y0, vx, vy, sz, ph, wq in SP:
        a = t - b
        if not 0 <= a < li: continue
        dr = (1 - np.exp(-1.1 * a)) / 1.1; px = x0 + vx * dr + .10 * np.sin(ph + a * wq) * a; py = y0 + .25 + vy * dr + .28 * a; z = max(S, 150 * k_); sx, sy = cx + px * z, cy - py * z; br = min(1, a / .06) * (1 - a / li) ** 1.4 * (.75 + .25 * np.sin(ph + a * 31)); s = sz * k_ * (.6 + .4 * min(1, S / (416 * k_)) + .15)
        i0, i1, j0, j1 = int(sy - 7 * s), int(sy + 7 * s) + 2, int(sx - 7 * s), int(sx + 7 * s) + 2
        if i0 < 0 or j0 < 0 or i1 > H or j1 > W: continue
        d2 = (X[i0:i1, j0:j1] - sx) ** 2 + (Y[i0:i1, j0:j1] - sy) ** 2; sp[i0:i1, j0:j1] += br * (np.exp(-d2 / (2 * (s * .55) ** 2)) + .16 * np.exp(-d2 / (2 * (s * 2.4) ** 2)))
    sp = sp * (1 - .9 * mk); im = 1 - (1 - np.clip(im, 0, 1)) * (1 - np.clip(sp[..., None] * np.array([1, .50, .24], np.float32) + np.clip(sp[..., None] - .6, 0, 1) * .5, 0, 1))
    # the instant it catches, light goes everywhere, once, and softly
    fsh = ss(e / .06) * np.exp(-max(0, e - .06) / .22); im = im + (fsh * .34 * np.exp(-((X - cx) ** 2 + (Y - cy - .95 * S) ** 2) / (2 * (.62 * S) ** 2)))[..., None] * np.array([1, .36, .13], np.float32)
    if out > 0:
        x1 = X0 + IC + GAP; off = -(nw + GAP + 20) * (1 - out); clip = np.clip((X - cx) / (6 * k_), 0, 1); cov = 1 - box * rise; im = lay(im, NM, x1 + off - NJ['nm'][0], CY - NJ['nm'][1] - NJ['nm'][3] / 2, ss(out / .25), clip * cov)
    o3 = ss((t - 14.7) / .9)
    if o3 > 0: im = lay(im, CS, CSX - NJ['cs'][0], CY + CSY - NJ['cs'][1] + 10 * (1 - ez((t - 14.7) / 1.1)), o3)
    return np.clip(im, 0, 1) * (1 - ss((t - 16.75) / .65))
SRC = os.environ.get('SRC', 'full'); DT_ = np.random.default_rng(1).uniform(-.5, .5, (H, W, 1)).astype(np.float32)
if __name__ == '__main__':
    fr = range(0, 525) if sys.argv[3] == 'all' else [int(x) for x in sys.argv[3:]]
    if 'PART' in os.environ: a, n = map(int, os.environ['PART'].split('/')); fr = list(fr)[a::n]
    for f in fr:
        fn = f'{OUT}/{f:04d}.png'
        if sys.argv[3] == 'all' and os.path.exists(fn): continue
        y = frame(f) * 255 + np.roll(DT_, f * 37, 0) * 1.3; cv2.imwrite(fn, np.clip(y + .5, 0, 255).astype(np.uint8)[..., ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 2])
