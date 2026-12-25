"""THE WEBSITE'S OWN AD, on the move: lines crossed out by light, "Solva solves that.", the phone swinging up and being used, and the site's last scene.
   python site.py <every> <offset> [frame ...]   frames go to cut/site/      python site.py stills <folder>   the two finished pictures
   The words and the ending come from site.js, the phone from phone.py and turn.py in the site's light, its screen is the real app filmed by reel.js.
   site.json is the timing. It stands on a beat of 0.7 s, 16 to the film: each crossing out, the answer, both ticks and the ending fall on one."""
import sys, os
from light import *
from film import compose, ease, io, lim, fade, cached, dab
HERE = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(os.path.join(HERE, 'site.json')))
FPS = 30; W, H = 1080, 1920; PLACE = (.62 * W, 1802); SIZE = 1.13; A = np.array([0xa3, 0x5a, 0xed], np.float32) / 255
soft = lambda t, a, b: (lambda x: x * x * (3 - 2 * x))(lim((t - a) / (b - a)))
hit = lambda t, at, fall, rise=.07: 0. if t < at else float(np.exp(-(t - at) / fall)) * lim((t - at) / rise)

# the light: soft violet ellipses behind the page and the black that comes down from the top (solva/colour.html, .lt), worked out in full steps so it never bands
_g = {}
def grid(h, q=4):
    if h not in _g: _g[h] = np.mgrid[0:h // q + 1, 0:W // q + 1].astype(np.float32) * q
    return _g[h]
def field(h, spots, down):
    """a spot is its middle in parts of the page, its turn, its two radii and its strength. Its falloff is the site's: .74, .28 at 48%, nothing at the edge"""
    Y, X = grid(h); a = np.zeros(Y.shape, np.float32)
    for x, y, rot, rx, ry, k in spots:
        if k <= 0: continue
        c, s = np.cos(np.radians(rot)), np.sin(np.radians(rot)); dx, dy = X - x * W, Y - y * h; d = np.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry)
        a = a + np.minimum(np.interp(d, [0, .48, 1], [.74, .28, 0]).astype(np.float32) * k, .96) * (1 - a)
    return a * down(Y / h).astype(np.float32)
def spots(t):
    """it wakes with each line crossed out, holds its breath, and flares when the answer lands"""
    done = [c + T['cl'] * .8 for c in T['cut']]; land = T['ans'] + T['gap'] + .12
    low = .26 + .08 * sum(soft(t, d - .1, d + .1) for d in done) - .22 * soft(t, T['ans'] - .3, T['ans'])
    k = low + (1 - low) * soft(t, land - .03, land + .16); pulse = sum(.20 * hit(t, d, .22) for d in done); flare = hit(t, land, .42, .13) + .16 * hit(t, T['ans'] + .1, .16)
    taps = .30 * hit(t, T['tap'][0] + .05, .5) + .16 * hit(t, T['tap'][1] + .05, .4); b = soft(t, T['go'], T['go'] + .5); e = soft(t, T['end'], T['end'] + .95)
    k = min((k + pulse + .55 * flare + taps) * (1 - b), 1.25); r = 1 + .16 * flare + .05 * taps; w = np.sin(t * .55); z = 1920 * 4 * (.6 + .5 * e)
    return [(.64 + .02 * w, .815 - b * .1, -20 + 5 * w, 1240 * r, 740 * r, k), (.03 - .02 * w, .70 - b * .1, 26 - 6 * w, 800 * r, 470 * r, k * .42)], [(.5, 1.12 - .42 * e, 0, .2125 * z, .1125 * z, soft(t, T['end'], T['end'] + .5))]
