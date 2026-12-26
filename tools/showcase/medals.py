"""The Mythics' frames into five-second films on the page's own black, the ember light behind each: DIR=work python3 medals.py site-folder"""
import os, sys, glob, subprocess, numpy as np
from PIL import Image
D = os.environ.get('DIR', '.'); OUT = os.path.join(sys.argv[1], 'img'); N = 720; ids = sys.argv[2].split(',') if len(sys.argv) > 2 else 'st52 sq11 v10m ouroboros v5m'.split()
y, x = np.mgrid[0:N, 0:N]; d = np.hypot(x - N / 2, y - N * .52) / (N / 2); k = np.clip(1 - d / .98, 0, 1); g = (k ** 1.7 * .40)[..., None]; BG = (np.array([255, 107, 53]) * g).astype(np.float32)
BG += (np.random.default_rng(3).random((N, N, 1)) - .5) * 1.6 * (g > .004)   # a grain too fine to see, so the light does not come out in steps
for i in ids:
    F = sorted(glob.glob(f'{D}/medal/{i}/*.png')); A = [Image.open(f).convert('RGBA') for f in F[::15]]; b = [a.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox() for a in A]
    x0, y0, x1, y1 = min(q[0] for q in b), min(q[1] for q in b), max(q[2] for q in b), max(q[3] for q in b); s = max(x1 - x0, y1 - y0) * 1.17; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; box = [round(v) for v in (cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2)]
    cut = lambda f, n=N: Image.open(f).convert('RGBA').crop(box).resize((n, n), Image.LANCZOS); p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{N}x{N}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', f'{OUT}/m-{i}.mp4'], stdin=subprocess.PIPE)
    for n, f in enumerate(F):
        a = np.asarray(cut(f)).astype(np.float32); t = a[..., 3:] / 255; o = np.clip(BG * (1 - t) + a[..., :3] * t, 0, 255).astype(np.uint8); p.stdin.write(o.tobytes())
        if n == 0: Image.fromarray(o).save(f'{OUT}/m-{i}.webp', quality=84, method=6)
    p.stdin.close(); p.wait(); cut(F[0], 168).save(f'{OUT}/t-{i}.webp', quality=84, method=6); print(i, len(F), os.path.getsize(f'{OUT}/m-{i}.mp4') // 1024, 'KB')
