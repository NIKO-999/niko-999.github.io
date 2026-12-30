"""the cards that lift off the phone, cut out round their own corners: python cards.py <raw> <site/scr>"""
import sys, numpy as np
from PIL import Image, ImageDraw
R, O = sys.argv[1] + '/', sys.argv[2] + '/'
def cut(im, boxes, r):
    k = 4; m = Image.new('L', (im.width * k, im.height * k)); d = ImageDraw.Draw(m)
    for b in boxes: d.rounded_rectangle([v * k for v in b[:2]] + [b[2] * k - 1, b[3] * k - 1], r * k, fill=255)
    im = im.convert('RGBA'); im.putalpha(m.resize(im.size, Image.LANCZOS)); return im
for n in ('e0', 'e1', 'e2'):
    im = Image.open(R + n + '.png').convert('RGB'); cut(im, [(0, 0, im.width, im.height)], 54).save(O + n + '.webp', quality=90, method=6)
A = [Image.open(R + 'c-' + n + '.png').convert('RGB') for n in ('tired', 'energy')]; H = max(a.height for a in A)
for a, n in zip(A, ('c0', 'c1')):
    p = np.asarray(a).max(2)[:, a.width // 2]; gap = np.where(p[200:480] < 6)[0] + 200; g0, g1 = int(gap.min()), int(gap.max()) + 1; bg = a.getpixel((a.width // 2, a.height - 8)); o = Image.new('RGB', (a.width, H), bg); o.paste(a, (0, 0)); [o.paste(bg, (x, a.height - 42, x + 60, a.height)) for x in ((0, a.width - 60) if a.height < H else ())]; e = np.asarray(a)[2, :, :].max(1); r = int(np.argmax(e > 14)); print(n, a.size, 'gap', g0, g1, 'corner', r); cut(o, [(0, 0, a.width, g0), (0, g1, a.width, H)], 72).save(O + n + '.webp', quality=90, method=6)
print(H)
