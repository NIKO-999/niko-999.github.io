"""The whole film: python3 film.py <out> <w> <samples> all | <frame>..."""
import sys, os, json, numpy as np, cv2, math
from card import Card; from scene import *; import scene; from tone import tone
OUT, W, N = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); H = W * 16 // 9; K = W / 1080; os.makedirs(OUT, exist_ok=True); cv2.setNumThreads(1); FN = int(END * 30)
NJ = json.load(open('name.json')); NM, CS = [cv2.imread(n + '.png', cv2.IMREAD_UNCHANGED).astype(np.float32) / 255 for n in ('nm', 'cs')]
PD = 360; ga = cv2.GaussianBlur(cv2.copyMakeBorder(NM[..., 3], PD, PD, PD, PD, cv2.BORDER_CONSTANT), (0, 0), 110) * .62  # the soft light behind the name, smooth all the way out
GL = np.dstack([np.full(ga.shape, v, np.float32) for v in (.21, .42, 1.)] + [ga]); GAP = .2 * 200; nw = NJ['nm'][2]; X0 = (1080 - (IC + GAP + nw)) / 2; LOCK['cx'] = X0 + IC / 2 - 540; CY = LOCK['cy']; X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
"""the drawing: every line on the card, when it starts and how long it takes"""
G = {k: [np.array(c) for c in v] for k, v in json.load(open('geo.json')).items()}; LN = []
def path(p, t0, d, a=.8, w=1., shut=True, both=False):
    p = np.array(p, float); p = np.r_[p, p[:1]] if shut else p; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; n = max(2, int(s[-1] / .006)); q = np.linspace(0, s[-1], n); LN.append((np.stack([np.interp(q, s, p[:, i]) for i in (0, 1)], 1), t0, d, a, w, both))
def rrect(hw, hh, r):
    o = []
    for cx, cy, a in ((hw - r, hh - r, 0), (-hw + r, hh - r, 90), (-hw + r, -hh + r, 180), (hw - r, -hh + r, 270)): o += [(cx + r * math.cos(math.radians(a + k * 7.5)), cy + r * math.sin(math.radians(a + k * 7.5))) for k in range(13)]
    return o
