"""The three ads on the move, 30 frames a second. python film.py <crossed|colours|pair> <every> <offset> [frame ...]   frames go to cut/<ad>/
   The words come from words.js, the phones from turn.py and phone.py, and what happens on their screens is the real app, filmed by reel.js"""
import sys, os
from light import *
FPS = 30; W, H = 1080, 1920
lim = lambda x: min(1., max(0., x))
ease = lambda x, p=3.3: 1 - (1 - lim(x)) ** p
io = lambda x: (4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2) if 0 < x < 1 else lim(x)
LEN = {'crossed': 8.6, 'colours': 8.1, 'pair': 8.4}

def cached(f, n=6):
    m = {}
    def g(*a):
        if a not in m:
            if len(m) >= n: m.pop(next(iter(m)))
            m[a] = f(*a)
        return m[a]
    return g
npy = cached(lambda p: np.load(p).astype(np.float32), 3)
page = cached(lambda ad: words(ad, 'story', W, H), 3)

def dab(a, x, y, v):
    """a fingertip on the glass: it lands, presses, and goes. v is 0 to 1"""
    if v <= 0: return
    k = a.shape[1] / 402; r = (25 - 5 * v) * k; X, Y = x * k, y * k; R = int(r + 3); x0, y0 = int(X) - R, int(Y) - R; g = np.mgrid[0:2 * R, 0:2 * R]; x1, y1 = max(0, -x0), 0; w = min(2 * R, a.shape[1] - x0)
    d = np.hypot(g[1] + x0 + .5 - X, g[0] + y0 + .5 - Y); c = np.clip(r - d, 0, 1) * (.34 + .24 * np.clip((d - r + 3.2 * k) / (2 * k), 0, 1)) * v; s = a[y0:y0 + 2 * R, x0:x0 + w, :3]; s += (1 - s) * c[:, :w, None]
def clip(name, f):
    """one frame of the filmed app, with the finger that did it"""
    n = {'session': 192, 'trend': 96}[name]; f = int(max(0, min(n - 1, f))); a = load(f'film/{name}/{f:03d}.png')[..., :3].copy()
    for t in json.load(open(f'film/{name}/taps.json')):
        d = f - t['f']; v = lim((d + 9) / 7) if d <= 0 else 1 - lim(d / 8)
        if -9 < d < 8: dab(a, t['x'], t['y'], io(v))
    return screen(a, 'bar-dark.png')
clips = cached(clip, 3)

def compose(r, Q, scr, s, cx, cy, gloss=.12, ss=2, shift=None, bloom=1.):
    """the 3D frame and the screens drawn straight onto the page at twice its size, then halved, so the words on the phone stay sharp"""
    h0, w0 = r.shape[:2]; tx, ty = cx - s * w0 / 2, cy - s * h0 / 2; sh = shift or [(0, 0)]; m = r[..., 3]
    xs = np.where(m.max(0) > .003)[0]; ys = np.where(m.max(1) > .003)[0]
    x0 = int(max(0, tx + s * xs[0] + min(d[0] for d in sh) - 3)); x1 = int(min(W, tx + s * xs[-1] + max(d[0] for d in sh) + 5)); y0 = int(max(0, ty + s * ys[0] + min(d[1] for d in sh) - 3)); y1 = int(min(H, ty + s * ys[-1] + max(d[1] for d in sh) + 5))
    out = np.zeros((H, W, 4), np.float32)
    if x1 - x0 < 2 or y1 - y0 < 2: return out
    w, h = (x1 - x0) * ss, (y1 - y0) * ss; acc = np.zeros((h, w, 4), np.float32); n = max(len(sh), len(Q))
    for k in range(n):
        dx, dy = sh[min(k, len(sh) - 1)]; q = Q[min(k, len(Q) - 1)]
        if k < len(sh) or k == 0:
            b = cv2.warpAffine(r, np.array([[s * ss, 0, ss * (s * .5 + tx + dx - x0) - .5], [0, s * ss, ss * (s * .5 + ty + dy - y0) - .5]], np.float32), (w, h), flags=cv2.INTER_LINEAR); body = b
        c = body.copy()
        for i, z in enumerate(scr):
            if q[i] is None: continue
            z = warp(z, [((s * p[0] + tx + dx - x0) * ss, (s * p[1] + ty + dy - y0) * ss) for p in q[i]], w, h, 1); a = z[..., 3:]
            c[..., :3] = c[..., :3] * (1 - a * (1 - gloss)) + z[..., :3] * .97 * bloom; c[..., 3:] = np.maximum(c[..., 3:], a)
        acc += c / n
    out[y0:y1, x0:x1] = cv2.resize(acc, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA); return out
