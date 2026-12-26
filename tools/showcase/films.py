"""THE MOVING PICTURES, out of what pairs.js shot: a screen for the phone in front, a still for the one behind, and two that are a card and no phone. Each goes out to its own ground and comes in from it, so it goes round with no jump (on request: every loop fades out and in).
     DIR=work python3 films.py site-folder [names]"""
import os, sys, glob, json, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFilter
R = os.environ.get('DIR', '.'); D = R + '/pair'; OUT = os.path.join(sys.argv[1], 'img'); FPS = 30; Q = 2; W, H = 600, 1298; os.makedirs(OUT, exist_ok=True); IN, OUT_, GAP = 16, 16, 4
STILLS = 'sum plan trend week friend sym log-2 mythics'.split(); TOP = 'home coach plans trend cycle friends'.split(); FILMS = 'log deck graph month ring cycle versus feel'.split(); WHAT = sys.argv[2].split(',') if len(sys.argv) > 2 else ['phones'] + STILLS + ['s-' + n for n in TOP] + FILMS
soft = lambda x: x * x * (3 - 2 * x); ease = lambda t: 1 - (1 - max(0, min(1, t))) ** 3; J = lambda n: json.load(open(f'{D}/{n}.json')); I = lambda f: Image.open(f).convert('RGB'); A = lambda n: np.asarray(I(f'{D}/{n}.png')).astype(np.float32); shots = lambda n: sorted(glob.glob(f'{D}/{n}/*.jpg'))
so = lambda t: t * t * (3 - 2 * t); DIM = .6 + .4 * so(np.clip((np.arange(256) - 50) / 62, 0, 1))
def dark(im):
    """the app's greys taken down, on request ("they're like grey cards ... darker, so the orange stands out more"): a card goes near black, the words stay as bright as they were, and a colour keeps its own hue, so the ember is the app's exactly"""
    a = np.asarray(im.convert('RGB')).astype(np.float32); return Image.fromarray((a * DIM[a.max(-1).astype(np.uint8)][..., None] + .5).astype(np.uint8))
bar = lambda: Image.open(f'{R}/raw/bar-dark.png').convert('RGBA').crop((0, 0, 1206, 180)).resize((W, 90), Image.LANCZOS)
def film(n, F, best, hold=0, lead=0, crf=20, ground=(0, 0, 0)):
    """F gives frames one at a time; best is the one that stands when films are refused; lead holds the first one, so it has come in before it moves"""
    F = [dark(f) for f in F]; ground = dark(Image.new('RGB', (1, 1), ground)).getpixel((0, 0)); still = F[best]; a = F[0]; F = [a] * lead + F + [F[-1]] * (hold + OUT_); g = Image.new('RGB', a.size, ground)
    for i in range(IN): F[i] = Image.blend(g, F[i], soft(i / IN))
    for i in range(OUT_): F[-1 - i] = Image.blend(g, F[-1 - i], soft(i / OUT_))
    F += [g] * GAP; w, h = (v // 2 * 2 for v in a.size)
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', str(crf), '-g', '90', '-threads', '2', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', f'{OUT}/v-{n}.mp4'], stdin=subprocess.PIPE)
    for f in F: p.stdin.write(f.crop((0, 0, w, h)).tobytes())
    p.stdin.close(); p.wait(); still.crop((0, 0, w, h)).save(f'{OUT}/v-{n}.webp', quality=88, method=6); return f'{n} {w}x{h} {len(F) / FPS:.1f}s {os.path.getsize(f"{OUT}/v-{n}.mp4") // 1024} KB, still {os.path.getsize(f"{OUT}/v-{n}.webp") // 1024} KB'
def touch(im, x, y, t, Q=Q):
    """where a thumb comes down: t from -1, on its way, through 0, down, to 1, gone"""
    if t <= -1 or t >= 1: return im
    a = (1 + t) ** 2 if t < 0 else (1 - t); r = 21 * Q * (1.35 - .35 * (1 + t) if t < 0 else 1 + .7 * t); m = Image.new('L', (int(r * 2.4),) * 2, 0); d = ImageDraw.Draw(m); c = m.width / 2; d.ellipse((c - r, c - r, c + r, c + r), fill=int(70 * a), outline=int(170 * a), width=int(1.6 * Q)); m = m.filter(ImageFilter.GaussianBlur(1)); im.paste((255, 255, 255), (int(x - c), int(y - c)), m); return im
def tapped(j, k, Q=Q): return next(((x * Q, y * Q, (k - n) / 8 if k < n else max(0, (k - n - 7) / 9)) for n, x, y in j['taps'] if n - 8 < k < n + 16), None)
# THE PHONES, empty, each cut to itself, and where the corners of its screen are, for page.js
def phones():
    C = json.load(open(f'{R}/ph/corners.json')); o = []; bar().save(f'{OUT}/bar.webp', lossless=True, method=6)
    for n in ('back', 'front'):
        im = Image.open(f'{R}/ph/{n}.png'); b = im.getbbox(); w, h = b[2] - b[0], b[3] - b[1]; im.crop(b).save(f'{OUT}/p-{n}.webp', quality=90, method=6, alpha_quality=95); o.append(f"{n}: [{h / w:.4f}, " + ', '.join(f'[{(x * im.width - b[0]) / w:.5f}, {(y * im.height - b[1]) / h:.5f}]' for x, y in C[n]) + ']')
    return '\n'.join(o)
