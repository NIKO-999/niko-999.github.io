"""THE FIRST AD IN THE WEBSITE'S LOOK, on the move: the same words, the same places and the same swing of the phone as crossed_at in film.py, on the site's black with its light, in any of the app's seven colours.
   python site.py <colour> <every> <offset> [frame ...]   frames go to cut/site-<colour>/      python site.py <colour> stills <folder>   the two finished pictures
   The words come from site.js, the phone from phone.py and turn.py in the site's light, its screen is the real app in that colour, filmed by reel.js.
   SAYS=solves in front of it makes the second ad told this way, "Solva solves that." (see site.js). Its folders say solves in place of site. site.json is the timing. The words are crossed out slowly, on request, a second each.
   SAYS=plans makes the favourite with a second half: the plans come out of the phone and go round it (plans.py). It stands on a beat of 0.7 s, 16 to the film."""
import sys, os
import light
from light import *
from film import compose, ease, io, lim, fade, cached, dab
HERE = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(os.path.join(HERE, 'site.json'))); SAYS = os.environ.get('SAYS'); SOLVES, PLANS = SAYS == 'solves', SAYS == 'plans'; NAME = SAYS if SOLVES or PLANS else 'site'; T.update(T[NAME] if SOLVES or PLANS else {})
FPS = 30; W, H = 1080, 1920; PLACE = (.612 * W, 1798); SIZE = 1.13; COLOUR = sys.argv[1]; hexs = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255; A = hexs(T['colours'][COLOUR]); V = hexs(T['colours']['violet'])
# the light's sums done once and looked up, so seven films take minutes: ordinary to linear, and linear back to what is shown
_L = lin(np.arange(16384, dtype=np.float32) / 16383); light.lin = fast = lambda a: _L[(np.clip(a, 0, 1) * 16383 + .5).astype(np.uint16)]
_S = srgb(shoulder((np.arange(65536, dtype=np.float32) / 65535) ** 2 * 2.25)).astype(np.float32); show = lambda x: _S[(np.sqrt(np.clip(x, 0, 2.25) / 2.25) * 65535).astype(np.uint16)]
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
        c, s = np.cos(np.radians(rot)), np.sin(np.radians(rot)); dx, dy = X - x * W, Y - y * h; d = np.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry)
        a = a + np.minimum(np.interp(d, [0, .48, 1], [.74, .28, 0]).astype(np.float32) * k, .96) * (1 - a)
    return a * down(Y / h).astype(np.float32)
def spots(t):
    """it comes up a little with each word crossed out, and swells as the answer is written and the phone rides up in it"""
    low = .24 + .10 * sum(soft(t, c + .1, c + T['cl']) for c in T['cut']); k = low + (1 - low) * soft(t, T['ans'] + .1, T['ans'] + .95) + .26 * hit(t, T['ans'] + .55, .7, .35)
    k += .30 * hit(t, T['tap'][0] + .05, .5) + .16 * hit(t, T['tap'][1] + .05, .4); w = np.sin(t * .55)
    if PLANS and t > T['back']:   # the light goes to the middle with the phone, and swells once as each plan leaves
        e = soft(t, T['back'], T['back'] + 1.4); k += .22 * hit(t, T['press'] + .05, .5) + .10 * hit(t, T['monday'] + .05, .4) + .10 * sum(hit(t, a, .5) for a in T['out'])
        if t > T['end']:   # it dies down with the phone, then comes up behind the emblem
            z = soft(t, T['end'], T['end'] + .7); y = soft(t, T['icon'], T['icon'] + 1.1); return [(.5, .66 - .14 * soft(t, T['end'] + .3, T['icon'] + .3), 5 * w, 980 - 60 * y, 800, k * (1 - .88 * z) + .74 * y + .16 * hit(t, T['dl'] + .1, .6, .2))]
        return [((.64 + .02 * w) * (1 - e) + .5 * e, .815 * (1 - e) + .66 * e, -20 * (1 - e) + 5 * w, 1240 - 260 * e, 740 + 60 * e, k), (.03 - .02 * w, .70, 26 - 6 * w, 800, 470, k * .42 * (1 - e))]
    return [(.64 + .02 * w, .815, -20 + 5 * w, 1240, 740, k), (.03 - .02 * w, .70, 26 - 6 * w, 800, 470, k * .42)]