seg = lambda x0, y0, x1, y1, t0, d, a=.45, w=.8: path([(x0, y0), (x1, y1)], t0, d, a, w, False)
B = T_CUT
path(rrect(.5, .78, .075), B + .05, 1.15, .95, 1.25)
for i, c in enumerate(G['mk']): path(c, B + .75, 1.15, .95, 1.2)
FR = np.load('front.npy')[..., 0]
for k in range(1, 12):  # the rings inside it, one after another
    cs, _ = cv2.findContours((FR > k * .0098).astype(np.uint8), cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    for c in cs:
        c = c[:, 0].astype(float)
        if len(c) < 60: continue
        for _ in range(3): c = (np.roll(c, 2, 0) + np.roll(c, 1, 0) + c + np.roll(c, -1, 0) + np.roll(c, -2, 0)) / 5
        path(np.stack([c[:, 0] / 2048 - .5, .78 - c[:, 1] / 2048], 1), B + 1.45 + .07 * k, .75, .34, .7)
for i, c in enumerate(G['nm']): path(c, B + 1.35 + .07 * i, .85, .85, 1.1)
for i, c in enumerate(G['sm']): path(c, B + 1.9 + .010 * i, .35, .85, .7)
for s in (-1, 1):
    seg(-.62, s * .78, .62, s * .78, B + .35, .7, .22); seg(s * .5, -.92, s * .5, .92, B + .45, .7, .22); seg(s * .405, -.86, s * .405, .86, B + .6, .8, .13)
    for u in (-1, 1): seg(s * .56, u * .84, s * .60, u * .84, B + .3, .2, .6); seg(s * .56, u * .84, s * .56, u * .88, B + .3, .2, .6)
seg(-.5, .885, .5, .885, B + .7, .6, .5); seg(-.5, .87, -.5, .90, B + .7, .2, .6); seg(.5, .87, .5, .90, B + 1.1, .2, .6); seg(.605, -.78, .605, .78, B + .9, .7, .5); seg(.59, -.78, .62, -.78, B + .9, .2, .6); seg(.59, .78, .62, .78, B + 1.4, .2, .6)
seg(0, -.96, 0, .96, B + .5, .9, .12); seg(-.66, .385, .66, .385, B + .8, .7, .12)
for y in (.95, -.88): path([(.018 * math.cos(a), y + .018 * math.sin(a)) for a in np.linspace(0, 6.283, 24)], B + .5, .4, .7, .8); seg(-.034, y, .034, y, B + .5, .3, .7); seg(0, y - .034, 0, y + .034, B + .5, .3, .7)
gx, gy = np.meshgrid(np.arange(-16, 17) * .05, np.arange(-22, 23) * .05); DOT = np.stack([gx.ravel(), gy.ravel()], 1)
def proj(p, t):
    M, P, D, _ = pose(t); v = np.c_[p, np.full(len(p), .013)] @ M.T + P; return np.stack([W * (.5 + FOC * v[:, 0] / -v[:, 2]), H / 2 - W * FOC * v[:, 1] / -v[:, 2]], 1)
def wires(t):
    S = 2; c = np.zeros((H * S, W * S), np.uint8); hd = np.zeros_like(c); q = t - T_HIT; fade = 1 - ss((q - .1) / .55); br = .82 + .18 * ss((t - 6.1) / .35)
    if fade <= 0: return None
    pts = lambda z: np.round((z * S + S * .5 - .5) * 16).astype(np.int32)
    for p, t0, d, a, w, _ in LN:
        k = ss((t - t0) / d) if d > .3 else min(1, max(0, (t - t0) / d))
        if k <= 0: continue
        n = max(2, int(k * len(p))); z = pts(proj(p[:n], t)); lay_ = np.zeros_like(c) if False else c
        th = max(1, int(round(w * K * S * 1.05))); cv2.polylines(lay_, [z], False, int(255 * a * br * min(1, k * 6)), th, cv2.LINE_AA, 4)
        if .02 < k < .985: cv2.polylines(hd, [z[-max(2, int(.10 * len(p) * (1 - k) + 5)):]], False, int(255 * min(1, a * 1.3)), th + 1, cv2.LINE_AA, 4)
    dt = np.zeros_like(c); r = np.linalg.norm(DOT * [1, .8], axis=1); al = np.clip(1 - r / .92, 0, 1) ** .8 * np.array([ss((t - B - .1 - x * .9) / .5) for x in r]) * .42
    for z, a in zip(proj(DOT, t), al):
        if a > .02: cv2.circle(dt, tuple(int(v) for v in np.round((z * S + .5) * 16)), int(16 * 1.15 * K * S), int(255 * a), -1, cv2.LINE_AA, 4)
    f = lambda m: cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    l, h_, d_ = f(c), f(hd), f(dt); l = np.maximum(l, d_); gl = cv2.GaussianBlur(l, (0, 0), 5 * K) * .55 + cv2.GaussianBlur(h_, (0, 0), 4 * K) * 1.6 + cv2.GaussianBlur(h_, (0, 0), 14 * K) * 1.6
    keep = 1.
    if q > -.02:  # gone where the light has been
        c0 = proj(np.array([[0, .385]]), t)[0]; u = abs(proj(np.array([[.5, .385]]), t)[0] - c0)[0] / .5; dd = np.hypot((X - c0[0]) / u, (Y - c0[1]) / u * .92); ig = -.2 if q < 0 else 1.9 * (q / .95) ** 1.25; keep = np.clip((dd - ig + .02) / .08, 0, 1)
    return ((l * 1.12 + h_ * .8 + gl * .5) * fade * keep)[..., None]
def lay(im, L, dx, dy, a=1, clip=None):
    f = K / 2; q = cv2.warpAffine(L, np.float32([[f, 0, dx * K], [0, f, dy * K]]), (W, H), flags=cv2.INTER_AREA if f < .9 else cv2.INTER_LINEAR); al = q[..., 3:] * a
    if clip is not None: al = al * clip[..., None]
    return im * (1 - al) + q[..., 2::-1] * al
R = Card(W); DT = np.random.default_rng(1).uniform(-.5, .5, (H, W, 1)).astype(np.float32)
def frame(f):
    t = f / 30; still = t > T_NAME + 1.4; lit = t < T_CUT - .03 or t >= T_HIT - .03; al = np.zeros((H, W), np.float32)
    if lit:
        im, al = R.render(lambda q: state(t + (q - .5) / 60 * (0 if still else 1)), N if t < T_NAME else max(24, N // 2)); im = tone(im, W, 1 - .82 * ss((t - T_TURN - .7) / .8))
    else: im = np.zeros((H, W, 3), np.float32)
    if T_CUT <= t < T_HIT + .7:
        w = wires(t)
        if w is not None: im = 1 - (1 - np.clip(im, 0, 1)) * (1 - np.clip(w * np.array([1, .955, .93], np.float32), 0, 1))
    if t >= T_HIT: e = t - T_HIT; fl = ss(e / .05) * math.exp(-max(0, e - .05) / .16) * .30; c0 = proj(np.array([[0, .385]]), t)[0]; im = im + (fl * np.exp(-((X - c0[0]) ** 2 + (Y - c0[1]) ** 2) / (2 * (190 * K) ** 2)))[..., None] * np.array([1, .30, .10], np.float32)
    out = ez((t - T_NAME) / 1.25)
    if out > 0:
        x1 = X0 + IC + GAP; cx = (540 + LOCK['cx'] * out) * K; off = -(nw + GAP + 20) * (1 - out); clip = np.clip((X - cx) / (6 * K), 0, 1) * (1 - np.clip(al, 0, 1)); im = lay(im, GL, x1 + off - NJ['nm'][0] - PD / 2, CY - NJ['nm'][1] - NJ['nm'][3] / 2 - PD / 2, ss(out / .25), (lambda q: q * q * (3 - 2 * q))(np.clip((X - cx + 1.0 * IC * K) / (1.7 * IC * K), 0, 1)) * (1 - np.clip(al, 0, 1))); im = lay(im, NM, x1 + off - NJ['nm'][0], CY - NJ['nm'][1] - NJ['nm'][3] / 2, ss(out / .25), clip)
    o3 = ss((t - T_NAME - 1.15) / .9)
    if o3 > 0: im = lay(im, CS, X0 + IC + GAP + 200 * .045 - NJ['cs'][0], CY + 104 - NJ['cs'][1] + 10 * (1 - ez((t - T_NAME - 1.15) / 1.1)), o3)
    return np.clip(im, 0, 1) * (1 - ss((t - END + .72) / .62)) * ss((t + .02) / .5)
if __name__ == '__main__':
    fr = list(range(FN)) if sys.argv[4] == 'all' else [int(x) for x in sys.argv[4:]]
    if 'PART' in os.environ: a, n = map(int, os.environ['PART'].split('/')); fr = fr[a::n]
    for f in fr:
        fn = f'{OUT}/{f:04d}.png'
        if sys.argv[4] == 'all' and os.path.exists(fn): continue
        cv2.imwrite(fn, np.clip(frame(f) * 255 + np.roll(DT, f * 37, 0) * 1.3 + .5, 0, 255).astype(np.uint8)[..., ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 2])
