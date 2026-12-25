"""THE PLANS COME OUT OF THE PHONE AND GO ROUND IT, on request: the second half of the favourite ad (SAYS=plans, see site.js), as the website mock-up has it.
   The phone swings upright into the middle (swing.py), the app's own Training plans screen slides up on it, and four posters leave its deck, one a beat, each from where it stood on the glass. They are the four the website shows, no two lighting the same muscle.
   The posters are cut out of the app (plans.js) and are placed in the phone's own space with the phone's own camera, so they pass in front of it and behind it. site.py lays the light and the words round this."""
import os, json
from light import *
from film import compose, ease, lim, fade, cached
W, H = 1080, 1920; FPS = 30; U = 75.   # pixels to a unit (a centimetre) where the phone stands, before it is sized
smooth = lambda x: (lambda x: x * x * (3 - 2 * x))(lim(x)); swing = lambda x: (lambda x: x * x * x * (x * (x * 6 - 15) + 10))(lim(x))
CARD = (346, 624); STEP = 358; AT = (28, 226.55); GAP = 90.; R = 6.05; WIDE = 4.3; TILT = np.radians(11); LOW = .15   # the deck in the app's pixels; the ring in centimetres

def turn(p):
    a, b, c = (np.radians(p[k]) for k in ('pitch', 'yaw', 'roll')); X = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]]); Y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]]); Z = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]]); return Z @ Y @ X