def glow(t, h=H):
    main = spots(t)
    if h < 1900: main = [(x, y + .03, q, rx, ry * .78, k * .92) for x, y, q, rx, ry, k in main]   # a post is shorter: the light stays under the answer
    up = soft(t, T['end'] + .3, T['icon'] + .3) if PLANS and h > 1900 else 0; a = field(h, main, lambda y: 1 - np.interp(y, [.04, .26 - .12 * up, .46 - .16 * up], [1, .72, 0]))
    a = cv2.warpAffine(cv2.GaussianBlur(a, (0, 0), 7), np.float32([[4, 0, 0], [0, 4, 0]]), (W, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); return fast(np.clip(a, 0, 1)[..., None] * A)
_n = {}
def fine(s):
    """a grain of its own for each colour, the same in every frame: the light goes through its dark steps without rings, and it costs the film next to nothing"""
    h, w = s.shape[:2]
    if (h, w) not in _n: r = np.random.default_rng(7); _n[(h, w)] = (r.normal(0, .0034, (h, w, 1)) + r.normal(0, .0036, (h, w, 3))).astype(np.float32)
    return s + _n[(h, w)]

def tinted(p):
    """the phone was lit with the site's violet once. Everything else about it is grey, so what is red over green is that light alone, and it can be taken out and put back in another colour"""
    r = np.load(p).astype(np.float32); v, c = lin(V), lin(A); l = np.maximum(0, (r[..., 0] - r[..., 1]) / (v[0] - v[1])); r[..., :3] = np.maximum(0, r[..., :3] + l[..., None] * (c - v)); return r
npy = cached(tinted, 3); FILM = 'film/session' + ('' if COLOUR == 'violet' else '-' + COLOUR)
def png(p): a = load(p); a[..., :3] *= a[..., 3:]; return a
def smear(Q, sh, step=1.5, most=44):
    """the moments of a blurred frame, close enough together that white words on black smear and never step"""
    n = len(Q); far = max(np.hypot(a[0] + sh[0][0] - b[0] - sh[-1][0], a[1] + sh[0][1] - b[1] - sh[-1][1]) for a, b in zip(Q[0][0], Q[-1][0])); m = int(min(most, max(3, np.ceil(far / step)))); P, S = [], []
    for u in [(k + .5) / m * (n - 1) for k in range(m)]:
        a = min(n - 2, int(u)); v = u - a; S.append(tuple(sh[a][j] * (1 - v) + sh[a + 1][j] * v for j in (0, 1))); P.append([[[p[j] * (1 - v) + q[j] * v for j in (0, 1)] for p, q in zip(Q[a][0], Q[a + 1][0])]])
    return P, S
def clip(f):
    """one frame of the filmed app, with the fingertip that did it"""
    f = int(max(0, min(191, f))); a = load(f'{FILM}/{f:03d}.png')[..., :3].copy()
    for t in json.load(open(f'{FILM}/taps.json')):
        d = f - t['f']; v = lim((d + 9) / 7) if d <= 0 else 1 - lim(d / 8)
        if -9 < d < 8: dab(a, t['x'], t['y'], io(v))
    return screen(a, 'bar-dark.png')
clips = cached(clip, 3)
def said(f):
    """one frame of the split being described, the sheet alone, with the fingertip"""
    n = int(np.ceil((T['days'] - T['type'] + .2) * FPS)); a = load(f'film/describe-{COLOUR}/{f:03d}.png')[..., :3].copy()   # the box gives way to the split over a few frames; in the app it is one
    if n <= f < n + 6: v = (f - n + 1) / 7; a = a * v + load(f'film/describe-{COLOUR}/{n - 1:03d}.png')[..., :3] * (1 - v)
    for t in json.load(open(f'film/describe-{COLOUR}/taps.json')):
        d = f - t['f']; v = lim((d + 9) / 7) if d <= 0 else 1 - lim(d / 8)
        if -9 < d < 8: dab(a, t['x'], t['y'], io(v))
    return a
def held(scr, ss=2, place=PLACE, size=SIZE): r = npy('3d/site.npy'); return compose(r, [json.load(open('3d/site.json'))], scr, size * 1000 / r.shape[1], *place, ss=ss)
def phone_at(f):
    i = f - round(T['rise'] * FPS)
    if i < 0: return None
    scr = [clips(f - round(T['clip'] * FPS))]
    if i >= 38: return held(scr)
    r = npy(f'3d/site-rise/{i:03d}.npy'); Q = json.load(open(f'3d/site-rise/{i:03d}.json')); off = lambda u: 720 * (1 - ease((i + (u - .5) * .5) / FPS / 1.25)); Q, sh = smear(Q, [(0, off(u)) for u in (0, .25, .5, .75, 1)])
    l = compose(r, Q, scr, SIZE * 1000 / r.shape[1], *PLACE, shift=sh, ss=1 if len(sh) > 9 else 2); return fade(l, held(scr), (i - 31) / 6) if i > 31 else l
words = cached(png, 2)
def words_at(f):
    while not os.path.exists(f'w/{NAME}-{COLOUR}/{f:03d}.png'): f -= 1
    return words(f'w/{NAME}-{COLOUR}/{f:03d}.png')
def lay(x, t): return show(x) * (1 - t[..., 3:]) + t[..., :3]   # words go on in ordinary light
_p = []
def second():
    if not _p: import plans; _p.append(plans.Plans(COLOUR, T, None, SIZE, PLACE, '3d/plans', lambda f: clips(f - round(T['clip'] * FPS)), A, cached(said, 3))); _p[0].load = npy; _p[0].smear = smear
    return _p[0]
def frame(f):
    t = f / FPS; bg = glow(t); k = f - round(T['back'] * FPS); off = 1 - soft(t, T['end'], T['end'] + .6) if PLANS else 1
    if off <= 0: return lay(bg, words_at(f))   # the end card: the emblem, what it costs, and the light
    l = second().draw(t, f) if PLANS and k >= 0 else phone_at(f)
    if PLANS and 0 <= k < 4: l = fade(phone_at(f), l, (k + 1) / 5)   # it has hardly moved yet: one render gives way to the other unseen
    if off < 1: l = l * off
    return lay(bg if l is None else over(bg, l), words_at(f))
def still(shape):
    """the moment everything is there, the phone where it was in the first ad's pictures"""
    import film
    h = film.H = 1920 if shape == 'story' else 1350
    if PLANS:   # the plans in mid round, one full in front and one at each side
        import plans; p = second(); plans.H = h; t = 22.6; p.open = 0; p.mid, p.size = ((540., 1236.), .84) if h == 1920 else ((540., 925.), .74); l = p.draw(t, round(t * FPS)); film.H = plans.H = H; return lay(over(glow(t, h), l), png(f'w/{NAME}-{COLOUR}-{shape}.png'))
    place, size = {'story': (PLACE, SIZE), 'post': ((.725 * W, .955 * 1350), .96)}[shape]
    l = held([screen(f'raw3/{COLOUR}-dark-rest.png', 'bar-dark.png')], 3, place, size); film.H = H; return lay(over(glow(T['len'] - .4, h), l), png(f'w/{NAME}-{COLOUR}-{shape}.png'))
if __name__ == '__main__':
    if sys.argv[2] == 'stills':
        from PIL import Image
        for s in ('story', 'post'):
            p = f'{sys.argv[3]}/{s}/{"solves-that" if SOLVES else "solvas-got-you" if PLANS else "just-solva"}-{COLOUR}.jpg'; os.makedirs(os.path.dirname(p), exist_ok=True)
            Image.fromarray((np.clip(fine(still(s)), 0, 1) * 255 + .5).astype(np.uint8)).save(p, quality=94, subsampling=0, optimize=True, progressive=True); print(p)
    else:
        n, k = int(sys.argv[2]), int(sys.argv[3]); os.makedirs(f'cut/{NAME}-{COLOUR}', exist_ok=True)
        for f in ([int(x) for x in sys.argv[4:]] or range(k, int(round(T['len'] * FPS)), n)):
            cv2.imwrite(f'cut/{NAME}-{COLOUR}/{f:04d}.png', cv2.cvtColor((np.clip(fine(frame(f)), 0, 1) * 255 + .5).astype(np.uint8), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_PNG_COMPRESSION, 1])