def dense(Q, sh=None, step=3.):
    """the five moments of a blurred frame, filled in until no two are more than a few pixels apart, so fast things smear and never double"""
    sh = sh or [(0, 0)] * len(Q); n = len(Q); far = 0
    for i in range(len(Q[0])):
        if Q[0][i] and Q[-1][i]: far = max(far, max(np.hypot(a[0] + sh[0][0] - b[0] - sh[-1][0], a[1] + sh[0][1] - b[1] - sh[-1][1]) for a, b in zip(Q[0][i], Q[-1][i])))
    far = max(far, np.hypot(sh[0][0] - sh[-1][0], sh[0][1] - sh[-1][1])); m = int(min(21, max(3, np.ceil(far / step))))
    if n == 1: return Q, sh[:1]
    U = [(k + .5) / m * (n - 1) for k in range(m)]; P, S = [], []
    for u in U:
        a = min(n - 2, int(u)); v = u - a; S.append(tuple(sh[a][j] * (1 - v) + sh[a + 1][j] * v for j in (0, 1)))
        P.append([None if Q[a][i] is None or Q[a + 1][i] is None else [[p[j] * (1 - v) + q[j] * v for j in (0, 1)] for p, q in zip(Q[a][i], Q[a + 1][i])] for i in range(len(Q[0]))])
    return P, S
def last(name): return npy(f'3d/{name}.npy'), [json.load(open(f'3d/{name}.json'))]
def turned(d, i): return npy(f'3d/{d}/{i:03d}.npy'), json.load(open(f'3d/{d}/{i:03d}.json'))
def fade(a, b, u): return a if u <= 0 else b if u >= 1 else a * (1 - u) + b * u

BG = {}
def crossed_at(f):
    t = f / FPS
    if 'a' not in BG: BG['a'] = ramp(W, H, [(0, '#f9f8f6'), (.55, '#f8f7f5'), (1, '#f1eff2')])
    i = f - 75; bg = BG['a']; place = (.612 * W, 1798)
    if i >= 0:
        scr = [clips('session', f - 113)]
        def still():
            r, Q = last('ta'); return compose(r, Q, scr, 1.13 * 1000 / r.shape[1], *place)
        if i < 37:
            r, Q = turned('rise', i); off = lambda u: 720 * (1 - ease((i + (u - .5) * .5) / FPS / 1.25)); Q, sh = dense(Q, [(0, off(u)) for u in (0, .25, .5, .75, 1)]); l = compose(r, Q, scr, 1.13 * 1000 / r.shape[1], *place, shift=sh, ss=1 if len(sh) > 9 else 2)
            if i > 31: l = fade(l, still(), (i - 31) / 6)
        else: l = still()
        bg = add(bg, shade(l, -14, 40, 60, .30, '#5d5470')); bg = over(bg, l)
    a = load(f'w/film/{min(111, f):03d}.png'); a[..., :3] *= a[..., 3:]; return lay(shoulder(bg), a)

X, OPEN = 40, 40
def pair_at(f):
    n = int(LEN['pair'] * FPS); g = min(f, n - 1 - f)
    if 'p' not in BG: BG['p'] = ramp(W, H, [(0, '#d8d8da'), (.34, '#ebebed'), (.62, '#f1f1f2'), (.78, '#e6e6e8'), (1, '#d3d3d6')])
    scr = [clips('session', f - 42), clips('trend', f - 90)]
    def still():
        r, Q = last('pair'); return compose(r, Q, scr, .885 * 1080 / r.shape[1], .5 * W, 1090)
    if g < OPEN:
        r, Q = turned('open', g); Q, _ = dense(Q); l = compose(r, Q, scr, .885 * 1080 / r.shape[1], .5 * W, 1090, ss=1 if len(Q) > 9 else 2)
        if g > 33: l = fade(l, still(), (g - 33) / 7)
    else: l = still()
    return lay(shoulder(over(BG['p'], l)), page('pair'))

