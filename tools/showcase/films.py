"""THE FILMS ON THE PAGE, out of what film.js shot: each is one part of the app on a panel of its own, at an iPhone's own sharpness, that goes out to the panel's own ground and comes in from it, so it goes round with no jump (on request: every loop fades out and in).
     DIR=work python3 films.py site-folder log,feel,ring,month,graph,versus"""
import os, sys, glob, json, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFilter
D = os.environ.get('DIR', '.') + '/film'; OUT = os.path.join(sys.argv[1], 'img'); WHAT = (sys.argv[2] if len(sys.argv) > 2 else 'log,feel,ring,month,graph,versus').split(','); FPS = 30; Q = 3; os.makedirs(OUT, exist_ok=True)
even = lambda v: int(round(v / 2) * 2); ease = lambda t: 1 - (1 - max(0, min(1, t))) ** 3; J = lambda n: json.load(open(f'{D}/{n}.json')); I = lambda f: Image.open(f).convert('RGB')
IN, OUT_, GAP = 16, 16, 4; soft = lambda x: x * x * (3 - 2 * x)
def film(n, F, best, hold=0, lead=0, crf=21):
    """F gives frames one at a time; best is the one that stands when films are refused; lead holds the first one, so it has come in before it moves; the first frame and the last are both the bare ground"""
    F = list(F); still = F[best]; a = F[0]; F = [a] * lead + F + [F[-1]] * (hold + OUT_); g = Image.new('RGB', a.size, a.getpixel((3 * Q, a.height // 2)))
    for i in range(IN): F[i] = Image.blend(g, F[i], soft(i / IN))
    for i in range(OUT_): F[-1 - i] = Image.blend(g, F[-1 - i], soft(i / OUT_))
    F += [g] * GAP; w, h = even(a.width - .9), even(a.height - .9)
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', str(crf), '-g', '90', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', f'{OUT}/v-{n}.mp4'], stdin=subprocess.PIPE)
    for f in F: p.stdin.write(f.crop((0, 0, w, h)).tobytes())
    p.stdin.close(); p.wait(); still.crop((0, 0, w, h)).save(f'{OUT}/v-{n}.webp', quality=88, method=5); return f'{n} {w}x{h} {len(F)} frames {os.path.getsize(f"{OUT}/v-{n}.mp4") // 1024} KB, still {os.path.getsize(f"{OUT}/v-{n}.webp") // 1024} KB'
def touch(im, x, y, t):
    """where a thumb comes down: t from -1, on its way, through 0, down, to 1, gone"""
    if t <= -1 or t >= 1: return im
    a = (1 + t) ** 2 if t < 0 else (1 - t); r = 25 * Q * (1.35 - .35 * (1 + t) if t < 0 else 1 + .7 * t); S = 2; m = Image.new('L', (int(r * 2.4),) * 2, 0); d = ImageDraw.Draw(m); c = m.width / 2; d.ellipse((c - r, c - r, c + r, c + r), fill=int(70 * a), outline=int(170 * a), width=int(1.6 * Q)); m = m.filter(ImageFilter.GaussianBlur(1)); im.paste((255, 255, 255), (int(x - c), int(y - c)), m); return im
def tapped(j, k): return next(((x * Q, y * Q, (k - n) / (8 if k < n + 8 else 8) if k < n else max(0, (k - n - 7) / 9)) for n, x, y in j['taps'] if n - 8 < k < n + 16), None)
def log():
    j = J('log'); A = sorted(glob.glob(f'{D}/log/*a.jpg')); M = 14 * Q; a, b = I(A[0]), I(A[0].replace('a.jpg', 'b.jpg')); W, H = a.width + 2 * M, a.height + b.height + 12 * Q + 2 * M; r = 22 * Q; mask = Image.new('L', a.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, a.width - 1, a.height - 1), r, fill=255)
    def go():
        for k, f in enumerate(A):
            o = Image.new('RGB', (W, H), (0, 0, 0)); o.paste(I(f), (M, M), mask); o.paste(I(f.replace('a.jpg', 'b.jpg')), (M, M + a.height + 12 * Q)); t = tapped(j, k); yield touch(o, t[0] + M, t[1] + M, t[2]) if t else o
    return film('log', go(), 120, 10, 6)
def feel():
    j = J('feel'); A = sorted(glob.glob(f'{D}/feel/*a.jpg')); a, b = I(A[0]), I(A[0].replace('a.jpg', 'b.jpg')); g = a.getpixel((8, 8)); M = 8 * Q
    def go():
        for k, f in enumerate(A):
            o = Image.new('RGB', (a.width + 2 * M, a.height + b.height + 14 * Q), g); o.paste(I(f), (M, 5 * Q)); o.paste(I(f.replace('a.jpg', 'b.jpg')), (M, a.height + 9 * Q)); ImageDraw.Draw(o).line((M + 4 * Q, a.height + 7 * Q, o.width - M - 4 * Q, a.height + 7 * Q), fill=(38, 38, 42), width=Q); t = tapped(j, k); yield touch(o, t[0] + M, t[1] - 14 * Q, t[2]) if t else o
    return film('feel', go(), -9, 10)
def ring(): return film('ring', (I(f) for f in sorted(glob.glob(f'{D}/ring/*.jpg'))[1:]), -1, 60, 22)
def month(): return film('month', (I(f) for f in sorted(glob.glob(f'{D}/month/*.jpg'))[1:]), -1, 60, 22)
def graph():
    B = [v * Q for v in (8, 486, 394, 862)]; a, b = np.asarray(I(f'{D}/graph-0.png').crop(B)).astype(np.float32), np.asarray(I(f'{D}/graph.png').crop(B)).astype(np.float32); W = a.shape[1]; x = np.arange(W)[None, :, None]
    def go():
        for k in range(132): t = (k - 12) / 46; e = t if t < 0 else 1 - (1 - min(1, t)) ** 1.7; m = np.clip((e * (W + 90) - x) / 90, 0, 1); yield Image.fromarray((a + (b - a) * m).astype(np.uint8))
    return film('graph', go(), 120, 14, 10)
def versus():
    j = J('versus'); r = j['r']; B = [round(v * Q) for v in (r['x'], r['y'], r['x'] + r['width'], r['y'] + r['height'])]; a, b = np.asarray(I(f'{D}/versus-0.png').crop(B)).astype(np.float32), np.asarray(I(f'{D}/versus.png').crop(B)).astype(np.float32); H, W = a.shape[:2]; x = np.arange(W)[None, :]; R = sorted({round(q[1]) for q in j['bars']}); S = []
    for y in R: q = sorted(v for v in j['bars'] if round(v[1]) == y); S.append(((y - r['y']) * Q, (q[0][0] + q[0][2] + q[-1][0]) / 2 * Q - B[0], max(q[0][2], q[-1][2]) * Q + 6 * Q, q[0][3] * Q))
    def go():
        for k in range(120):
            o = a.copy()
            for i, (y, c, w, h) in enumerate(S): e = ease((k - 9 - i * 5) / 30); y0, y1 = int(y - 3 * Q), int(y + h + 3 * Q); m = (np.abs(x - c) <= e * w)[..., None]; o[y0:y1] = np.where(m, b[y0:y1], a[y0:y1])
            yield Image.fromarray(o.astype(np.uint8))
    return film('versus', go(), 110, 20, 12)
with ThreadPoolExecutor(3) as ex: print(*ex.map(lambda n: globals()[n](), WHAT), sep='\n')
