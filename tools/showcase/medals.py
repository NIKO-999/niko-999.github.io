"""The medal on the phone in front: it is laid back into the app's own viewer, one picture the size of the screen. It stands still, on request, since the one on the grid turns.
   DIR=work python3 medals.py site-folder [ids]"""
import os, sys, json
from PIL import Image
D = os.environ.get('DIR', '.'); OUT = os.path.join(sys.argv[1], 'img'); W, H = 600, 1298; K = W / 402; ids = sys.argv[2].split(',') if len(sys.argv) > 2 else 'st52 sq11 fb7 stormc v5m'.split()
bar = Image.open(f'{D}/raw/bar-dark.png').convert('RGBA')
for i in ids:
    x, y, w, h = json.load(open(f'{D}/medal/{i}.json'))['at']; o = Image.open(f'{D}/medal/{i}.png').convert('RGBA'); k = o.width / 402; a = Image.open(f'{D}/medal/{i}/000.png').convert('RGBA').resize((round(w * k), round(h * k)), Image.LANCZOS); o.alpha_composite(a, (round(x * k), round(y * k))); o.alpha_composite(bar.resize(o.size)); o = o.convert('RGB').resize((W, round(W * o.height / o.width)), Image.LANCZOS).crop((0, 0, W, H)); o.save(f'{OUT}/m-{i}.webp', quality=90, method=6); print(i, os.path.getsize(f'{OUT}/m-{i}.webp') // 1024, 'KB')