def slab(w, h, r):
    """a rounded card's shape at the poster's own size"""
    m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.round(rounded(w, h, r) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return m.astype(np.float32) / 255

class Plans:
    def __init__(s, colour, T, first, size1, place1, poses, session, accent, said):
        s.T, s.D, s.place1, s.size1, s.poses, s.session, s.A = T, f'raw3/plans-{colour}/', place1, size1, poses, session, accent; s.t0 = T['back']; s.t1 = T['back2']; s.said = said; s.saids = len([f for f in os.listdir(f'film/describe-{colour}') if f.endswith('.png')]); s.mid = (540., 1236.); s.size = .84; s.open = .36   # how much of a frame's time the poster's picture is taken over
        global AT; AT = tuple(json.load(open(s.D + 'at.json'))['card'][:2])   # where the app has its deck today
        s.sheets = [load(s.D + f'sheet-{i}.png') for i in range(1, 6)]; s.cards = [load(s.D + f'card-{i}.png')[..., :3] for i in range(1, 6)]; s.posters = [load(s.D + f'poster-{i}.png')[..., :3] for i in range(1, 6)]
        s.k = s.cards[0].shape[1] / CARD[0]; h, w = s.cards[0].shape[:2]; s.shape = slab(w, h, 26 * s.k); s.tex = cached(s._tex, 48); s.keys = sorted(int(f[:-5]) for f in os.listdir('3d/plans') if f.endswith('.json')); s.meta = cached(lambda f: json.load(open(f'3d/plans/{f:03d}.json')), 8)
    # the phone's screen
    def deck(s, t):
        """which poster the deck stands at. As one leaves, the next slides in"""
        return sum(ease((t - a - .1) / .5, 2.6) for a in s.T['out'])
    def screen(s, t, f):
        a = s.session(f).copy(); u = ease((t - s.t0 - .12) / .5); h, w = a.shape[:2]; k = w / 402
        if u > 0:   # first the split is described to it, on a sheet of its own (describe.js)
            a[..., :3] *= 1 - .7 * u; q = s.said(int(max(0, min(s.saids - 1, np.floor((t - s.T['type'] + .2) * FPS + .01))))); q = q if q.shape[1] == w else cv2.resize(q, (w, h), interpolation=cv2.INTER_AREA); a = s.sheet(a, q, u, k)
        u = ease((t - s.t1 - .12) / .5)
        if u <= 0: return a
        a[..., :3] *= 1 - .7 * u; pos = s.deck(t); gone = sum(t >= x for x in s.T['out']); lay = np.zeros((h, w, 3), np.float32) + np.float32([.043, .042, .049])
        i = min(4, int(round(pos))); q = s.sheets[i]; q = q if q.shape[1] == w else cv2.resize(q, (w, h), interpolation=cv2.INTER_AREA); lay = lay * (1 - q[..., 3:]) + q[..., :3] * q[..., 3:]
        for n in range(gone, 5):
            x = (AT[0] + (n - pos) * STEP) * k; y = AT[1] * k
            if x > w or x < -CARD[0] * k: continue
            c = s.cards[n]; M = np.float32([[k / s.k, 0, x], [0, k / s.k, y]]); c = np.dstack([c * s.shape[..., None], s.shape]); c = cv2.warpAffine(c, M, (w, h), flags=cv2.INTER_AREA if k < s.k else cv2.INTER_LINEAR); lay = lay * (1 - c[..., 3:]) + c[..., :3]
        rest = 1 - .64 * smooth((t - s.T['out'][-1] - .3) / .9)   # once the last has left, the screen steps back behind them
        a = s.sheet(a, lay, u, k); a[..., :3] *= rest; return a
    def sheet(s, a, lay, u, k):
        """a sheet of the app's, so far up over what was on the screen"""
        h, w = a.shape[:2]; top = int(round(69 * k)); m = np.zeros((h, w), np.float32); g = slab(w, h, 38 * k); m[top:] = g[:h - top]; dy = (1 - u) * (h - top); M = np.float32([[1, 0, 0], [0, 1, dy]])
        lay, m = cv2.warpAffine(lay, M, (w, h)), cv2.warpAffine(m, M, (w, h))[..., None]; a[..., :3] = a[..., :3] * (1 - m) + lin(lay) * m * a[..., 3:]; return a
    # the posters
    def ring(s, t):
        """how far the ring has turned, in degrees: a quarter for each poster that leaves, then easing down to a slow walk"""
        o = s.T['out']; v = GAP / (o[1] - o[0]); u = t - o[0]; e = o[-1] - o[0]
        if u <= e: return v * u
        w, c, d = u - e, 56., 1.3; x = min(w, d); return v * e + (v * x - (v - c) * (x ** 3 / d ** 2 - x ** 4 / (2 * d ** 3)) if w < d else (v + c) / 2 * d + c * (w - d))
    def _tex(s, n, step):
        """a poster leaving: its button goes first, and then it closes up over the space it left. A hairline of light runs round it, so black stands off black"""
        p, u = lim(step / 4), smooth((step - 3) / 9); a = s.cards[n] * (1 - p) + s.posters[n] * p; h, w = a.shape[:2]; H2 = int(round(h - 46 * s.k * u)); m = slab(w, H2, 26 * s.k); i = int(round(1.5 * s.k)); inner = np.zeros_like(m); inner[i:H2 - i, i:w - i] = slab(w - 2 * i, H2 - 2 * i, 26 * s.k - i)
        rim = (m - inner)[..., None] * np.linspace(.46, .20, H2, dtype=np.float32)[:, None, None] * lim(step / 12); a = a[:H2] * (1 - rim) + rim; return np.concatenate([lin(a) * m[..., None], m[..., None]], 2)
    def cam(s, t):
        """up from where the first half left it: close while the words are typed, back until the whole split is seen, and back again to leave the posters room"""
        e, a, b = swing((t - s.t0) / 1.35), swing((t - s.T['zoom']) / .8), swing((t - s.t1) / 1.1); z = [540., 1424., 1.36]
        for to, u in (([540., 1276., 1.06], a), ([*s.mid, s.size], b)): z = [p * (1 - u) + q * u for p, q in zip(z, to)]
        return [s.place1[j] * (1 - e) + z[j] * e for j in (0, 1)], s.size1 * (1 - e) + z[2] * e, e
    def sway(s, t):
        """which pose the phone is in. While the split is described it sways on through poses it has already, forward, back and forward again, and never stops or turns sharply"""
        k = (t - s.t0) * FPS; d = (s.t1 - s.t0) * FPS; return k - d * swing((k - 75) / d)
    def pose_at(s, t):
        f = s.sway(t); a, b = s.near(f); pa, pb = s.meta(a)['P'], s.meta(b)['P']; u = 0 if a == b else (f - a) / (b - a); return {k: pa[k] * (1 - u) + pb[k] * u for k in pa}
    def near(s, f): a = max([k for k in s.keys if k <= f + 1e-6] or [s.keys[0]]); b = min([k for k in s.keys if k >= f - 1e-6] or [s.keys[-1]]); return a, b
    def place(s, n, t):
        """one poster at one moment: its middle, how it faces, its width in centimetres, how far out of the phone it is, and where it is in its round"""
        u = (t - s.T['out'][n]) / .8; e = smooth(u); p = s.pose_at(t); M = turn(p); th = np.radians(-(s.ring(t) - GAP * n)); x0 = M @ np.array([0, -(AT[1] + CARD[1] / 2 - 437) * .01656, .43]); w0 = CARD[0] * .01656
        x1 = np.array([R * np.sin(th), LOW - R * np.cos(th) * np.sin(TILT), R * np.cos(th) * np.cos(TILT)]); c = x0 * (1 - e) + x1 * e + M[:, 2] * 3.4 * np.sin(np.pi * lim(u)) ** 1.0
        y = np.radians(36) * np.sin(th); F = np.array([[np.cos(y), 0, np.sin(y)], [0, 1, 0], [-np.sin(y), 0, np.cos(y)]]); A = M * (1 - e) + F * e; q, _ = np.linalg.qr(A); q = q * np.sign(np.sum(q * A, 0)); return c, q, w0 * (1 - e) + WIDE * e, lim(u), th
    def quad(s, c, M, w, h, dist, place, size, back=0.):
        P = [c + M @ np.array([x * w / 2, y * h / 2, -back]) for x, y in ((-1, 1), (1, 1), (1, -1), (-1, -1))]; k = [size * U * dist / (dist - p[2]) for p in P]; return [(place[0] + p[0] * g, place[1] - p[1] * g) for p, g in zip(P, k)]
    def poster(s, n, t):
        """drawn at the few moments the frame is open, so what goes fast smears"""
        shutter = s.open
        def mid(q): c = s.place(n, q)[0]; pl, sz, _ = s.cam(q); d = s.pose_at(q)['dist']; g = sz * U * d / (d - c[2]); return pl[0] + c[0] * g, pl[1] - c[1] * g
        a, b = mid(max(s.T['out'][n], t - shutter / 2 / FPS)), mid(t + shutter / 2 / FPS); soft = int(np.clip(np.ceil(np.hypot(a[0] - b[0], a[1] - b[1]) / 1.6), 1, 15)); out = 0; hit = [(k + .5) / soft - .5 for k in range(soft)]; z = 0
        for d in hit:
            q = max(s.T['out'][n], t + d * shutter / FPS); c, M, w, u, th = s.place(n, q); place, size, _ = s.cam(q); dist = s.pose_at(q)['dist']; tex = s.tex(n, int(round(12 * lim(u / .5)))); h = w * tex.shape[0] / tex.shape[1]; c = c + M[:, 1] * (w * CARD[1] / CARD[0] - h) / 2
            far = lim(-c[2] / R); k = (1 - .62 * far) * (1 - .16 * abs(np.sin(th)) * u); face = warp(tex, s.quad(c, M, w, h, dist, place, size), W, H, 2)
            if u > .02:   # the thin side of it, catching the colour behind
                side = np.zeros((H, W), np.float32)
                for b in (.06, .12): side = np.maximum(side, warp(tex[..., 3:].repeat(4, 2), s.quad(c, M, w, h, dist, place, size, b), W, H, 1)[..., 3])
                side = side[..., None] * min(1, u * 4); a = face[..., 3:]; edge = (.10 + .30 * lin(s.A)) * side; face = np.concatenate([face[..., :3] + edge * (1 - a), a + side * (1 - a)], 2)
            face = np.concatenate([face[..., :3] * k, face[..., 3:]], 2); out = out + face / soft; z += c[2] / soft
        return z, out
    # all of it
    def phone(s, t, f):
        k = s.sway(t); a, b = s.near(k); place, size, e = s.cam(t); scr = [s.scr(t, f)]
        r = s.lit(a)
        if a == b:
            Q = s.meta(a)['Q']; (p0, _, _), (p1, _, _) = s.cam(t - .25 / FPS), s.cam(t + .25 / FPS); sh = [(p0[0] - place[0], p0[1] - place[1]), (0, 0), (p1[0] - place[0], p1[1] - place[1])]; far = np.hypot(sh[2][0] - sh[0][0], sh[2][1] - sh[0][1])
            if far > .5 or abs(Q[0][0][0][0] - Q[2][0][0][0]) > .5: Q, sh = s.smear(Q, sh)
            else: Q, sh = [Q[1]], [(0, 0)]
            return compose(r, Q, scr, size * 1000 / r.shape[1], *place, shift=sh, ss=1 if len(sh) > 9 else 2)
        u = (k - a) / (b - a); qa, qb = np.float32(s.meta(a)['Q'][1][0]), np.float32(s.meta(b)['Q'][1][0]); q = qa * (1 - u) + qb * u; h, w = r.shape[:2]   # between two poses: both bent to where it is, and mixed
        ra, rb = (cv2.warpPerspective(x, cv2.getPerspectiveTransform(y, q), (w, h), flags=cv2.INTER_CUBIC) for x, y in ((r, qa), (s.lit(b), qb))); m = np.maximum(0, ra * (1 - u) + rb * u); (p0, _, _), (p1, _, _) = s.cam(t - .25 / FPS), s.cam(t + .25 / FPS); sh = [(p0[0] - place[0], p0[1] - place[1]), (0, 0), (p1[0] - place[0], p1[1] - place[1])]
        if np.hypot(sh[2][0] - sh[0][0], sh[2][1] - sh[0][1]) > 1.5: Q, sh = s.smear([[q.tolist()]] * 3, sh); return compose(m, Q, scr, size * 1000 / w, *place, shift=sh, ss=1 if len(sh) > 9 else 2)
        return compose(m, [[q.tolist()]], scr, size * 1000 / w, *place)
    def scr(s, t, f): return s.screen(t, f)
    def lit(s, i): return s.load(f'3d/plans/{i:03d}.npy')
    def draw(s, t, f):
        """the ones behind, the phone, the ones in front, each shading what it passes over"""
        P = sorted((s.poster(n, t) for n, a in enumerate(s.T['out']) if t >= a), key=lambda p: p[0]); out = np.zeros((H, W, 4), np.float32); body = s.phone(t, f); done = False
        def put(l, dark):
            nonlocal out
            if dark: d, _ = shade(l, 0, 16, 30, dark, '#000000'); out[..., :3] *= 1 - d
            out = l + out * (1 - l[..., 3:])
        for z, l in P + [(None, None)]:
            if not done and (z is None or z > 0): put(body, 0); done = True
            if z is not None: put(l, .62 if z > 0 else 0)
        return out
