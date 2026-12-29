"""The whole picture: the page, the Watch and what is on its screen.   python ultra-pic.py body.png screen.png out.png"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
B = Image.open(sys.argv[1]).convert('RGBA'); W, H = B.size; k = W / 1284; S = Image.open(sys.argv[2]).convert('RGB')
y, x = np.mgrid[0:H, 0:W].astype(np.float32); u = x / W; v = y / H
# the page: black above, and the app's own light coming up from the foot, stronger to the right, its edge bowed and never a straight band
e = 1 - v + .10 * np.sin(u * 4.1 + .7) - .12 * u; i = np.clip(1 - e / .92, 0, 1) ** 1.9; c = np.stack([i * 52, i * 14, i * 5], 2)
h = np.exp(-(((u - .74) / .42) ** 2 + ((v - 1.12) / .30) ** 2)); c += h[..., None] * np.array([44, 13, 4]); c += np.random.default_rng(3).normal(0, .9, (H, W, 1))
P = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).convert('RGBA'); P.alpha_composite(B)
# the lit part, at its own corner
w, hh = round(433 * k), round(534 * k); q = 3; m = Image.new('L', (w * q, hh * q)); R, n = 104 * k * q, 2.35; pts = []
for s, (sx, sy) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
    for j in range(61):
        a = j / 60 * np.pi / 2; a = a if s % 2 == 0 else np.pi / 2 - a; pts.append((w * q / 2 + sx * (w * q / 2 - R + R * abs(np.cos(a)) ** (2 / n)), hh * q / 2 + sy * (hh * q / 2 - R + R * abs(np.sin(a)) ** (2 / n))))
ImageDraw.Draw(m).polygon(pts, fill=255); m = m.resize((w, hh), Image.LANCZOS)
P.paste(S.resize((w, hh), Image.LANCZOS), (round(W / 2 - w / 2), round(H / 2 - hh / 2 - 1.5 * k)), m); P.convert('RGB').save(sys.argv[3], quality=95)