def glow(t, h=H):
    main, end = spots(t)
    if h < 1900: main = [(x, y + .05, q, rx, ry * .74, k * .92) for x, y, q, rx, ry, k in main]   # a post is shorter: the light stays under the answer
    a = field(h, main, lambda y: 1 - np.interp(y, [.04, .26, .46], [1, .72, 0]))
    if end[0][5] > 0: a = a + field(h, end, lambda y: np.interp(y, [0, .4], [0, 1])) * (1 - a)
    a = cv2.warpAffine(cv2.GaussianBlur(a, (0, 0), 7), np.float32([[4, 0, 0], [0, 4, 0]]), (W, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); return lin(np.clip(a, 0, 1)[..., None] * A)

_n = {}
def fine(s):
    """a grain of its own for each colour, the same in every frame: the light goes through its dark steps without rings, and it costs the film next to nothing"""
    h, w = s.shape[:2]
    if (h, w) not in _n: r = np.random.default_rng(7); _n[(h, w)] = (r.normal(0, .0034, (h, w, 1)) + r.normal(0, .0036, (h, w, 3))).astype(np.float32)
    return s + _n[(h, w)]
npy = cached(lambda p: np.load(p).astype(np.float32), 3)
def png(p): a = load(p); a[..., :3] *= a[..., 3:]; return a
def smear(Q, sh, step=1.5, most=44):
    """the moments of a blurred frame, close enough together that white words on black smear and never step"""
    n = len(Q); far = max(np.hypot(a[0] + sh[0][0] - b[0] - sh[-1][0], a[1] + sh[0][1] - b[1] - sh[-1][1]) for a, b in zip(Q[0][0], Q[-1][0])); m = int(min(most, max(3, np.ceil(far / step)))); P, S = [], []
    for u in [(k + .5) / m * (n - 1) for k in range(m)]:
        a = min(n - 2, int(u)); v = u - a; S.append(tuple(sh[a][j] * (1 - v) + sh[a + 1][j] * v for j in (0, 1))); P.append([[[p[j] * (1 - v) + q[j] * v for j in (0, 1)] for p, q in zip(Q[a][0], Q[a + 1][0])]])
    return P, S
def clip(f):
    """one frame of the filmed app, with the fingertip that did it"""
    f = int(max(0, min(191, f))); a = load(f'film/session/{f:03d}.png')[..., :3].copy()
    for t in json.load(open('film/session/taps.json')):
        d = f - t['f']; v = lim((d + 9) / 7) if d <= 0 else 1 - lim(d / 8)
        if -9 < d < 8: dab(a, t['x'], t['y'], io(v))
    return screen(a, 'bar-dark.png')
clips = cached(clip, 3)
def held(scr, ss=2, place=PLACE, size=SIZE):
    r = npy('3d/site.npy'); return compose(r, [json.load(open('3d/site.json'))], scr, size * 1000 / r.shape[1], *place, ss=ss)
def phone_at(f):
    t = f / FPS; i = f - round(T['rise'] * FPS); b = soft(t, T['go'], T['go'] + .5)
    if i < 0 or b >= 1: return None
    scr = [clips(min(107, f - round(T['clip'] * FPS)))]   # the filmed app's clock is raced after this
    if i < 38:
        r = npy(f'3d/site-rise/{i:03d}.npy'); Q = json.load(open(f'3d/site-rise/{i:03d}.json')); off = lambda u: 760 * (1 - ease((i + (u - .5) * .5) / FPS / 1.25)); Q, sh = smear(Q, [(0, off(u)) for u in (0, .25, .5, .75, 1)])
        l = compose(r, Q, scr, SIZE * 1000 / r.shape[1], *PLACE, shift=sh, ss=1 if len(sh) > 9 else 2); return fade(l, held(scr), (i - 31) / 6) if i > 31 else l
    if b <= 0: return held(scr)
    r = npy('3d/site.npy'); Q, sh = smear([json.load(open('3d/site.json'))] * 3, [(0, -400 * soft(t + u / FPS, T['go'], T['go'] + .5)) for u in (-.25, 0, .25)])
    return compose(r, Q, scr, SIZE * 1000 / r.shape[1], *PLACE, shift=sh, ss=1 if len(sh) > 5 else 2) * (1 - b)
def words_at(f):
    while not os.path.exists(f'w/site/{f:03d}.png'): f -= 1
    return png(f'w/site/{f:03d}.png')
def frame(f): bg = glow(f / FPS); l = phone_at(f); return lay(shoulder(bg if l is None else over(bg, l)), words_at(f))
def still(shape):
    """the moment everything is there"""
    import film
    h = film.H = 1920 if shape == 'story' else 1350; place, size = {'story': (PLACE, SIZE), 'post': ((.705 * W, 1440), .96)}[shape]
    l = held([screen('raw3/violet-dark-rest.png', 'bar-dark.png')], 3, place, size); film.H = H; return lay(shoulder(over(glow(T['go'] - .4, h), l)), png(f'w/site-{shape}.png'))
if __name__ == '__main__':
    if sys.argv[1] == 'stills':
        from PIL import Image
        for s in ('story', 'post'):
            p = f'{sys.argv[2]}/{s}/solves-that.jpg'; os.makedirs(os.path.dirname(p), exist_ok=True)
            Image.fromarray((np.clip(fine(still(s)), 0, 1) * 255 + .5).astype(np.uint8)).save(p, quality=94, subsampling=0, optimize=True, progressive=True); print(p)
    else:
        n, k = int(sys.argv[1]), int(sys.argv[2]); os.makedirs('cut/site', exist_ok=True)
        for f in ([int(x) for x in sys.argv[3:]] or range(k, int(round(T['len'] * FPS)), n)):
            cv2.imwrite(f'cut/site/{f:04d}.png', cv2.cvtColor((np.clip(fine(frame(f)), 0, 1) * 255 + .5).astype(np.uint8), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_PNG_COMPRESSION, 1])