SIX = [('violet-dark-rest', '#8b4de6'), ('violet-dark-badges-Legendary', '#bd8017'), ('ember-dark-trend', '#d4481c'), ('pink-light-cal', '#d0407f'), ('teal-light-lib', '#12817b'), ('solvas-light-home', '#3f7a35')]
def lab(h): c = hexl(h); M = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]]); return np.array([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]]) @ np.cbrt(M @ c)
def unlab(L): q = np.array([[1, .3963377774, .2158037573], [1, -.1055613458, -.0638541728], [1, -.0894841775, -1.291485548]]) @ L; return np.clip(np.array([[4.0767416621, -3.3077115913, .2309699292], [-1.2684380046, 2.6097574011, -.3413193965], [-.0041960863, -.7034186147, 1.707614701]]) @ q ** 3, 0, 1).astype(np.float32)
def blend(a, b, u):
    """one colour into the next round the wheel, the short way, so it never goes through mud"""
    p, q = lab(a), lab(b); cp, cq = np.hypot(p[1], p[2]), np.hypot(q[1], q[2]); hp, hq = np.arctan2(p[2], p[1]), np.arctan2(q[2], q[1]); d = (hq - hp + np.pi) % (2 * np.pi) - np.pi; h = hp + d * u; c = cp + (cq - cp) * u
    return unlab(np.array([p[0] + (q[0] - p[0]) * u, c * np.cos(h), c * np.sin(h)]))
def flat(i):
    r = phone('3d/flat', [app(SIX[i][0])], quads('flat'), gloss=.12); s = cv2.GaussianBlur(cv2.copyMakeBorder(r[..., 3], 260, 260, 260, 260, cv2.BORDER_CONSTANT), (0, 0), 62); return r, s[::4, ::4].copy()
flats = cached(flat, 6)
def tall(d): return 400 + 350 * np.exp(-(.908 * abs(d)) ** 1.3)
def row(c, bg, ss, y=1180):
    """the phones when c is in the middle: 1.5 is halfway from the second to the third. Each keeps its size for how near it is, and the gaps between them never change"""
    b = int(np.floor(c)); ids = list(range(b - 3, b + 5)); hs = [tall(i - c) for i in ids]; ws = [h * PW_ for h in hs]; x = [0.]
    for k in range(1, len(ids)): x.append(x[-1] + (ws[k - 1] + ws[k]) / 2 + 16)
    u = c - b; mid = x[3] * (1 - u) + x[4] * u; order = sorted(range(len(ids)), key=lambda k: -abs(ids[k] - c)); L = []
    for k in order:
        X0 = 540 + x[k] - mid
        if -ws[k] < X0 + 0 and X0 < W + ws[k]: L.append((flats(ids[k] % 6), X0, hs[k]))
    for (r, s), X0, h in L:
        z = h / (r.shape[0] * FH); k = z * 4; sh, sw = s.shape
        a = cv2.warpAffine(s, np.array([[k, 0, X0 - k * sw / 2 + k * .5 - .5], [0, k, y + 26 - k * sh / 2 + k * .5 - .5]], np.float32), (W, H), flags=cv2.INTER_LINEAR)[..., None] * .44; bg = bg * (1 - a) + SHADE * a
    for (r, s), X0, h in L: bg = over(bg, compose(r, [[None]], [None], h / (r.shape[0] * FH), X0, y, ss=ss))
    return bg
PW_ = .4827; FH = .9298; SHADE = hexl('#160626')
def colours_at(f):
    P = 1.35; T = f / FPS; still = lambda t: int(t // P) + io(((t % P) - .5) / (P - .5))
    c0, c1 = still(max(0, T - .25 / FPS)), still(T + .25 / FPS); c = still(T); i = int(np.floor(c)); u = c - i; tint = blend(SIX[i % 6][1], SIX[(i + 1) % 6][1], u)
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]; bg = np.broadcast_to(tint * (1 - .17 * np.clip((y - .62) / .38, 0, 1)), (H, W, 3)).astype(np.float32)
    n = 1 if c1 - c0 < .004 else 3 if c1 - c0 < .012 else 5 if c1 - c0 < .03 else 9
    im = row(c, bg, 2) if n == 1 else sum(row(c0 + (c1 - c0) * (k + .5) / n, bg, 1) for k in range(n)) / n
    return lay(shoulder(im), page('colours'))

AT = {'crossed': crossed_at, 'colours': colours_at, 'pair': pair_at}
if __name__ == '__main__':
    ad, n, k = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); os.makedirs(f'cut/{ad}', exist_ok=True)
    for f in ([int(x) for x in sys.argv[4:]] or range(k, int(round(LEN[ad] * FPS)), n)):
        cv2.imwrite(f'cut/{ad}/{f:04d}.png', cv2.cvtColor((np.clip(grain(AT[ad](f)), 0, 1) * 255 + .5).astype(np.uint8), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_PNG_COMPRESSION, 1])
