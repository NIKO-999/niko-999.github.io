"""PACKS turn.js FOR THE PAGE: img/b-<id>.webp, one large picture, and img/s-<id>.webp, the 24 turned ones six across and four down; and each tier into site/words.js.
     python3 -I turn.py <raw> <site>"""
import base64
import glob
import io
import json
import os
import re
import sys
from PIL import Image
RAW, SITE = sys.argv[1], sys.argv[2]
S, tot, T = 640, [0, 0], {}
pic = lambda u: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert('RGBA')
for p in sorted(glob.glob(RAW + '/t-*.json')):
    d = json.load(open(p))
    T[d['id']] = d['tier']
    q = f"{SITE}/img/b-{d['id']}.webp"
    pic(d['big']).resize((1000, 1000), Image.LANCZOS).save(q, quality=84, method=6, alpha_quality=85)
    tot[0] += os.path.getsize(q)
    o = Image.new('RGBA', (S * 6, S * 4))
    for i, u in enumerate(d['f']):
        o.paste(pic(u).resize((S, S), Image.LANCZOS), (i % 6 * S, i // 6 * S))
    q = f"{SITE}/img/s-{d['id']}.webp"
    o.save(q, quality=76, method=4, alpha_quality=80)
    tot[1] += os.path.getsize(q)
print(len(T), 'medals; large', tot[0] // 1024, 'KB, turned', tot[1] // 1024, 'KB', T)
w = open(SITE + '/words.js').read().rstrip()
w = re.sub(r"\n/\* how rare each medal is[^\n]*\nwindow\.TIER = [^\n]*", '', w)
open(SITE + '/words.js', 'w').write(w + '\n/* how rare each medal is, by the app (turn.py) */\nwindow.TIER = ' + json.dumps(T) + ';\n')