def still(n):
    """one for a phone behind, or, with s- before it, for the 3D phone at the top"""
    f = [f'{D}/h-{n[2:]}.png', f'{D}/{n[2:]}.png'] if n[:2] == 's-' else [f'{D}/{n}.png', f'{R}/raw/{n}.png', f'{D}/log/110.jpg']; im = I(next(x for x in f if os.path.exists(x)))
    if im.width != W: im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS).crop((0, 0, W, H))   # the shelf of medals: they keep their own colours
    else: im = dark(im)
    if n == 'week': im.paste(Image.new('RGB', (W, 88), (0, 0, 0)), (0, 0), Image.fromarray(np.repeat(np.clip((88 - np.arange(88)) / 26, 0, 1)[:, None] * 255, W, 1).astype(np.uint8)))   # what has gone under the time is out of sight
    b = bar(); im.paste(b, (0, 0), b); im.save(f"{OUT}/{n if n[:2] == 's-' else 's2-' + n}.webp", quality=88, method=6); return n
def log():
    j = J('log')
    def go():
        for k, f in enumerate(shots('log')): o = I(f); t = tapped(j, k); yield touch(o, *t) if t else o
    return film('log', go(), 130, 0, 6)
def deck(): return film('deck', map(I, shots('deck')), 0, 0, 0)
def ring(): return film('ring', map(I, shots('ring')[1:]), -1, 75, 18)
def month(): return film('month', map(I, shots('month')[1:]), -1, 75, 18)
def graph():
    a, b = A('graph-0'), A('graph'); x = np.arange(W)[None, :, None]
    def go():
        for k in range(130): t = (k - 10) / 44; e = t if t < 0 else 1 - (1 - min(1, t)) ** 1.7; m = np.clip((e * (W + 90) - x) / 90, 0, 1); yield Image.fromarray((a + (b - a) * m).astype(np.uint8))
    return film('graph', go(), 110, 20, 12)
def cycle():
    """the dial goes round once: the ring is put out down to the card's own grey, and let back in by its angle"""
    b = A('cycle'); x0, y0, w, h = (v * Q for v in J('cycle')); y, x = np.mgrid[0:H, 0:W]; cx, cy = x0 + w / 2, y0 + h / 2; r = np.hypot(x - cx, y - cy) / (w / 2); on = ((r > .74) & (r < 1.16))[..., None] & (b.max(-1, keepdims=True) > 44); a = np.where(on, b[int(cy + h * .22), int(cx - w * .22)], b); at = (np.degrees(np.arctan2(x - cx, cy - y)) % 360)[..., None]
    def go():
        for k in range(130): t = max(0, min(1, (k - 6) / 56)); e = 1 - (1 - t) ** 2.4; m = np.clip((e * 384 - at) / 24, 0, 1); yield Image.fromarray((a + (b - a) * m).astype(np.uint8))
    return film('cycle', go(), 129, 40, 12)
def versus(Q=3):   # a lighter card than the others in the app, so it is taken down once more to stand with them
    j = J('versus'); r = j['r']; B = [round(v * Q) for v in (r['x'], r['y'], r['x'] + r['width'], r['y'] + r['height'])]; a, b = (np.asarray(dark(I(f'{D}/{n}.png').crop(B))).astype(np.float32) for n in ('versus-0', 'versus')); w = a.shape[1]; x = np.arange(w)[None, :]; S = []
    for y in sorted({round(q[1]) for q in j['bars']}): q = sorted(v for v in j['bars'] if round(v[1]) == y); S.append(((y - r['y']) * Q, (q[0][0] + q[0][2] + q[-1][0]) / 2 * Q - B[0], max(q[0][2], q[-1][2]) * Q + 6 * Q, q[0][3] * Q))
    def go():
        for k in range(120):
            o = a.copy()
            for i, (y, c, l, h) in enumerate(S): e = ease((k - 9 - i * 5) / 30); y0, y1 = int(y - 3 * Q), int(y + h + 3 * Q); m = (np.abs(x - c) <= e * l)[..., None]; o[y0:y1] = np.where(m, b[y0:y1], a[y0:y1])
            yield Image.fromarray(o.astype(np.uint8))
    return film('versus', go(), 110, 20, 12, ground=tuple(int(v) for v in a[a.shape[0] // 2, 10]))
def feel(Q=3):
    j = J('feel'); L = sorted(glob.glob(f'{D}/feel/*a.jpg')); a, b = I(L[0]), I(L[0].replace('a.jpg', 'b.jpg')); g = a.getpixel((8, 8)); M = 6 * Q
    def go():
        for k, f in enumerate(L): o = Image.new('RGB', (a.width + 2 * M, a.height + b.height + 10 * Q), g); o.paste(I(f), (M, 4 * Q)); o.paste(I(f.replace('a.jpg', 'b.jpg')), (M, a.height + 6 * Q)); ImageDraw.Draw(o).line((M + 8 * Q, a.height + 5 * Q, o.width - M - 8 * Q, a.height + 5 * Q), fill=(44, 44, 48), width=Q); t = tapped(j, k, Q); yield touch(o, t[0] + M, t[1] + 4 * Q, t[2], Q) if t else o
    return film('feel', go(), -9, 10, 0, ground=g)
if __name__ == '__main__':
    with ThreadPoolExecutor(2) as ex: print(*ex.map(lambda n: globals()[n]() if n in FILMS or n == 'phones' else still(n), WHAT), sep='\n')
